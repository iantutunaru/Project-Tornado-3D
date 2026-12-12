"""Packs a built GLB smaller with nothing on screen changed (TOR-T35): its pictures as lossless WebP, its geometry in
compact numbers.

Usage: python tools/glb_pack.py <in.glb> [--out <out.glb>] [--check]

Run after tools/synty_build.py in `npm run kinds`; with no --out the file is packed in place (written to <out>.tmp and
renamed). --check packs nothing: it prints whether the file is packed and exits 1 when it is not.

What it changes, all in standard glTF 2.0 extensions that three's GLTFLoader reads with no decoder:

- Every PNG becomes a lossless WebP of the same pixels (EXT_texture_webp; Pillow, `exact` so the colour under a clear
  pixel is kept, which an alpha-clipped edge samples). The texture names its WebP in the extension and no fallback.
- KHR_mesh_quantization: POSITION as normalized 16-bit integers in a box round the mesh, the box's centre and half its
  longest side put on a new child node that holds the mesh (one uniform scale, so the normals' matrix keeps their
  direction); NORMAL as normalized 8-bit; every TEXCOORD_n as normalized unsigned 16-bit when all its coordinates lie in
  0 to 1 (kept as floats otherwise); COLOR_0 as normalized unsigned 8-bit. Each attribute keeps its own buffer view, its
  elements padded to 4 bytes as glTF asks.
- The mesh's old node keeps its name, extras and children; the new child is named "<name>_q" and carries the extras
  {"quantized": true}, so a reader can find the mesh and its scale (tools/bundle_check.ts, meshNode). The game turns the
  numbers back into metres as it loads (src/view/models.ts, floatGeometry), so the GPU draws the same floats as before.

Exit 1 with no file written when the input is not a GLB, is packed already, or holds data this script does not know
(a mesh used by two nodes, a node that both moves and holds a mesh, an image not PNG, an accessor that is sparse, a
position not in floats, skins, animations or morph targets, whose accessors the pack does not carry over).
"""
import io
import json
import os
import struct
import sys

import numpy as np
from PIL import Image

GLB_MAGIC = 0x46546C67
CHUNK_JSON = 0x4E4F534A
CHUNK_BIN = 0x004E4942
FLOAT, BYTE, UBYTE, SHORT, USHORT, UINT = 5126, 5120, 5121, 5122, 5123, 5125
DTYPE = {FLOAT: np.float32, BYTE: np.int8, UBYTE: np.uint8, SHORT: np.int16, USHORT: np.uint16, UINT: np.uint32}
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
QUANT = "KHR_mesh_quantization"
WEBP = "EXT_texture_webp"
ARRAY_BUFFER, ELEMENT_ARRAY_BUFFER = 34962, 34963


def fail(msg):
    print(f"glb_pack: {msg}")
    sys.exit(1)


def read_glb(data):
    if len(data) < 20 or struct.unpack_from("<I", data, 0)[0] != GLB_MAGIC:
        fail("not a GLB file")
    jlen, jtype = struct.unpack_from("<II", data, 12)
    if jtype != CHUNK_JSON:
        fail("the first chunk is not JSON")
    g = json.loads(data[20:20 + jlen].decode("utf-8"))
    at = 20 + jlen
    if at + 8 <= len(data) and struct.unpack_from("<I", data, at + 4)[0] == CHUNK_BIN:
        blen = struct.unpack_from("<I", data, at)[0]
        return g, bytes(data[at + 8:at + 8 + blen])
    return g, b""


def write_glb(g, bin_):
    js = json.dumps(g, separators=(",", ":")).encode("utf-8")
    js += b" " * (-len(js) % 4)
    bin_ += b"\0" * (-len(bin_) % 4)
    total = 12 + 8 + len(js) + (8 + len(bin_) if bin_ else 0)
    out = struct.pack("<III", GLB_MAGIC, 2, total) + struct.pack("<II", len(js), CHUNK_JSON) + js
    if bin_:
        out += struct.pack("<II", len(bin_), CHUNK_BIN) + bin_
    return out


def is_packed(g):
    return QUANT in g.get("extensionsUsed", []) or WEBP in g.get("extensionsUsed", [])


def read_accessor(g, bin_, index):
    """An accessor's values as an array of shape (count, width), in its stored type (no normalization undone)."""
    a = g["accessors"][index]
    if "sparse" in a:
        fail(f"accessor {index} is sparse")
    v = g["bufferViews"][a["bufferView"]]
    dt = np.dtype(DTYPE[a["componentType"]])
    n = WIDTH[a["type"]]
    stride = v.get("byteStride") or dt.itemsize * n
    off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    count = a["count"]
    rows = np.frombuffer(bin_, np.uint8, count=stride * (count - 1) + dt.itemsize * n, offset=off)
    rows = np.pad(rows, (0, stride * count - rows.size)).reshape(count, stride)
    return rows[:, :dt.itemsize * n].copy().view(dt).reshape(count, n)


