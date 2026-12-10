# A round's events files at a glance (TOR-T12 chat 22): per page load the start-up marks, the jit probe, playable,
# first_tap, context_lost, errors, level starts and ends, and each fps window.
# Usage: python tools/round_events.py "docs/sessions/events/*t12-4*"
import json, sys, glob, os
from datetime import datetime
def t(s): return datetime.fromisoformat(s.replace('Z','+00:00'))
for p in sorted(glob.glob(sys.argv[1])):
    d = json.load(open(p, encoding='utf-8'))
    ev = d['events']; t0 = t(d['loadedAt'])
    out = []
    marks = {}
    for e in ev:
        n = e['name']; da = e.get('data', {})
        if n == 'mark': marks.setdefault(da['what'], da['ms'])
        elif n in ('jit','playable','first_tap','context_lost','error','level_start','level_complete','level_fail','pause','resume','hidden','shown'):
            sec = (t(e['at']) - t0).total_seconds()
            out.append(f"{n}@{sec:.1f}s{(' '+json.dumps(da)) if da else ''}")
    fps = [e['data'] for e in ev if e['name']=='fps']
    span = (t(ev[-1]['at']) - t0).total_seconds()
    print(os.path.basename(p), f"span {span:.0f}s")
    print("  marks", marks)
    for o in out: print("  ", o[:200])
    for f in fps: print("   fps", {k: f[k] for k in f if k in ('ctx','fps','min','avg','s','win','mean','worst')} or f)
