# Fail cases for join.py: (1) the phone list shifted by one spot must trip the coordinate assert;
# (2) the fps shuffled across spots must lose the fit (R2 near 0), 20 shuffles.
import json, numpy as np, random
ph=json.load(open('spots.json')); pc=json.load(open('pc_scan.json'))
by={}
for r in pc: by.setdefault(r[0],[]).append(r)
sh=ph[1:]+ph[:1]; seen={}; tripped=False
try:
    for lv,scene,fps,sec in sh:
        x,z,s=[float(v) for v in scene.split()[1].split(',')]; k=seen.get(lv,0); seen[lv]=k+1
        p=by[lv][k]; assert (p[1],p[2])==(x,z)
except (AssertionError, IndexError): tripped=True
print('shifted join trips the assert:', tripped)
rows=json.load(open('joined.json')); v=np.array([r['verts'] for r in rows],float); y=np.array([60-r['fps'] for r in rows])
r2s=[]
for i in range(20):
    ys=y.copy(); random.Random(i).shuffle(ys); X=np.column_stack([np.ones(len(ys)),v]); b=np.linalg.lstsq(X,ys,rcond=None)[0]
    r2s.append(1-((ys-X@b)**2).sum()/((ys-ys.mean())**2).sum())
print('shuffled R2 max %.3f mean %.3f' % (max(r2s), np.mean(r2s)))
