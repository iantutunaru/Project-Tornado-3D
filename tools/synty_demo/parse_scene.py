"""Read a Unity scene's prefab instances: each instance's prefab name (GUID to path through the package's pathname
map), its world position, yaw and scale (parents resolved through scene transforms and stripped transforms).
Writes instances.json: [{name, x, y, z, yaw, sx, sy, sz}]."""
import json
import math
import os
import re
import sys

scene_path, paths_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
paths = json.load(open(paths_path, encoding='utf-8'))
ROOTS = json.load(open(os.path.join(os.path.dirname(paths_path), 'prefab_roots.json'), encoding='utf-8'))
MISSING_ROOT = [0]
text = open(scene_path, encoding='utf-8').read()
docs = re.split(r'^--- !u!(\d+) &(-?\d+)( stripped)?\n', text, flags=re.M)
# docs[0] header, then (cls, id, stripped, body) groups
blocks = {}
for i in range(1, len(docs), 4):
    cls, fid, stripped, body = docs[i], docs[i + 1], docs[i + 2], docs[i + 3]
    blocks[fid] = (int(cls), bool(stripped), body)


def vec(body, key):
    m = re.search(key + r': \{x: ([-\d.eE]+), y: ([-\d.eE]+), z: ([-\d.eE]+)(?:, w: ([-\d.eE]+))?\}', body)
    if not m:
        return None
    return tuple(float(v) for v in m.groups() if v is not None)


def ref(body, key):
    m = re.search(key + r': \{fileID: (-?\d+)', body)
    return m.group(1) if m else '0'


# Prefab instances: their root transform's local values from the modifications (defaults: prefab's own, assume 0/identity/1)
inst = {}
for fid, (cls, stripped, body) in blocks.items():
    if cls != 1001:
        continue
    src = re.search(r'm_SourcePrefab: \{fileID: \d+, guid: ([0-9a-f]+)', body)
    guid = src.group(1) if src else ''
    parent = ref(body, 'm_TransformParent')
    by_target: dict[str, dict] = {}
    name = None
    for m in re.finditer(r'target: \{fileID: (-?\d+)[^\n]*\n\s+propertyPath: (\S+)\n\s+value: (.*)\n', body):
        tgt, p, v = m.group(1), m.group(2), m.group(3).strip()
        if p == 'm_Name':
            name = v
        try:
            by_target.setdefault(tgt, {})[p] = float(v)
        except ValueError:
            by_target.setdefault(tgt, {})[p] = v
    # The root transform is the target with m_RootOrder (or the euler hint); others are child parts' offsets.
    def score(props):
        return (('m_RootOrder' in props) * 4 + any(k.startswith('m_LocalEulerAnglesHint') for k in props) * 2
                + sum(k.startswith(('m_LocalPosition.', 'm_LocalRotation.')) for k in props) / 100)
    vals = {}
    root = ROOTS.get(guid)
    if root is not None:
        vals = {k: v for k, v in by_target.get(root, {}).items() if isinstance(v, float)}
    else:
        MISSING_ROOT[0] += 1
    pos = tuple(vals.get('m_LocalPosition.' + a, 0.0) for a in 'xyz')
    rot = tuple(vals.get('m_LocalRotation.' + a, 1.0 if a == 'w' else 0.0) for a in 'xyzw')
    scl = tuple(vals.get('m_LocalScale.' + a, 1.0) for a in 'xyz')
    inst[fid] = dict(guid=guid, prefab=os.path.splitext(os.path.basename(paths.get(guid, guid)))[0], name=name,
                     parent=parent, pos=pos, rot=rot, scl=scl)

# Transforms: plain ones carry their own values; stripped ones stand for a prefab instance's transform.
trs = {}
for fid, (cls, stripped, body) in blocks.items():
    if cls != 4:
        continue
    if stripped:
        trs[fid] = dict(prefab_inst=ref(body, 'm_PrefabInstance'))
    else:
        trs[fid] = dict(pos=vec(body, 'm_LocalPosition'), rot=vec(body, 'm_LocalRotation'),
                        scl=vec(body, 'm_LocalScale'), father=ref(body, 'm_Father'))


def qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz)


def qrot(q, v):
    x, y, z, w = q
    vx, vy, vz = v
    p = qmul(qmul(q, (vx, vy, vz, 0.0)), (-x, -y, -z, w))
    return p[:3]


memo = {}


def world_of_transform(tid):
    """World (pos, rot, scale) of a scene transform id."""
    if tid == '0' or tid not in trs:
        return (0.0, 0.0, 0.0), (0.0, 0.0, 0.0, 1.0), (1.0, 1.0, 1.0)
    if tid in memo:
        return memo[tid]
    t = trs[tid]
    if 'prefab_inst' in t:
        r = world_of_inst(t['prefab_inst'])
    else:
        pp, pr, ps = world_of_transform(t['father'])
        lp = t['pos']
        sp = (lp[0] * ps[0], lp[1] * ps[1], lp[2] * ps[2])
        rp = qrot(pr, sp)
        r = ((pp[0] + rp[0], pp[1] + rp[1], pp[2] + rp[2]), qmul(pr, t['rot']),
             (ps[0] * t['scl'][0], ps[1] * t['scl'][1], ps[2] * t['scl'][2]))
    memo[tid] = r
    return r


def world_of_inst(iid):
    key = 'i' + iid
    if key in memo:
        return memo[key]
    i = inst[iid]
    pp, pr, ps = world_of_transform(i['parent'])
    lp = i['pos']
    sp = (lp[0] * ps[0], lp[1] * ps[1], lp[2] * ps[2])
    rp = qrot(pr, sp)
    r = ((pp[0] + rp[0], pp[1] + rp[1], pp[2] + rp[2]), qmul(pr, i['rot']),
         (ps[0] * i['scl'][0], ps[1] * i['scl'][1], ps[2] * i['scl'][2]))
    memo[key] = r
    return r


# Group objects (plain GameObjects) with their names, for the hierarchy's layers.
gonames = {}
for fid, (cls, stripped, body) in blocks.items():
    if cls == 1 and not stripped:
        m = re.search(r'm_Name: (.*)', body)
        gonames[fid] = m.group(1).strip() if m else ''
tr_go = {fid: ref(blocks[fid][2], 'm_GameObject') for fid in trs if 'father' in trs[fid]}


def group_path(tid):
    names = []
    while tid != '0' and tid in trs:
        t = trs[tid]
        if 'prefab_inst' in t:
            names.append(inst.get(t['prefab_inst'], {}).get('prefab', '?'))
            tid = inst.get(t['prefab_inst'], {}).get('parent', '0')
        else:
            names.append(gonames.get(tr_go.get(tid, ''), '?'))
            tid = t['father']
    return '/'.join(reversed(names))


out = []
for iid, i in inst.items():
    p, q, s = world_of_inst(iid)
    x, y, z, w = q
    yaw = math.degrees(math.atan2(2 * (w * y + x * z), 1 - 2 * (y * y + x * x)))
    out.append(dict(prefab=i['prefab'], x=round(p[0], 3), y=round(p[1], 3), z=round(p[2], 3), yaw=round(yaw, 1),
                    sx=round(s[0], 3), sy=round(s[1], 3), sz=round(s[2], 3), group=group_path(i['parent'])))
json.dump(out, open(out_path, 'w', encoding='utf-8'), indent=0)
print('instances whose prefab root was not found:', MISSING_ROOT[0])
print(len(out), 'instances;', len(gonames), 'group objects:', sorted(set(gonames.values()))[:40])
