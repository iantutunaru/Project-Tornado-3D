# Join round 1's phone scan spots (fps) with the PC's per-spot draw counts (pc_scan.json), and fit the deficit (60 - fps).
import json, numpy as np
ph=json.load(open('spots.json')); pc=json.load(open('pc_scan.json'))
by={}
for r in pc: by.setdefault(r[0],[]).append(r)
rows=[]; seen={}
for lv,scene,fps,sec in ph:
    x,z,s=[float(v) for v in scene.split()[1].split(',')]
    k=seen.get(lv,0); seen[lv]=k+1
    p=by[lv][k]; assert (p[1],p[2])==(x,z), (lv,k,p[:3],x,z)
    calls,tri,Tv,Fv,Sc,St,Sv,Hv,Tt,Ft=p[3:]
    rows.append(dict(lv=lv,x=x,z=z,fps=fps,calls=calls,tri=tri,verts=Tv+Fv+Sv+Hv,Tv=Tv,Fv=Fv,Sv=Sv,Sc=Sc,Hv=Hv))
print(len(rows),'spots joined')
y=np.array([60-r['fps'] for r in rows])
def col(k): return np.array([r[k] for r in rows],float)
for k in ['calls','tri','verts','Tv','Fv','Sv','Sc']:
    print(f"corr(deficit,{k}) = {np.corrcoef(y,col(k))[0,1]:+.3f}")
for preds in (['calls'],['verts'],['calls','verts'],['Tv','Fv','Sv','Sc'],['tri','calls']):
    X=np.column_stack([np.ones(len(y))]+[col(k) for k in preds]); b,res,*_=np.linalg.lstsq(X,y,rcond=None)
    pred=X@b; r2=1-((y-pred)**2).sum()/((y-y.mean())**2).sum()
    print(preds, 'R2=%.3f'%r2, ' '.join('%s=%.3g'%(n,v) for n,v in zip(['c']+preds,b)))
# where does the bar break: verts of spots >=58 vs <58
v=col('verts'); c=col('calls')
for lo,hi in ((0,1.0e6),(1.0e6,1.2e6),(1.2e6,1.4e6),(1.4e6,1.6e6),(1.6e6,1.8e6),(1.8e6,2.1e6)):
    m=(v>=lo)&(v<hi)
    if m.any(): print(f"verts {lo/1e6:.1f}-{hi/1e6:.1f}M: n={m.sum():3d} mean fps={np.mean(60-y[m]):.2f} under58={np.sum((60-y[m])<58)} calls {c[m].min():.0f}-{c[m].max():.0f}")
json.dump(rows,open('joined.json','w'))
