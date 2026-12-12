// TOR-T32 chat 2: every scan spot of round 1 staged on the PC, pasted into a dev page (390 x 699, the phone's viewport in
// Safari). Defines __runLevels(levels): loads each level in a same-origin iframe, stages the biggest saucer at each spot in
// round 1's order (src/platform/stand.ts, the walk's grid), and per spot hooks three's onBeforeRender for one __game.info()
// frame: [level, x, z, calls, triangles, thing verts, farmer verts, scenery calls, scenery tris, scenery verts,
// hull verts, thing tris, farmer tris]. Results gather in window.__res (posted to a local receiver to save pc_scan.json).
const S5={1:10,2:13,3:14,7:18,11:19,16:17}, S10={4:26,5:32,9:36,12:31,14:34}, S17={6:[45,15],8:[44,15],10:[46,15],13:[48,16],15:[47,16],17:[48,16],18:[48,16],19:[43,14],20:[54,18]};
function spots(lv){ const o=[[0,0]]; if(S5[lv]){const a=S5[lv]; for(const z of [-a,a]) for(const x of [-a,a]) o.push([x,z]);} else if(S10[lv]){const a=S10[lv]; for(const z of [-a,0,a]) for(const x of [-a,0,a]) o.push([x,z]);} else {const [A,b]=S17[lv]; for(const z of [-A,-b,b,A]) for(const x of [-A,-b,b,A]) o.push([x,z]);} return o; }
window.__runLevels = async function(LEVELS){ const res=[];
for (const lv of LEVELS) {
  const f=document.createElement('iframe'); f.style.cssText='position:fixed;left:0;top:0;width:390px;height:699px;border:0;z-index:99999';
  f.src='/?test&fresh&noclock&level='+lv+'&stage=0,0,5&stand'; document.body.appendChild(f);
  await new Promise(r=>f.onload=r);
  const w=f.contentWindow;
  for (let i=0;i<60 && !w.__game;i++) await new Promise(r=>setTimeout(r,250));
  await new Promise(r=>setTimeout(r,7000));
  const T=await w.eval("import('/node_modules/.vite/deps/three.js?v=d053de96')");
  const EMPTY=function(){};
  const split=()=>{ let info; const a={};
    T.Object3D.prototype.onBeforeRender=function(r,s,c,g,m){ if(!g||!g.attributes||!g.attributes.position) return; const idx=g.index?g.index.count:g.attributes.position.count; const cls=this.userData.props?'S':(g.attributes.skinIndex?'F':(this.isInstancedMesh?(m.type==='ShaderMaterial'?'H':'T'):'O')); const n=this.isInstancedMesh?this.count:1; a[cls]=a[cls]||[0,0,0]; a[cls][0]++; a[cls][1]+=n*idx/3; a[cls][2]+=n*g.attributes.position.count; };
    try{ info=w.__game.info(); } finally { T.Object3D.prototype.onBeforeRender=EMPTY; }
    const v=(k,j)=>a[k]?a[k][j]:0;
    return [info.calls, info.triangles, v('T',2), v('F',2), v('S',0), v('S',1), v('S',2), v('H',2), v('T',1), v('F',1)]; };
  for (const [x,z] of spots(lv)) { w.__game.stage(x,z,5); await new Promise(r=>setTimeout(r,400)); res.push([lv,x,z,...split()]); }
  f.remove();
}
window.__res=(window.__res||[]).concat(res); return res.length; };