def snorm(x, bits):
    m = (1 << (bits - 1)) - 1
    return np.clip(np.round(x * m), -m, m)


def unorm(x, bits):
    m = (1 << bits) - 1
    return np.clip(np.round(x * m), 0, m)


class Out:
    """The new binary chunk and its buffer views."""

    def __init__(self):
        self.parts = []
        self.size = 0
        self.views = []

    def add(self, raw, stride=None, target=None):
        pad = -self.size % 4
        if pad:
            self.parts.append(b"\0" * pad)
            self.size += pad
        view = {"buffer": 0, "byteOffset": self.size, "byteLength": len(raw)}
        if stride:
            view["byteStride"] = stride
        if target:
            view["target"] = target
        self.parts.append(raw)
        self.size += len(raw)
        self.views.append(view)
        return len(self.views) - 1

    def add_vertices(self, arr):
        """Vertex data of shape (count, width), each element padded to a whole number of 4 bytes."""
        elem = arr.dtype.itemsize * arr.shape[1]
        stride = elem + (-elem % 4)
        rows = np.zeros((arr.shape[0], stride), np.uint8)
        rows[:, :elem] = np.ascontiguousarray(arr).view(np.uint8).reshape(arr.shape[0], elem)
        return self.add(rows.tobytes(), stride=stride, target=ARRAY_BUFFER)

    def bytes(self):
        return b"".join(self.parts)


def webp_of(png):
    """A lossless WebP of a PNG's pixels, and the pixels' mode."""
    im = Image.open(io.BytesIO(png))
    if im.format != "PNG":
        fail(f"an image is {im.format}, not PNG")
    im.load()
    if im.mode not in ("RGB", "RGBA"):
        if im.mode in ("I;16", "I", "F"):
            fail(f"an image holds {im.mode} pixels, which WebP cannot keep")
        im = im.convert("RGBA" if "A" in im.mode or "transparency" in im.info else "RGB")
    buf = io.BytesIO()
    im.save(buf, "WEBP", lossless=True, exact=True, quality=100, method=6)
    back = Image.open(io.BytesIO(buf.getvalue()))
    back.load()
    if back.mode != im.mode or not np.array_equal(np.asarray(back), np.asarray(im)):
        fail("a WebP did not decode to the PNG's pixels")
    return buf.getvalue(), im.mode


