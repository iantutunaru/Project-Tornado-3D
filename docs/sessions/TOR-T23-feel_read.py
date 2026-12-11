# feel_read.py <events.json>: the versions in the order flown, the seconds each stood, the lifts in it, and each 10 s fps window with the versions it ran on
import json, sys
from datetime import datetime
t = lambda e: datetime.fromisoformat(e['at'].replace('Z', '+00:00')).timestamp()
d = json.load(open(sys.argv[1], encoding='utf-8')); ev = d['events']; print(d['round'], d['browser'], d['loadedAt'], len(ev), 'events')
cur = None; since = None; total = {}; line = lambda f: ' '.join(f[k] for k in ('motion', 'turn', 'beam', 'lift', 'rise'))
def close(now):
    if cur:
        for k in cur: total[(k, cur[k])] = total.get((k, cur[k]), 0) + now - since
for e in ev:
    if e['name'] == 'feel':
        close(t(e)); cur = e['data']; since = t(e); print(f"{t(e)-t(ev[0]):6.1f}s", line(cur))
    elif e['name'] in ('level_start', 'level_complete', 'level_fail', 'step', 'error', 'pause', 'resume'): print(f"{t(e)-t(ev[0]):6.1f}s   ", e['name'], json.dumps(e.get('data')))
    elif e['name'] == 'fps': print(f"{t(e)-t(ev[0]):6.1f}s    fps", json.dumps(e['data'])[:160], '|', line(cur) if cur else '')
if ev: close(t(ev[-1]))
print({f'{k} {v}': round(s) for (k, v), s in sorted(total.items())})
