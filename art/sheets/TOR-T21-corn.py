"""The rough Blender scene behind TOR-T21-fillers.png (TOR-T21-Q5, Q6): the field fillers at the game camera, the fence
with and without posts; lowcorn() is the corn the user picked. Run from the project root: blender -b --factory-startup
--python art/sheets/TOR-T21-corn.py -- <out folder>"""
import bpy, sys, math, random, os
from mathutils import Vector
out=sys.argv[sys.argv.index('--')+1]
ROOT=r"E:\GameDev Assets\Models\FBX\POLYGON"
FARM=ROOT+r"\POLYGON_Farm_SourceFiles_v6"; MEAD=ROOT+r"\POLYGON_NatureBiomes_MeadowForest_SourceFiles_v3"
ATL=os.path.abspath("art/synty-converted/look_B_farm.png"); CF=MEAD+r"\Textures\Plants\CropField_01.tga"
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='BLENDER_EEVEE_NEXT'
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.8,.88,1,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.75
sun=bpy.data.lights.new('s','SUN'); sun.energy=2.6; sun.angle=.05; so=bpy.data.objects.new('s',sun); so.rotation_euler=(math.radians(40),math.radians(-25),0); sc.collection.objects.link(so)
sc.view_settings.view_transform='Standard'
def flat(n,c):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*[ (x/255)**2.2 for x in c],1); b.inputs['Roughness'].default_value=1; return m
def texm(n,p,clip=False):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=1
    i=nt.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(p); nt.links.new(i.outputs[0],b.inputs[0])
    if clip:
        r=nt.nodes.new('ShaderNodeMath'); r.operation='ROUND'; nt.links.new(i.outputs[1],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Alpha'])
    return m
atl=texm('atl',ATL); cf=texm('cf',CF,True)
def load(pack,model,mat):
    for dp,_,fs in os.walk(pack):
        if model+'.fbx' in fs: p=os.path.join(dp,model+'.fbx'); break
    before=set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=p); new=[o for o in bpy.data.objects if o not in before]
    import re
    ms=[o for o in new if o.type=='MESH' and not re.search('LOD[1-9]',o.name)]
    me=ms[0].data.copy(); me.transform(ms[0].matrix_world)
    for o in new: bpy.data.objects.remove(o,do_unlink=True)
    xs=[v.co for v in me.vertices]; c=Vector(((min(v.x for v in xs)+max(v.x for v in xs))/2,(min(v.y for v in xs)+max(v.y for v in xs))/2,min(v.z for v in xs)))
    for v in me.vertices: v.co-=c
    me.materials.clear(); me.materials.append(mat)
    for q in me.polygons: q.material_index=0
    return me
P=load(FARM,'SM_Prop_Pumpkin_01',atl); WM=load(FARM,'SM_Generic_Ground_Flat_Wheat_01',atl); CL=load(MEAD,'SM_Env_CropField_Clump_01',cf)
COR=load(FARM,'SM_Prop_Plant_Corn_01_M',atl); FE=load(FARM,'SM_Prop_Fence_Painted_01',atl); PO=load(FARM,'SM_Prop_Fence_Painted_Pole_01',atl)
def lowcorn():
    v=[];f=[];mi=[]
    def quad(a,b,c,d,m): k=len(v); v.extend([a,b,c,d]); f.append((k,k+1,k+2,k+3)); mi.append(m)
    def tri(a,b,c,m): k=len(v); v.extend([a,b,c]); f.append((k,k+1,k+2)); mi.append(m)
    for k in range(3):
        a=k*2*math.pi/3; b=a+2*math.pi/3; r=.05; tri((r*math.cos(a),r*math.sin(a),0),(r*math.cos(b),r*math.sin(b),0),(0,0,1.5),0)
    for k,(z,l) in enumerate([(.25,.62),(.4,.62),(.55,.6),(.75,.56),(.9,.5),(1.1,.44),(1.25,.34)]):
        a=k*2.4; c,s=math.cos(a),math.sin(a); w=.14
        root=(0,0,z); m1=(c*l*.5-s*w,s*l*.5+c*w,z+.3); m2=(c*l*.5+s*w,s*l*.5-c*w,z+.3); tip=(c*l,s*l,z+.05)
        tri(root,m2,m1,0); tri(m1,m2,tip,0)
    for k in range(3):
        a=k*2*math.pi/3; b=a+2*math.pi/3; r=.07; tri((.1+r*math.cos(a),r*math.sin(a),.6),(.1+r*math.cos(b),r*math.sin(b),.6),(.12,0,.95),1)
    me=bpy.data.meshes.new('lc'); me.from_pydata(v,[],f); me.materials.append(flat('cg',(92,142,48))); me.materials.append(flat('cy',(240,196,60)))
    for q,m in zip(me.polygons,mi): q.material_index=m
    print('LOWCORN tris',len(f)); return me