def pack(data):
    g, bin_ = read_glb(data)
    if is_packed(g):
        fail("the file is packed already")
    out = Out()
    new_acc = []

    def accessor(arr, ctype, typ, normalized, minmax=False, view=None):
        a = {"bufferView": view, "componentType": ctype, "count": int(arr.shape[0]), "type": typ}
        if normalized:
            a["normalized"] = True
        if minmax:
            a["min"] = [int(x) if ctype != FLOAT else float(x) for x in arr.min(0)]
            a["max"] = [int(x) if ctype != FLOAT else float(x) for x in arr.max(0)]
        new_acc.append(a)
        return len(new_acc) - 1

    def copy_accessor(index, indices=False):
        """An accessor kept as it is, its data copied into its own view."""
        a = dict(g["accessors"][index])
        arr = read_accessor(g, bin_, index)
        if indices:
            a["bufferView"] = out.add(np.ascontiguousarray(arr).tobytes(), target=ELEMENT_ARRAY_BUFFER)
        else:
            a["bufferView"] = out.add_vertices(arr)
        a.pop("byteOffset", None)
        new_acc.append(a)
        return len(new_acc) - 1

    for key in ("skins", "animations"):
        if g.get(key):
            fail(f"the file holds {key}, which the pack does not carry over")
    for mesh in g.get("meshes", []):
        for p in mesh["primitives"]:
            if p.get("targets"):
                fail(f"mesh {mesh.get('name', '?')} has morph targets, which the pack does not carry over")
            if "POSITION" not in p["attributes"]:
                fail(f"mesh {mesh.get('name', '?')} has a primitive with no positions")
            if g["accessors"][p["attributes"]["POSITION"]]["componentType"] != FLOAT:
                fail(f"mesh {mesh.get('name', '?')}: positions not in floats")
    users = {}
    for ni, node in enumerate(g.get("nodes", [])):
        if "mesh" in node:
            users.setdefault(node["mesh"], []).append(ni)
    for mi, nodes in users.items():
        if len(nodes) > 1:
            fail(f"mesh {mi} is used by {len(nodes)} nodes")
    for mi, mesh in enumerate(g.get("meshes", [])):
        if mi not in users:  # it would be quantized with no node to carry its scale back
            fail(f"mesh {mesh.get('name', mi)} is used by no node")
    for ni in [n for ns in users.values() for n in ns]:
        if any(k in g["nodes"][ni] for k in ("translation", "rotation", "scale", "matrix")):
            fail(f"node {g['nodes'][ni].get('name', ni)} both moves and holds a mesh")

    boxes = {}
    for mi, mesh in enumerate(g.get("meshes", [])):
        lo = np.full(3, np.inf)
        hi = np.full(3, -np.inf)
        for p in mesh["primitives"]:
            pos = read_accessor(g, bin_, p["attributes"]["POSITION"]).astype(np.float64)
            lo = np.minimum(lo, pos.min(0))
            hi = np.maximum(hi, pos.max(0))
        centre = (lo + hi) / 2
        half = float(max((hi - lo).max() / 2, 1e-6))
        boxes[mi] = (centre, half)
        for p in mesh["primitives"]:
            new_attrs = {}
            for name, ai in p["attributes"].items():
                a = g["accessors"][ai]
                arr = read_accessor(g, bin_, ai)
                if name == "POSITION":
                    q = snorm((arr.astype(np.float64) - centre) / half, 16).astype(np.int16)
                    new_attrs[name] = accessor(q, SHORT, "VEC3", True, minmax=True, view=out.add_vertices(q))
                elif name == "NORMAL" and a["componentType"] == FLOAT:
                    q = snorm(arr.astype(np.float64), 8).astype(np.int8)
                    new_attrs[name] = accessor(q, BYTE, "VEC3", True, view=out.add_vertices(q))
                elif name.startswith("TEXCOORD_") and a["componentType"] == FLOAT and arr.min() >= 0 and arr.max() <= 1:
                    q = unorm(arr.astype(np.float64), 16).astype(np.uint16)
                    new_attrs[name] = accessor(q, USHORT, a["type"], True, view=out.add_vertices(q))
                elif name.startswith("COLOR_") and a["componentType"] in (FLOAT, USHORT):
                    f = arr.astype(np.float64) / (65535.0 if a["componentType"] == USHORT else 1.0)
                    q = unorm(f, 8).astype(np.uint8)
                    new_attrs[name] = accessor(q, UBYTE, a["type"], True, view=out.add_vertices(q))
                else:
                    new_attrs[name] = copy_accessor(ai)
            p["attributes"] = new_attrs
            if "indices" in p:
                p["indices"] = copy_accessor(p["indices"], indices=True)

    # The pictures: lossless WebP, in their own views.
    image_views = {}
    for ii, im in enumerate(g.get("images", [])):
        if "bufferView" not in im:
            fail(f"image {im.get('name', ii)} is not in the binary chunk")
        v = g["bufferViews"][im["bufferView"]]
        png = bin_[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
        webp, _ = webp_of(png)
        image_views[ii] = out.add(webp)
        im["bufferView"] = image_views[ii]
        im["mimeType"] = "image/webp"
    for t in g.get("textures", []):
        if "source" in t:
            t.setdefault("extensions", {})[WEBP] = {"source": t.pop("source")}

    # The mesh moves onto a child node that holds its box: metres = stored / 32767 * half + centre.
    for mi, (ni,) in users.items():
        node = g["nodes"][ni]
        centre, half = boxes[mi]
        child = {"name": f"{node.get('name', ni)}_q", "mesh": node.pop("mesh"),
                 "translation": [float(x) for x in centre], "scale": [half, half, half], "extras": {"quantized": True}}
        g["nodes"].append(child)
        node.setdefault("children", []).append(len(g["nodes"]) - 1)

    g["accessors"] = new_acc
    g["bufferViews"] = out.views
    raw = out.bytes()
    g["buffers"] = [{"byteLength": len(raw) + (-len(raw) % 4)}]
    for key in ("extensionsUsed", "extensionsRequired"):
        have = g.setdefault(key, [])
        for ext in (QUANT, WEBP):
            if ext not in have:
                have.append(ext)
    return write_glb(g, raw)


def main(argv):
    if not argv or argv[0].startswith("--"):
        fail("usage: python tools/glb_pack.py <in.glb> [--out <out.glb>] [--check]")
    src = argv[0]
    data = open(src, "rb").read()
    if "--check" in argv:
        g, _ = read_glb(data)
        packed = QUANT in g.get("extensionsRequired", []) and WEBP in g.get("extensionsRequired", [])
        print(f"{'PACKED' if packed else 'NOT PACKED'} {src}")
        return 0 if packed else 1
    dst = argv[argv.index("--out") + 1] if "--out" in argv else src
    packed = pack(data)
    tmp = dst + ".tmp"
    with open(tmp, "wb") as f:
        f.write(packed)
    os.replace(tmp, dst)
    print(f"PACK {src} -> {dst}: {len(data)} -> {len(packed)} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
