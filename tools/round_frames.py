# A round's frames files at a glance (TOR-T12 chat 22): per page load, the level's frames from 6 s on: frames a whole
# second (average, lowest), the gap between frames (median, p90, over 20 and 34 ms), the game's own work a frame
# (median, p90, longest) and the sim's 0 and 2+ tick frames. Usage: python tools/round_frames.py "docs/sessions/frames/*t12-4*"
import json, sys, glob, os, statistics as st
for p in sorted(glob.glob(sys.argv[1])):
    L = [json.loads(l) for l in open(p, encoding='utf-8')]
    head = L[0]; fr = [l for l in L[1:] if 'gap' in l and l.get('scene') == 'level']
    if len(fr) < 50: print(os.path.basename(p), 'few frames', len(fr)); continue
    # steady: from 6 s to the end
    s = [f for f in fr if f['at'] > 6000]
    gaps = [f['gap'] for f in s]; steps = [f['step'] for f in s]; ticks=[f['ticks'] for f in s]
    secs = {}
    for f in s: secs.setdefault(int(f['at']//1000), 0); secs[int(f['at']//1000)] += 1
    whole = [secs[k] for k in sorted(secs)][1:-1]
    q = lambda a, x: sorted(a)[int(len(a)*x)]
    print(os.path.basename(p)[20:60], f"{s[0]['at']/1000:.0f}-{s[-1]['at']/1000:.0f}s n={len(s)}",
          f"fps/s avg {st.mean(whole):.1f} min {min(whole)}",
          f"| gap med {st.median(gaps):.1f} p90 {q(gaps,.9):.1f} >20ms {sum(g>20 for g in gaps)} >34 {sum(g>34 for g in gaps)}",
          f"| work med {st.median(steps):.1f} p90 {q(steps,.9):.1f} max {max(steps):.0f}",
          f"| ticks0 {sum(t==0 for t in ticks)} ticks2+ {sum(t>=2 for t in ticks)}")