LC=lowcorn()
for m in (bpy.data.materials['cg'],): m.use_backface_culling=False
def put(me,x,y,z=0,rot=0,s=1,tag='t'):
    o=bpy.data.objects.new(tag,me); o.location=(x,y,z); o.rotation_euler=(0,0,rot); o.scale=(s,)*3; sc.collection.objects.link(o); return o
def plane(x0,y0,x1,y1,z,m):
    me=bpy.data.meshes.new('p'); me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]); me.materials.append(m); return put(me,0,0)
grass=flat('g',(126,168,72)); road=flat('r',(168,140,104)); soil=flat('s',(164,122,76)); ridge=flat('ri',(188,146,94))
cam=bpy.data.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(50); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
sc.render.resolution_x=390; sc.render.resolution_y=693
def shot(tx,ty,view,name):
    d=view/(math.tan(math.radians(25))*390/693); p=math.radians(58)
    co.location=(tx,ty-d*math.cos(p),d*math.sin(p)); co.rotation_euler=(math.radians(90-58),0,0); sc.render.filepath=out+'/'+name; bpy.ops.render.render(write_still=True)
def wipe():
    for o in list(bpy.data.objects):
        if o not in (so,co): bpy.data.objects.remove(o,do_unlink=True)
# road centre y 0, 4 wide; strips go down (minus y) from -2.5, 18 deep, 10 wide, x -5..5 the middle
def scene(kind0):
    wipe(); R=random.Random(3)
    plane(-60,-60,60,60,-.02,grass); plane(-60,-2,60,2,0,road)
    for s in (-2,-1,0,1,2):
        kind=kind0 if kind0!='mix' else {-2:'low',-1:'mat',0:'low',1:'paint',2:'mat'}[s]
        x0=-5+s*10.6; plane(x0,-20.5,x0+10,-2.5,0,soil)
        for k in range(7): plane(x0+.3+k*1.48,-20.3,x0+.3+k*1.48+.6,-2.7,.015,ridge)
        top=-2.9
        if s==0:
            for k in range(18): put(P,x0+.95+(k%6)*1.62,-3.3-(k//6)*1.48,0,R.random()*6,1.42)
            top=-7.4
        if kind=='mat':
            # a 10 m wide patch of the wheat mat, bisected to the strip
            import bmesh
            bm=bmesh.new(); bm.from_mesh(WM); bm.faces.ensure_lookup_table()
            for co_,no in (((-4.8,0,0),(-1,0,0)),((4.8,0,0),(1,0,0)),((0,(top+20.3)/2,0),(0,1,0)),((0,-(top+20.3)/2,0),(0,-1,0))):
                g=bm.verts[:]+bm.edges[:]+bm.faces[:]; bmesh.ops.bisect_plane(bm,geom=g,plane_co=co_,plane_no=no,clear_outer=True)
            me=bpy.data.meshes.new('wm'); bm.to_mesh(me); bm.free(); me.materials.append(atl)
            me.calc_loop_triangles(); print('MAT tris',len(me.loop_triangles),'h',max(v.co.z for v in me.vertices)); put(me,x0+5,(top-20.3)/2,.02)
        if kind in('clump',):
            n=0; y=top-1
            while y>-19.8:
                for k in range(5): put(CL,x0+1.1+k*1.95,y,0,R.random()*6,.8); n+=1
                y-=1.8
            print('CLUMPS',n,n*256)
        if kind in('low','syn'):
            n=0; y=top-.5
            while y>-20.1:
                for k in range(7): put(LC if kind=='low' else COR,x0+.6+k*1.48,y+R.uniform(-.1,.1),0,R.random()*6,R.uniform(.9,1.1)*(1 if kind=='low' else .85)); n+=1
                y-=1.0
            print('CORN',kind,n)
for kind in ('paint','mat','low','mix'):
    scene(kind); shot(0,-9,9,f'{kind}_1.png'); shot(0,-9,19,f'{kind}_3.png')
wipe(); plane(-60,-60,60,60,-.02,grass)
for a,(yy,posts) in enumerate(((1.7,False),(-1.9,True))):
    for k in range(3):
        x=(k-1)*2.9*.9; put(FE,x,yy,0,0,.928)
        if posts:
            for e in (-1,1): put(PO,x+e*1.16*.928,yy,0,0,.928)
shot(0,-.1,4.8,'fence.png')
print('FE z',[round(v,2) for v in (min(v.co.z for v in FE.vertices),max(v.co.z for v in FE.vertices))])
