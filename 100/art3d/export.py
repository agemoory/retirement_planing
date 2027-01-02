# 폰용 모델: 재질 색을 꼭짓점에 굽고, 움직이지 않는 것은 구간별로 한 덩어리로 합친다
import bpy,sys,os,json,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import town;from town import *
a,sun=build(False);S().frame_set(1);O=lambda:[o for o in bpy.data.objects if o.name in bpy.context.view_layer.objects]
def sel(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
def moving(o):
    while o:
        if o.animation_data and o.animation_data.action:return o
        o=o.parent
def under(o,n):
    while o:
        if o.name==n:return True
        o=o.parent
def dec(L,target):
    n=sum(len(p.vertices)-2 for o in L for p in o.data.polygons)
    for o in L:
        k=sum(len(p.vertices)-2 for p in o.data.polygons)
        if k<2500:continue
        if o.data.users>1:o.data=o.data.copy()
        m=o.modifiers.new('d','DECIMATE');m.ratio=max(300/k,min(1,target/n));bpy.context.view_layer.objects.active=o
        while o.modifiers[0]!=m:bpy.ops.object.modifier_move_up(modifier='d')
        bpy.ops.object.modifier_apply(modifier='d')
def kind(m):
    p=m.node_tree.nodes.get('Principled BSDF')
    if p.inputs['Alpha'].default_value<.9:return'alpha_'+m.name
    if p.inputs['Emission Strength'].default_value>=.5 :return'glow'
    return'gloss' if p.inputs['Roughness'].default_value<.46 else'matte'
def base(m):return np.array(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:])
SH={}
def shared(k,src):
    if k not in SH:
        m=bpy.data.materials.new(k);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];v=m.node_tree.nodes.new('ShaderNodeVertexColor');v.layer_name='Col';m.node_tree.links.new(v.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value={'matte':.75,'gloss':.25,'glow':.5}.get(k,.15)
        if k.startswith('alpha'):q=src.node_tree.nodes['Principled BSDF'];p.inputs['Alpha'].default_value=q.inputs['Alpha'].default_value
        SH[k]=m
    return SH[k]
def paint(o):
    if o.data.users>1:o.data=o.data.copy()
    me=o.data
    for l in list(me.color_attributes):me.color_attributes.remove(l)
    at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');c=np.ones((len(me.loops),4),np.float32);mats=[sl.material for sl in o.material_slots]
    for p in me.polygons:c[p.loop_start:p.loop_start+p.loop_total]=base(mats[p.material_index])
    c[:,3]=1;at.data.foreach_set('color',c.ravel());ks=[shared(kind(m),m) for m in mats]
    for i,sl in enumerate(o.material_slots):sl.link='DATA';me.materials[i]=ks[i]
M_=[o for o in O() if o.type=='MESH'];hero_=[o for o in M_ if o.parent==a];cl=[o for o in M_ if o.name.startswith('cloud')];seao=[o for o in M_ if o.data.materials and o.material_slots[0].material.name=='sea'];rest=[o for o in M_ if o not in hero_ and o not in cl and o not in seao]
dec(hero_,26000);mon=[o for o in rest if under(o,'mon')];dec(mon,20000)
for o in hero_+rest:paint(o)
def join(L,n):
    sel(L);bpy.ops.object.join() if len(L)>1 else 0;o=bpy.context.view_layer.objects.active;o.name=n;return o
hero1=join(hero_,'hero')
G={}
for o in rest:
    r=moving(o);k=('m',r.name) if r else('s',int((o.matrix_world.translation.y+200)//26));G.setdefault(k,[]).append(o)
stat=[]
for k,L in G.items():
    if k[0]=='m':
        R=bpy.data.objects[k[1]]
        if L==[R]:continue
        # 움직이는 부모 바로 아래로 모은다
        for o in L:
            if o is not R and o.parent is not R:mw=o.matrix_world.copy();o.parent=R;o.matrix_world=mw
        L2=[o for o in L if o is not R]
        if L2:join(L2,'p_'+k[1])
        continue
    for o in L:
        mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
    stat.append(join(L,'town%d'%k[1]))
sel(stat);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
if 'noao' not in sys.argv:
    s=S();s.render.engine='CYCLES';s.cycles.samples=12;s.world.light_settings.distance=1.6;s.render.bake.target='VERTEX_COLORS'
    for o in stat+[hero1]:
        me=o.data;at=me.color_attributes.new('ao','FLOAT_COLOR','CORNER');me.color_attributes.active_color=at
        if o is hero1:o.modifiers['a'].show_render=False
        sel([o]);bpy.ops.object.bake(type='AO');n=len(me.loops);x=np.empty(n*4,np.float32);me.color_attributes['ao'].data.foreach_get('color',x);ao=x.reshape(-1,4)[:,0];vi=np.empty(n,int);me.loops.foreach_get('vertex_index',vi);z=np.bincount(vi,ao)/np.maximum(1,np.bincount(vi)) if o is hero1 else None;ao=z[vi] if z is not None else ao
        c=np.empty(n*4,np.float32);me.color_attributes['Col'].data.foreach_get('color',c);c=c.reshape(-1,4);k=(.35+.65*ao)[:,None];tint=np.array([1,.86,.9])*(1-k)*.25;c[:,:3]=c[:,:3]*(k+tint);me.color_attributes['Col'].data.foreach_set('color',c.ravel());me.color_attributes.remove(me.color_attributes['ao']);me.color_attributes.active_color=me.color_attributes['Col']
        if o is hero1:o.modifiers['a'].show_render=True
cam=S().camera;CJ=[]
for f in range(1,N+1):S().frame_set(f);CJ.append([round(v,5) for r in cam.matrix_world for v in r]+[round(2*math.atan(12/cam.data.lens)*180/math.pi,3)])
json.dump(CJ,open('/tmp/lo/cam.json','w'));S().frame_set(1)
for x in list(bpy.data.actions):
    if x.users==0 or x.name.endswith('_Loop') or x.name in('Death01','Roll'):bpy.data.actions.remove(x)
bpy.data.objects.remove(cam);bpy.data.objects.remove(sun)
bpy.context.view_layer.update();bpy.ops.wm.save_as_mainfile(filepath='/tmp/lo.blend')
print('tris',sum(len(p.vertices)-2 for o in O() if o.type=='MESH' for p in o.data.polygons),'meshes',sum(o.type=='MESH' for o in O()),'hero',sum(len(p.vertices)-2 for p in hero1.data.polygons))
bpy.ops.export_scene.gltf(filepath='/tmp/lo/scene.glb',export_format='GLB',export_animation_mode='SCENE',export_force_sampling=True,export_vertex_color='ACTIVE',export_yup=True,export_optimize_animation_size=True,export_skins=True,export_def_bones=False,export_frame_range=True)
