// Reads a bundle of sound files (art/audio/ship.py writes it): a 4-byte little-endian length, a JSON index
// {cue: [offset, bytes]}, the files one after another.

export function readBundle(data: ArrayBuffer): Map<string, ArrayBuffer> {
  const n = new DataView(data).getUint32(0, true);
  const index = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, n))) as Record<string, [number, number]>;
  const files = new Map<string, ArrayBuffer>();
  for (const [cue, [at, bytes]] of Object.entries(index)) {
    const from = 4 + n + at;
    if (from + bytes > data.byteLength) throw new Error(`the sound bundle is cut short at "${cue}"`);
    files.set(cue, data.slice(from, from + bytes));
  }
  return files;
}
