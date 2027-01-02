# 해안 마을, 할부 괴물, 카메라와 동작. 장면 하나를 두 가지 화질로 쓴다.
import bpy,math,random,sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from char import *
from mathutils import Vector,Euler,Quaternion
FPS=24;N=180;V0=5.6;HI=True;FONT=os.environ.get('JUA') or '/tmp/jua.ttf';rnd=random.Random(7)
S=lambda:bpy.context.scene
def col():return S().collection
def put(o,loc=(0,0,0),rot=(0,0,0),sc=1,par=None):
    o.location=loc;o.rotation_euler=rot;o.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc
    if par:o.parent=par
    return o
MC={}
def obj(me,m,**k):
    o=bpy.data.objects.new(me.name,me);col().objects.link(o)
    if not me.materials:me.materials.append(m)
    elif m and me.materials[0]!=m:o.material_slots[0].link='OBJECT';o.material_slots[0].material=m
    return put(o,**k)
import bmesh
def cube(w,d,h,m,loc,rot=(0,0,0),bev=.02,par=None):
    k=('c',round(w,3),round(d,3),round(h,3),bev,m.name)
    if k not in MC:
        b=bmesh.new();bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=(w,d,h),verts=b.verts);r=min(bev,w*.45,d*.45,h*.45)
        if r>.003:bmesh.ops.bevel(b,geom=b.edges[:],offset=r,segments=2 if HI else 1,profile=.6,affect='EDGES')
        if not HI and d>100:bmesh.ops.subdivide_edges(b,edges=[e for e in b.edges if e.calc_length()>100],cuts=170)
        me=bpy.data.meshes.new('cube');b.to_mesh(me);b.free();me.polygons.foreach_set('use_smooth',[False]*len(me.polygons));MC[k]=me
    return obj(MC[k],m,loc=loc,rot=rot,par=par)
def cyl(r,h,m,loc,rot=(0,0,0),r2=None,seg=20,par=None):
    if not HI and r<1:seg=min(seg,5 if r<.05 else 8 if r<.13 else 14)
    r2=r if r2 is None else r2;k=('y',round(r,3),round(h,3),round(r2,3),seg,m.name)
    if k not in MC:
        b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r2,depth=h);me=bpy.data.meshes.new('cyl');b.to_mesh(me);b.free()
        for p in me.polygons:p.use_smooth=len(p.vertices)==4
        MC[k]=me
    return obj(MC[k],m,loc=loc,rot=rot,par=par)
def sph(r,m,loc,sc=1,par=None,seg=20):
    if not HI:seg=min(seg,7 if r<.13 else 11 if r<.3 else 18)
    k=('s',seg,m.name)
    if k not in MC:
        b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=seg,v_segments=seg*2//3,radius=1);me=bpy.data.meshes.new('sph');b.to_mesh(me);b.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));MC[k]=me
    s=(r,)*3 if not hasattr(sc,'__len__') else tuple(r*x for x in sc);return obj(MC[k],m,loc=loc,sc=s,par=par)
def text(t,size,m,loc,rot,par=None,ext=.012):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=bpy.data.fonts.load(FONT,check_existing=True);c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ext;c.resolution_u=2 if HI else 1;o=bpy.data.objects.new('t',c);col().objects.link(o);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o);me.materials.clear();return obj(me,m,loc=loc,rot=rot,par=par)
def nodes(m,f):
    N=m.node_tree;f(N,N.nodes,N.nodes['Principled BSDF'],N.links.new);return m
def brick(name,c,c2,sc=5):
    if name in bpy.data.materials:return bpy.data.materials[name]
    m=mat(name,c,.85)
    def f(N,n,p,l):
        t=n.new('ShaderNodeTexBrick');x=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeVectorRotate');v.rotation_type='EULER_XYZ';v.inputs['Rotation'].default_value=(math.pi/2,0,0) ;q=n.new('ShaderNodeSeparateXYZ');w=n.new('ShaderNodeCombineXYZ');a=n.new('ShaderNodeMath');l(x.outputs['Object'],q.inputs[0]);l(q.outputs[0],a.inputs[0]);l(q.outputs[1],a.inputs[1]);l(a.outputs[0],w.inputs[0]);l(q.outputs[2],w.inputs[1]);l(w.outputs[0],t.inputs['Vector']);t.inputs['Scale'].default_value=sc;t.inputs['Color1'].default_value=p.inputs['Base Color'].default_value;t.inputs['Color2'].default_value=mat('_'+name,c2).node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value;t.inputs['Mortar'].default_value=(.6,.52,.45,1);t.inputs['Mortar Size'].default_value=.015;l(t.outputs['Color'],p.inputs['Base Color']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.5;b.inputs['Distance'].default_value=.02;b.invert=True;l(t.outputs['Fac'],b.inputs['Height']);l(b.outputs[0],p.inputs['Normal'])
    return nodes(m,f)
WHT=lambda:mat('wall_w','#fff6e6',.85,bump=.12,bs=14)
def giwa(w,d,h,par,loc,m,over=.35):
    # 기와지붕: 골이 진 곡면, 처마 끝이 살짝 들린다
    k=('g',round(w,2),round(d,2),round(h,2))
    if k not in MC:
        nx=int(w/.045) if HI else int(w/.19)*3;ny=12 if HI else 5;V=[];F=[];W=w/2+over;D=d/2+over
        for sgn in(-1,1):
            b=len(V)
            for i in range(nx+1):
                x=-W+2*W*i/nx;u=abs(x)/W
                for j in range(ny+1):
                    t=j/ny;z=h*(1-t)**1.25+.22*u**3*t+.03*u**2;rib=.045*abs(math.sin(math.pi*x/.19))**.7;V.append((x,sgn*D*t,z+rib))
            for i in range(nx):
                for j in range(ny):
                    a=b+i*(ny+1)+j;q=(a,a+1,a+ny+2,a+ny+1);F.append(q if sgn<0 else q[::-1])
        me=bpy.data.meshes.new('giwa');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.update();MC[k]=me
    o=obj(MC[k],m,loc=loc,par=par);z=mat('ridge','#4a5568',.6);cyl(.09,w+2*over,z,(loc[0],loc[1],loc[2]+h+.05),(0,math.pi/2,0),par=par)
    for q in(-1,1):sph(.13,z,(loc[0]+q*(w/2+over),loc[1],loc[2]+h+.1),par=par,seg=12)
    wood=mat('wood','#8a4b2a',.6,bump=.2,bs=20)
    for i in range(int(w/.3)):
        for q in(-1,1):cyl(.035,.3,wood,(loc[0]-w/2+.15+i*.3,loc[1]+q*(d/2+.14),loc[2]+.02),(math.pi/2,0,0),seg=8,par=par)
    return o
def win(par,x,z,w=.75,h=.85,y=-.01,lit=False,c='#ffffff'):
    cube(w+.14,.1,h+.14,mat('fr'+c,c,.5),(x,y,z),par=par,bev=.02);cube(w,.06,h,mat('glass','#7fc4dd',.06,coat=1) if not lit else mat('lit','#ffe2a0',.3,emit=.8),(x,y-.035,z),par=par,bev=.01);cube(.045,.08,h,mat('fr'+c,c,.5),(x,y-.05,z),par=par,bev=.008);cube(w+.24,.18,.06,mat('fr'+c,c,.5),(x,y-.06,z-h/2-.09),par=par,bev=.015)
def plant(par,x,y,z,k=1,fl='#ff6f91'):
    cyl(.1*k,.16*k,mat('pot','#d9693a',.7),(x,y,z+.08*k),r2=.13*k,par=par)
    for i in range(5):a=i*1.26;sph(.09*k,mat('leaf2','#4fae3f',.6),(x+math.cos(a)*.08*k,y+math.sin(a)*.08*k,z+(.22+.05*(i%2))*k),par=par,seg=10)
    for i in range(4):a=i*1.6+.4;sph(.035*k,mat('fl'+fl,fl,.5),(x+math.cos(a)*.11*k,y+math.sin(a)*.11*k,z+.31*k),par=par,seg=8)
SHOP=[('할매 분식','#e8402a','#ffffff'),('파도 상회','#1c8fb8','#ffffff'),('별 사진관','#f2a81d','#3a2118'),('동백 꽃집','#d6336c','#ffffff'),('바다 세탁','#2f9e6f','#ffffff'),('달 문구','#6a4ad0','#ffe27a')]
def shop(y,i,w=5):
    g=bpy.data.objects.new('shop',None);col().objects.link(g);put(g,(5.15,y,0),(0,0,-math.pi/2));n,c,tc=SHOP[i%6];H=[5.2,6.4,5.6][i%3];wall=[brick('br1','#c8583a','#b04a30'),mat('w1','#ffd98a',.85,bump=.15,bs=12),mat('w2','#8fd3c8',.85,bump=.15,bs=12),brick('br2','#f0e2cc','#e2cfb4'),mat('w3','#ffb3a0',.85,bump=.15,bs=12),mat('w4','#a9c8f0',.85,bump=.15,bs=12)][i%6];tr=mat('trim','#fffaf0',.6)
    cube(w,5,H,wall,(0,2.5,H/2),par=g,bev=.04);cube(w+.24,5.2,.2,tr,(0,2.5,H+.05),par=g);cube(w+.1,.16,.14,tr,(0,-.02,2.95),par=g)
    for q in(-1,1):cube(.2,.12,H,tr,(q*(w/2-.08),-.03,H/2),par=g)
    cube(w-.5,.1,2.3,mat('in','#5a3a2a',.6),(0,.0,1.2),par=g);cube(w*.5,.08,1.7,mat('lit','#ffe2a0',.3,emit=.8),(-w*.18,-.05,1.35),par=g);cube(w*.5+.14,.06,1.84,tr,(-w*.18,-.03,1.35),par=g)
    for q in range(4):cube(.05,.1,1.7,tr,(-w*.18-w*.25+w*.5*q/3,-.08,1.35),par=g,bev=.01)
    for r in range(2):
        for q in range(6):sph(.11,mat('gd'+str((q+r+i)%5),['#ff5a4a','#ffc02e','#4fc46a','#4aa8ff','#ff8fc0'][(q+r+i)%5],.4),(-w*.18-w*.2+q*.38,-.12,.72+r*.55),par=g,seg=10)
    cube(w*.5,.3,.06,mat('wood','#8a4b2a',.6,bump=.2,bs=20),(-w*.18,-.12,.6),par=g);cube(1.0,.1,2.05,mat('dr'+c,c,.5),(w*.3,-.05,1.05),par=g);cube(.72,.06,1.3,mat('glass','#7fc4dd',.06,coat=1),(w*.3,-.1,1.25),par=g);sph(.05,mat('gold','#ffc02e',.22,metal=.9),(w*.3-.38,-.14,1.05),par=g,seg=10)
    k=11
    for q in range(k):cube((w-.2)/k,1.15,.05,mat('aw'+c,c,.7) if q%2 else tr,(-(w-.2)/2+(w-.2)*(q+.5)/k,-.55,2.42),(.35,0,0),par=g,bev=.01);cube((w-.2)/k,.04,.2,mat('aw'+c,c,.7) if q%2 else tr,(-(w-.2)/2+(w-.2)*(q+.5)/k,-1.09,2.15),par=g,bev=.015)
    cube(w-.5,.22,.72,mat('sg'+c,c,.4,coat=.5),(0,-.14,3.4),par=g,bev=.08);text(n,.6,mat('st'+tc,tc,.4,emit=.15),(0,-.27,3.38),(math.pi/2,0,0),par=g)
    bl=cube(.16,.75,1.2,mat('sg'+c,c,.4,coat=.5),(w/2-.3,-.5,4.4),par=g,bev=.06)
    for q in(-1,1):text('\n'.join(n.replace(' ','')[-2:]),.42,mat('st'+tc,tc,.4,emit=.15),(w/2-.3+q*.09,-.5,4.4),(math.pi/2,0,q*math.pi/2),par=g)
    for f in range(1 if H<6 else 1):
        for x in(-1.6,-.2,1.1):win(g,x,4.55,lit=(i+int(x))%3==0)
    for x in(-1.6,1.1):
        for q in range(3):plant(g,x-.25+q*.25,-.17,4.02,.7,['#ff6f91','#ffd23e','#ffffff'][q])
    cube(.8,.35,.55,mat('ac','#e9edf0',.5),(-.2,-.25,3.95),par=g,bev=.05);cyl(.2,.03,mat('acf','#9aa6b0',.5),(-.2,-.43,3.95),(math.pi/2,0,0),par=g)
    for q in range(3):plant(g,w*.3+.75-.0*q,-.3-q*.32,0,1.25,['#ff6f91','#ffd23e','#b58cff'][q])
    if i%3==0:cyl(.75,1.2,mat('tank','#2f7de1',.4,coat=.4),(1,2.4,H+.8),par=g);cyl(.8,.1,mat('tank2','#1f5fb5',.4),(1,2.4,H+1.42),par=g)
    else:
        giwa(2.6,2,.7,g,(0,2.5,H+1.2),mat('tile','#5b6b82',.5,coat=.3));cube(2.4,1.8,1.1,WHT(),(0,2.5,H+.6),par=g)
def hanok(y,w=6):
    g=bpy.data.objects.new('hanok',None);col().objects.link(g);put(g,(5.3,y,0),(0,0,-math.pi/2));wood=mat('wood','#8a4b2a',.6,bump=.2,bs=20);st=mat('stone','#a9a195',.9,bump=.5,bs=9);tile=mat('tile','#5b6b82',.5,coat=.3)
    for i in range(int(w/.42)):
        for r in range(3):
            s=rnd.uniform(.85,1.1);sph(.25,mat('st'+str(rnd.randrange(3)),['#b5ac9e','#9c9488','#c7bfb0'][rnd.randrange(3)],.9,bump=.4,bs=12),(-w/2+.21+i*.42+(r%2)*.2,0,.2+r*.34),(s,.75,.78),par=g,seg=10)
    cube(w,.34,1.1,mat('mud','#c9a97c',.95,bump=.3,bs=10),(0,.03,.55),par=g);giwa(w,.3,.22,g,(0,0,1.15),tile,.14)
    b=3.2;cube(w-.8,3.6,.5,st,(0,b+.3,.5),par=g);cube(w-1,3,2.3,WHT(),(0,b+.5,1.9),par=g)
    for i in range(5):cyl(.11,2.5,wood,(-(w-1)/2+(w-1)*i/4,b-1.02,1.95),par=g)
    for z in(.85,2.35,3.0):cube(w-.9,.14,.16,wood,(0,b-1.02,z),par=g)
    for i in range(4):
        x=-(w-1)/2+(w-1)*(i+.5)/4;cube(.85,.05,1.3,mat('paper','#fff1cf',.8,emit=.25),(x,b-1.03,1.6),par=g,bev=.005)
        for q in range(4):cube(.025,.07,1.3,wood,(x-.36+q*.24,b-1.05,1.6),par=g,bev=.004)
        for q in range(4):cube(.85,.07,.025,wood,(x,b-1.05,1.1+q*.33),par=g,bev=.004)
    giwa(w-.6,3.4,1.35,g,(0,b+.5,3.1),tile,.75)
    for i in range(6):plant(g,-w/2+.5+i*.9,-.42,0,1.3,['#ff6f91','#ffd23e','#b58cff'][i%3])
def tree(x,y,k=1,c=('#ffa9c6','#ff8fb5','#ffd0de')):
    bark=mat('bark','#6b4230',.9,bump=.6,bs=14);g=bpy.data.objects.new('tree',None);col().objects.link(g);put(g,(x,y,0),(0,0,rnd.uniform(0,6)),k);cyl(.17,1.7,bark,(0,0,.85),(.05,0,0),r2=.11,par=g)
    for a in range(4):q=a*1.57+.3;cyl(.085,1.3,bark,(math.cos(q)*.35,math.sin(q)*.35,2.05),(-math.sin(q)*.65,math.cos(q)*.65,0),r2=.04,seg=10,par=g)
    B=[(0,0,3.05,.95)]+[(math.cos(a*1.05)*.85,math.sin(a*1.05)*.85,2.6+.25*(a%2),.68) for a in range(6)]+[(math.cos(a*2.1+.5)*.5,math.sin(a*2.1+.5)*.5,3.55,.6) for a in range(3)]
    if not HI:
        for i,(X,Y,Z,r) in enumerate(B):sph(r,mat('bl'+c[i%2],c[i%2],.8),(X,Y,Z),(1,1,.85),par=g,seg=14)
        return
    k2=('blos',c[0])
    for v in range(1):
        if k2 not in MC:
            V=[];F=[];M_=[];r0=random.Random(3)
            for X,Y,Z,r in B:
                for _ in range(900):
                    u=r0.uniform(-1,1);t=r0.uniform(0,6.283);q=math.sqrt(1-u*u);n=Vector((q*math.cos(t),q*math.sin(t),u));p=Vector((X,Y,Z))+Vector((n.x,n.y,n.z*.85))*r*r0.uniform(.72,1.08);R=Euler((r0.uniform(0,6),r0.uniform(0,6),r0.uniform(0,6))).to_matrix();s=r0.uniform(.05,.085);b=len(V);V+=[(p+R@Vector(z)*s)[:] for z in((0,-1,0),(.8,-.3,.25),(.5,.8,.1),(-.5,.8,.1),(-.8,-.3,.25))];F.append(tuple(range(b,b+5)));M_.append(r0.choice((0,0,1,2)))
                V0_=len(V)
            me=bpy.data.meshes.new('blos');me.from_pydata(V,[],F)
            for z in c:
                m=mat('petal'+z,z,.7);p=m.node_tree.nodes['Principled BSDF'];p.inputs['Subsurface Weight'].default_value=0;p.inputs['Emission Color'].default_value=p.inputs['Base Color'].default_value;p.inputs['Emission Strength'].default_value=.18;me.materials.append(m)
            me.polygons.foreach_set('material_index',M_);MC[k2]=me
        o=bpy.data.objects.new('blos',MC[k2]);col().objects.link(o);o.parent=g
        for X,Y,Z,r in B:sph(r*.72,mat('bin'+c[1],c[1],.9),(X,Y,Z),(1,1,.85),par=g,seg=12)
def bush(x,y,z,r,c):
    k=('bush',c)
    if k not in MC:
        V=[];F=[];R0=random.Random(5)
        for _ in range(520):
            u=R0.uniform(-.3,1);t=R0.uniform(0,6.283);q=math.sqrt(1-u*u);p=Vector((q*math.cos(t),q*math.sin(t),u))*R0.uniform(.86,1.05);R=Euler((R0.uniform(0,6),R0.uniform(0,6),R0.uniform(0,6))).to_matrix();b=len(V);V+=[(p+R@Vector(v)*.13)[:] for v in((-1,-1,0),(1,-1,0),(1,1,.2),(-1,1,.2))];F.append((b,b+1,b+2,b+3))
        me=bpy.data.meshes.new('bush');me.from_pydata(V,[],F);MC[k]=me
    if HI:obj(MC[k],mat('hy'+c,c,.7,emit=.1),loc=(x,y,z),sc=r)
    sph(r*(.84 if HI else 1),mat('hyb'+c,c,.9),(x,y,z),seg=12)
def pole(y):
    w=mat('pole','#b5aa9c',.9,bump=.2);cyl(.13,7,w,(4.55,y,3.5),r2=.09)
    for z in(6.3,6.7):cube(1.5,.1,.1,mat('pol2','#7c7268',.8),(4.55,y,z))
    cyl(.24,.75,mat('trans','#8d99a5',.5,coat=.3),(4.2,y,5.4));b=mat('wire','#2a2a33',.6)
    for x,z in((3.9,6.38),(5.2,6.38),(4.0,6.78),(5.1,6.78)):
        P=[(x,y-12*t/12,z-.45*math.sin(math.pi*t/12)) for t in range(13)]
        for p,q in zip(P,P[1:]):
            d=Vector(q)-Vector(p);o=cyl(.014,d.length,b,(Vector(p)+Vector(q))/2,seg=5);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def lamp(y):
    g=mat('lampm','#1f6f78',.4,coat=.3);cyl(.06,3.6,g,(-3.5,y,1.8));cyl(.11,.3,g,(-3.5,y,.15))
    for q in(-1,1):cyl(.03,.55,g,(-3.5+q*.27,y,3.5),(0,math.pi/2,0));sph(.17,mat('globe','#fff3cf',.3,emit=1),(-3.5+q*.55,y,3.6));cyl(.19,.08,g,(-3.5+q*.55,y,3.8),r2=.04)
def clouds():
    f='/tmp/cloud.png'
    if not os.path.exists(f):
        W,H=1024,512;R=np.random.default_rng(5);a=np.zeros((H,W));sh=np.zeros((H,W));Y,X=np.mgrid[0:H,0:W]
        L=[]
        for cx,w,h in((250,190,250),(620,250,330),(880,110,140)):
            for _ in range(150):
                t=R.normal(0,.42);ht=max(0,1-abs(t)**1.6)*h;y=R.uniform(0,1)**.8*ht;L.append((cx+t*w,H-70-y,R.uniform(16,46)*(1.15-.5*y/h)))
        L.sort(key=lambda z:z[1])
        for x,y,r in L:
            d=np.hypot(X-x,(Y-y));e=np.clip((r-d)/(r*.22),0,1);nz=np.sqrt(np.clip(1-(d/r)**2,0,1));lit=.86+.14*np.clip(((X-x)*.5-(Y-y)*.95)/r*.8+.1,-1,1);lit-=.10*np.clip((y-(H-200))/160,0,1);sh=sh*(1-e)+lit*e;a=np.maximum(a,e)
        a*=np.clip((H-30-Y)/70,0,1);from PIL import Image
        from scipy.ndimage import gaussian_filter as gf
        a=gf(a,1.2);sh=np.clip(gf(sh,2.2)/np.maximum(gf((sh>0)*1.,2.2),.05),0,1);rgb=np.stack([sh**1.5*255,sh**1.15*255,255*sh**.55],-1);Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8)).save(f)
    im=bpy.data.images.load(f,check_existing=True);m=bpy.data.materials.new('cloud');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links.new;p=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=im;p.inputs['Base Color'].default_value=(0,0,0,1);p.inputs['Roughness'].default_value=1;p.inputs['Specular IOR Level'].default_value=0;l(t.outputs[0],p.inputs['Emission Color']);l(t.outputs[1],p.inputs['Alpha']);p.inputs['Emission Strength'].default_value=.95
    for x,y,z,s,f in((-60,-300,30,150,1),(120,-320,40,170,-1),(-230,-300,24,150,-1),(-20,260,30,190,1),(-260,0,26,170,1)):
        bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.name='cloud';o.data.materials.append(m);put(o,(x,y,z),(math.pi/2,0,0 if y<0 else math.pi if y>100 else math.pi/2),(s*f,s*.5,1));o.visible_shadow=False
def hills():
    R=random.Random(2);gr=mat('hill','#5fb35a',.95);g2=mat('hill2','#86c9a8',.95)
    for x,y,r,h in((60,-60,45,30),(75,-130,55,44),(55,20,45,26),(85,-190,50,34)):sph(1,gr,(x,y,-3),(r,r*1.1,h),seg=32)
    for x,y,r,h in((-140,-260,60,22),(-60,-330,50,16),(-230,-200,60,18)):sph(1,g2,(x,y,-4),(r,r*.6,h),seg=32)
    C=['#ff8f6b','#ffd166','#7fd1c7','#8fb8ff','#fff1d6','#ff9fb8','#a5d86e'];T=['#e0573a','#4a78b8','#3f8a78']
    for i in range(70):
        y=R.uniform(-125,15);d=R.uniform(0,1);x=17+d*26;z=1+d*15+R.uniform(-.5,.5);w=R.uniform(2.6,4);h=R.uniform(2.6,4);cube(w,w,h+4,mat('hh'+C[i%7],C[i%7],.9),(x,y,z-2+h/2),bev=.05);cyl(w*.78,1.1,mat('hr'+T[i%3],T[i%3],.8),(x,y,z+h+.5),(0,0,math.pi/4),r2=w*.12,seg=4)
        for q in(-.6,.6):cube(.06,.6,.7,mat('glass','#7fc4dd',.06,coat=1),(x-w/2-.02,y+q*1.1,z+h*.6),bev=.01)
        if i%2:sph(1.1,mat('bush','#3f9a48',.9),(x-2,y+2,z),seg=12)
def hz(n,c):
    a=[int(c[i:i+2],16) for i in(1,3,5)];b=(190,224,246);h='#'+''.join('%02x'%int(x*.62+y*.38) for x,y in zip(a,b));return mat(n+c,h,.95,emit=.22)
def farvillage():
    gr=hz('fg','#6fbf62');sph(1,gr,(14,-178,-4),(62,44,36),seg=40);R=random.Random(4);C=['#ff8f6b','#ffd166','#7fd1c7','#8fb8ff','#fff1d6','#ff9fb8','#a5d86e'];T=['#e0573a','#4a78b8','#3f8a78']
    for i in range(165):
        X=R.uniform(-.72,.8);Z=R.uniform(.1,.8)
        if X*X+Z*Z>.93:continue
        Y=math.sqrt(1-X*X-Z*Z);x,y,z=14+X*62,-178+Y*44,-4+Z*36;w=R.uniform(3,4.6);h=R.uniform(3,5);cube(w,w,h+3,hz('fh',C[i%7]),(x,y,z+h/2-1.2),bev=.05);cyl(w*.78,1.3,hz('fr',T[i%3]),(x,y,z+h+.9),(0,0,math.pi/4),r2=w*.15,seg=4)
        for q in(-.25,.25):cube(.9,.1,1,hz('fw','#5a9cc0'),(x+q*w,y+w/2+.02,z+h*.55),bev=.01)
        if i%3==0:sph(R.uniform(1.2,2),hz('fb','#4fae55'),(x+w,y+1,z+.5),seg=12)
def sea():
    w=mat('sea','#149fc4',.08,coat=.6)
    if HI:
        def f(N,n,p,l):
            a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=1.1;a.inputs['Detail'].default_value=5;x=n.new('ShaderNodeTexCoord');l(x.outputs['Object'],a.inputs['Vector']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=.25;l(a.outputs[0],b.inputs['Height']);l(b.outputs[0],p.inputs['Normal'])
        nodes(w,f)
    bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.data.materials.append(w);put(o,(-262,-80,-1.5),(0,0,0),(500,900,1))
    bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.data.materials.append(mat('sand','#ffe3ab',.95,bump=.3,bs=3));put(o,(-9,-50,-1.05),(0,-.13,0),(9,260,1))
    for i,(x,y) in enumerate(((-13.2,0),(-13.8,0))):cube(.35,260,.05,mat('foam','#ffffff',.8),(x,-50,-1.48),bev=.02)
    r=mat('rail','#ffffff',.35,coat=.4);t=mat('railt','#19b5a5',.35,coat=.4);cube(.35,200,1.6,mat('conc','#e6ddcf',.9,bump=.3,bs=6),(-4.9,-60,-.62))
    for y in range(-130,22,2):cube(.13,.13,1.0,r,(-4.9,y,.65),bev=.03);sph(.085,t,(-4.9,y,1.2),seg=10)
    for z in(.5,.8,1.08):cyl(.035 if z<1 else .05,160,t if z>1 else r,(-4.9,-55,z),(math.pi/2,0,0),seg=10)
    y=-92;cyl(1.5,1,mat('conc','#e6ddcf',.9,bump=.3,bs=6),(-22,y,-1));
    for i in range(5):cyl(1.15-.1*i,1.6,mat('white','#f7f5ef',.45,coat=.2) if i%2 else mat('red','#f0442e',.4,coat=.3),(-22,y,.2+i*1.6),r2=1.05-.1*i,seg=28)
    cyl(1.0,.15,r,(-22,y,7.9),seg=28);cyl(.5,1,mat('globe','#fff3cf',.3,emit=1),(-22,y,8.4));cyl(.75,.7,mat('red','#f0442e',.4,coat=.3),(-22,y,9.2),r2=.05)
    for x,y,c in((-26,-40,'#ff7a3c'),(-34,-66,'#2f7de1'),(-24,-118,'#ffd23e'),(-48,-90,'#ff5f8f')):
        g=bpy.data.objects.new('boat',None);col().objects.link(g);put(g,(x,y,-1.35),(0,0,rnd.uniform(-.6,.6)),1.3);sph(1,mat('bt'+c,c,.4,coat=.4),(0,0,.2),(.75,2,.5),par=g);cube(1,1.2,.9,mat('white','#f7f5ef',.45,coat=.2),(0,.3,.95),par=g,bev=.1);cyl(.04,2.6,mat('wood','#8a4b2a',.6),(0,-.6,1.7),par=g)
def street():
    asp=mat('asphalt','#6d6a78',.9,bump=.35,bs=40);walk=brick('walk','#f0cfa8','#e6bd92',2.2)if HI else mat('walk','#f0cfa8',.9);cu=mat('curb','#f5efe4',.8)
    cube(6,220,.3,asp,(0,-70,-.15),bev=0);cube(2.6,220,.3,walk,(4.3,-70,-.02),bev=0);cube(1.9,220,.3,walk,(-4.0,-70,-.02),bev=0);cube(40,220,.3,mat('grass','#7cc658',.95),(25.5,-70,-.05),bev=0)
    for q in(-3.06,3.06):cube(.2,220,.34,cu,(q,-70,0),bev=.03)
    y_=mat('yel','#ffcb2e',.7);w=mat('lineW','#fffdf5',.7)
    for q in(-2.75,2.75):cube(.1,220,.01,y_,(q,-70,.004),bev=0)
    for i in range(44):cube(.12,1.7,.01,w,(0,16-i*3.6,.004),bev=0)
    for y in(-11,-46):
        for i in range(8):cube(.42,2.4,.012,w,(-2.45+i*.7,y,.006),bev=0)
    for y,t in((-6.5,'천천히'),(-27,'학교앞'),(-38,'천천히')):o=text(t,1.25,w,(-1.45,y,.008),(0,0,math.pi),ext=.001);o.scale=(.8,1.9,1)
    for x,y in((1.5,-4),(-1.2,-16),(1.1,-24),(1.6,-36)):
        cyl(.42,.012,mat('mh','#8d8a94',.45,metal=.6),(x,y,.006),seg=28);[cyl(.36-.1*q,.016,mat('mh'+str(q%2),['#77747f','#9a97a1'][q%2],.45,metal=.6),(x,y,.007+q*.001),seg=28) for q in range(3)]
    for i,y in enumerate((11,5.5,-.2,-12.3,-17.8,-30,-35.5,-47.7,-53.2,-65,-70.5,-82,-88,-100)):shop(y,i)
    for y in(-6.3,-24,-41.5,-59,-76,-94):hanok(y)
    for y in range(18,-112,-12):pole(y)
    for y in range(14,-112,-9):lamp(y)
    for i,y in enumerate(range(12,-112,-7)):
        tree(3.75,y+1.5,.95+.1*(i%3))
    for i,y in enumerate(range(10,-112,-6)):
        for q in range(4):bush(-4.48+.12*(q%2),y-.05+q*.37,.5+.1*(q%2),.3,['#7fb2ff','#c09cff','#ffb0da'][(i+q)%3])
        cube(.7,1.9,.3,mat('box_','#ffffff',.6),(-4.5,y+.5,.2),bev=.06)
    # 만국기
    C=['#ff5a4a','#ffc02e','#4fc46a','#4aa8ff','#ff8fc0','#ffffff']
    for y in range(8,-112,-9):
        for i in range(17):
            t=i/16;x=-3.5+t*8.2;z=3.5+t*1.4-1.0*math.sin(math.pi*t);k=('flag',)
            if k not in MC:me=bpy.data.meshes.new('flag');me.from_pydata([(-.16,0,0),(.16,0,0),(0,0,-.36)],[],[(0,1,2)]);MC[k]=me
            MC[k].materials.clear();obj(MC[k].copy(),mat('fg'+str(i%6),C[i%6],.7),loc=(x,y,z),rot=(rnd.uniform(-.4,.4),0,rnd.uniform(-.2,.2)))
    # 자판기, 스쿠터, 우체통
    for y in(-8.9,-33,-62):
        for q,c in((0,'#f0442e'),(.95,'#2f7de1')):cube(.8,.85,1.85,mat('vm'+c,c,.35,coat=.5),(4.75,y+q,1.05),bev=.05);cube(.05,.68,.85,mat('lit2','#eafcff',.3,emit=.9),(4.34,y+q,1.42),bev=.01);[cyl(.06,.17,mat('gd'+str((k+int(q))%5),['#ff5a4a','#ffc02e','#4fc46a','#4aa8ff','#ff8fc0'][(k+int(q))%5],.4),(4.3,y+q-.24+(k%4)*.16,1.2+(k//4)*.35),seg=10) for k in range(8)]
    for y in(-2.6,-27,-50.5):
        g=bpy.data.objects.new('sc',None);col().objects.link(g);put(g,(3.7,y,.13),(0,0,.25));c=mat('scm','#3fc9b0',.25,coat=.8);bk=mat('tire','#26232b',.8)
        for q in(-.55,.5):o=cyl(.24,.13,bk,(0,q,.24),(0,math.pi/2,0),par=g);cyl(.12,.15,mat('ac','#e9edf0',.5),(0,q,.24),(0,math.pi/2,0),par=g)
        sph(.3,c,(0,.42,.55),(.7,1.25,.75),par=g);cube(.3,.5,.08,c,(0,-.05,.3),par=g,bev=.03);cube(.34,.08,.65,c,(0,-.42,.62),(-.25,0,0),par=g,bev=.04);cube(.26,.6,.1,mat('seat','#8a4b2a',.5),(0,.35,.82),par=g,bev=.05);cyl(.025,.6,bk,(0,-.36,1.02),(0,math.pi/2,0),par=g);sph(.09,mat('globe','#fff3cf',.3,emit=1),(0,-.5,.95),par=g,seg=12)
def monster():
    g=bpy.data.objects.new('mon',None);col().objects.link(g);pk=mat('mon','#e6246f',.18,coat=1,sss=.05);dk=mat('mond','#8f1247',.4,coat=.4);wh=mat('white','#f7f5ef',.45,coat=.2);gold=mat('gold','#ffc02e',.22,metal=.9);ink=mat('ink','#241418',.15,coat=1);b=bpy.data.objects.new('monb',None);col().objects.link(b);b.parent=g;b.location=(0,0,.62)
    def add(n,f,lo,hi,h,m,par=b):o=mesh(n,f,A(lo),A(hi),h,m);o.parent=par;return o
    bd=rbox(A([0,0,.95]),(.82,.2,.95),.19);mo=ell(A([0,-.2,.58]),(.56,.2,.3));add('mbody',sub(U(.03,bd,*[capf((q*.55,0,1.8),(q*.78,-.02,2.18),.13,.02) for q in(-1,1)]),mo,.04),(-.95,-.4,-.1),(.95,.4,2.3),.022,pk)
    add('mmouth',lambda p:np.maximum(ell(A([0,-.17,.58]),(.57,.17,.31))(p),-ell(A([0,-.26,.58]),(.5,.2,.25))(p)),(-.7,-.5,.2),(.7,.1,1),.02,mat('mouthm','#4a0820',.4));add('mton',U(.03,ell(A([-.06,-.2,.42]),(.2,.16,.09)),ell(A([.07,-.27,.37]),(.17,.14,.07))),(-.4,-.5,.2),(.4,.1,.6),.016,mat('tongue','#ff7f7a',.3))
    for i in range(7):
        x=-.42+i*.14;z=.58+.29*math.sqrt(1-(x/.57)**2);cyl(.065,.17,wh,(x,-.2,z-.05),(math.pi,0,0),r2=.008,seg=10,par=b)
        if 0<i<6:cyl(.05,.13,wh,(x,-.2,1.16-z+.05),r2=.008,seg=10,par=b)
    for q in(-1,1):sph(.235,mat('eyew','#ffffff',.12,coat=1),(q*.27,-.17,1.27),(1,.5,1.05),par=b);sph(.1,mat('mir','#ffcf1f',.15,coat=1,emit=.6),(q*.24,-.275,1.24),(1,.4,1),par=b);sph(.052,ink,(q*.235,-.31,1.235),(.7,.4,1.2),par=b);o=add('mbrow',capf((q*.09,-.25,1.38),(q*.52,-.22,1.62),.055,.07),(min(0,q*.65),-.4,1.25),(max(0,q*.65),-.1,1.75),.016,dk)
    cube(.34,.05,.26,gold,(-.55,.2,1.4),par=b,bev=.03);cube(1.66,.03,.3,ink,(0,.2,.5),par=b,bev=.005)
    text('할부',.34,wh,(.38,.215,1.35),(math.pi/2,0,math.pi),par=b);text('할부 36개월',.17,wh,(0,-.215,1.76),(math.pi/2,0,0),par=b,ext=.01);[cube(.1,.02,.03,gold,(-.5+i*.14,.215,.95),par=b,bev=.005) for i in range(8)]
    J={}
    for s,q in(('L',1),('R',-1)):
        up=bpy.data.objects.new('mua'+s,None);lo=bpy.data.objects.new('mfa'+s,None);th=bpy.data.objects.new('mth'+s,None);sh=bpy.data.objects.new('msh'+s,None)
        for o in(up,lo,th,sh):col().objects.link(o)
        up.parent=b;up.location=(q*.86,0,1.15);lo.parent=up;lo.location=(0,0,-.6);th.parent=b;th.location=(q*.4,0,.08);sh.parent=th;sh.location=(0,0,-.36)
        add('mu',capf((0,0,0),(0,0,-.6),.13,.105),(-.2,-.2,-.75),(.2,.2,.2),.02,pk,up);hp=A([0,0,-.66]);add('mf',capf((0,0,0),(0,0,-.5),.105,.12),(-.2,-.2,-.7),(.2,.2,.2),.02,pk,lo);add('mc',tor(A([0,0,-.52]),.12,.045),(-.25,-.25,-.65),(.25,.25,-.4),.016,wh,lo)
        add('mh',U(.04,ell(hp,(.19,.1,.17)),*[capf(hp+A([-.15+i*.1,-.02,-.1]),hp+A([-.19+i*.127,-.07,-.33]),.055,.045) for i in range(4)],capf(hp+A([-q*.13,-.03,.03]),hp+A([-q*.3,-.08,-.1]),.055,.045)),hp-.45,hp+.35,.018,wh,lo)
        add('mt',capf((0,0,0),(0,0,-.36),.15,.13),(-.2,-.2,-.55),(.2,.2,.2),.022,dk,th);add('ms',U(.05,capf((0,0,0),(0,0,-.2),.13,.1),ell(A([0,-.1,-.26]),(.16,.27,.11))),(-.25,-.45,-.42),(.25,.25,.2),.02,ink,sh);J[s]=(up,lo,th,sh)
    return g,b,J
def ease(a,b,x):x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)
def world():
    w=bpy.data.worlds.new('w');S().world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links.new;bg=n['Background'];t=n.new('ShaderNodeTexCoord');q=n.new('ShaderNodeSeparateXYZ');r=n.new('ShaderNodeValToRGB');l(t.outputs['Generated'],q.inputs[0]);l(q.outputs[2],r.inputs[0]);l(r.outputs[0],bg.inputs[0]);e=r.color_ramp.elements;e[0].position=0;e[0].color=(.62,.86,1,1);e[1].position=.55;e[1].color=(.03,.2,.75,1);x=e.new(.16);x.color=(.2,.56,.98,1);bg.inputs[1].default_value=.95
    sd=bpy.data.lights.new('sun','SUN');sd.energy=6.2;sd.angle=.012;sd.color=(1,.87,.68);s=bpy.data.objects.new('sun',sd);col().objects.link(s);s.rotation_euler=Vector((.62,.42,-.72)).to_track_quat('-Z','Y').to_euler();return s
JUMP=(104,122)
def build(hi=True):
    global HI;HI=hi;bpy.ops.wm.read_factory_settings(use_empty=True);S().render.fps=FPS;S().frame_start=1;S().frame_end=N;sun=world();a,J,out=hero();street();sea();hills();farvillage();clouds();HI=True;g,b,MJ=monster();HI=hi
    # 동작: 전력질주와 점프를 섞어 새로 굽는다
    def grab(n,f):
        act(a,n);S().frame_set(int(f),subframe=f%1);return{p.name:(p.rotation_quaternion.copy(),p.location.copy()) for p in a.pose.bones}
    sp=[grab('Sprint_Loop',i/2) for i in range(32)];jp=grab('Jump_Loop',10);a.animation_data.action=None;ac=bpy.data.actions.new('run');a.animation_data.action=ac
    for p in a.pose.bones:p.rotation_mode='QUATERNION'
    path=lambda t:(.9*math.sin(t*.9-.6)-.2+(-.55*ease(3.3,3.9,t)+.75*ease(5.6,6.4,t)),-V0*t)
    for f in range(1,N+1):
        t=(f-1)/FPS;q=(t*FPS*2*1.02)%32;i=int(q);k=q-i;A0,A1=sp[i],sp[(i+1)%32];j=ease(JUMP[0]-2,JUMP[0]+3,f)*(1-ease(JUMP[1]-4,JUMP[1]+1,f))
        for p in a.pose.bones:
            r=A0[p.name][0].slerp(A1[p.name][0],k).slerp(jp[p.name][0],j*.85);lo=A0[p.name][1].lerp(A1[p.name][1],k)
            if p.name=='DEF-head' :r=r@Euler((-.16,0,.35*math.exp(-((t-.9)/.45)**2)*0)).to_quaternion()
            p.rotation_quaternion=r;p.location=lo;p.keyframe_insert('rotation_quaternion',frame=f)
            if 'hips' in p.name:p.keyframe_insert('location',frame=f)
        u=(f-JUMP[0])/(JUMP[1]-JUMP[0]);z=3.3*u*(1-u) if 0<u<1 else 0;x,y=path(t);dx=(path(t+.04)[0]-path(t-.04)[0])/.08;a.location=(x,y,z);a.rotation_mode='XYZ';a.rotation_euler=(a.rotation_euler[0] if False else ROT[0],ROT[1]-dx*.05,ROT[2]+math.atan2(dx,V0)*.8)
        a.keyframe_insert('location',frame=f);a.keyframe_insert('rotation_euler',frame=f)
        # 괴물
        w=t*9.5;side=ease(2.3,3.4,t);X=x*(.5)+.1*(1-side)+side*(1.6);d=2.5-.45*ease(.6,1.8,t)-side*1.0+.25*math.sin(t*2);g.location=(X,y+d,abs(math.sin(w))*.16);g.scale=(1.06,)*3;g.rotation_euler=(.14,math.sin(w)*.07,-.2*side)
        for s,ph in(('L',0),('R',math.pi)):
            up,lo,th,sh=MJ[s];qx=1 if s=='L' else -1;reach=(1 if s=='R' else .35)*side+.75*(1-side);sw=math.sin(w*1.0+ph);up.rotation_euler=(-1.35*reach-.55*sw*(1-.4*reach)-.25,-qx*(.55-.35*reach),0);lo.rotation_euler=(-.55-.3*sw,0,0);th.rotation_euler=(-.15-sw*.95,0,0);sh.rotation_euler=(max(0,.35+math.cos(w+ph)*.9),0,0)
            for o in(up,lo,th,sh):o.keyframe_insert('rotation_euler',frame=f)
        g.keyframe_insert('location',frame=f);g.keyframe_insert('rotation_euler',frame=f)
    # 길 위: 동전, 청구서 상자
    gold=mat('gold','#ffc02e',.22,metal=.9)
    def spin(o,y,tm=None):
        for f in(1,N):o.rotation_euler=(0,0,f*.16+y);o.keyframe_insert('rotation_euler',frame=f)
        for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for k in fc.keyframe_points:k.interpolation='LINEAR'
        if tm:
            fr=int(tm*FPS)+1;s=1
            for f,v in((1,1),(fr-2,1),(fr,1.3),(fr+1,.001)):o.scale=(v,)*3;o.keyframe_insert('scale',frame=f)
    for k in range(30):
        t=2.1+k*.2
        if t>9:break
        x,y=path(t);u=(t*FPS+1-JUMP[0])/(JUMP[1]-JUMP[0]);z=.72+(2.9*u*(1-u) if 0<u<1 else 0);e=bpy.data.objects.new('coin',None);col().objects.link(e);e.location=(x,y,z);cyl(.2,.055,gold,(0,0,0),(math.pi/2,0,0),seg=28,par=e);o=cyl(.15,.07,mat('gold2','#ffe08a',.25,metal=.8),(0,0,0),(math.pi/2,0,0),seg=28,par=e);spin(e,k*.5,t if t<7.9 else None)
    x,y=path((JUMP[0]+9)/FPS);bx=mat('bill','#3b3550',.6);rd=mat('red','#f0442e',.4,coat=.3);wh=mat('white','#f7f5ef',.45,coat=.2)
    for X,Y,Z,r in((x-.45,y,.27,.1),(x+.45,y+.05,.27,-.15),(x+.0,y,.79,.05)):cube(.82,.55,.5,bx,(X,Y,Z),(0,0,r),bev=.05);cube(.66,.02,.34,wh,(X,Y+.285,Z),(0,0,r),bev=.005);text('청구서',.24,rd,(X,Y+.3,Z),(math.pi/2,0,math.pi+r),ext=.006)
    for i,X,Y in((0,-1.9,-33),(1,1.9,-39),(2,-1.5,-49)):
        cyl(.24,.7,mat('cone','#ff7a2c',.5),(X,Y,.4),r2=.04);cyl(.17,.13,wh,(X,Y,.42),r2=.13);cube(.55,.55,.06,mat('tire','#26232b',.8),(X,Y,.04))
    # 꽃잎과 날리는 청구서
    me=bpy.data.meshes.new('pet');me.from_pydata([(0,-1,0),(.7,-.2,.25),(.4,.8,.1),(-.4,.8,.1),(-.7,-.2,.25)],[],[(0,1,2,3,4)]);R=random.Random(9)
    for i in range(110 if HI else 45):
        o=obj(me.copy() if False else me,mat('petal#ffa9c6','#ffa9c6',.7));t0=R.uniform(-1,8);x,y=path(t0);p=(R.uniform(-3.2,3.6),y+R.uniform(-4,4),R.uniform(.4,3.6));r=[R.uniform(0,6) for _ in range(3)];o.scale=(.045,)*3
        for f in(1,N):T=(f-1)/FPS-t0;o.location=(p[0]-T*.5,p[1]+T*.3,p[2]-T*.35);o.rotation_euler=[q+T*2.2 for q in r];o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_euler',frame=f)
        for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for k in fc.keyframe_points:k.interpolation='LINEAR'
    for i in range(12):
        e=cube(.2,.28,.006,wh,(0,0,0),bev=.001);cube(.12,.02,.008,rd,(0,-.06,0),par=e,bev=.001);ph=i/12;e.name='paper'
        for f in range(1,N+1,2):
            t=(f-1)/FPS;u=(t*.9+ph)%1;x,y=path(t);m=g;X=x*.5+.1+ease(2.3,3.4,t)*1.65;e.location=(X+math.sin(i*2.4)*(.6+u*1.3),y+1.9+u*3.2,1.3+math.sin(i*1.7)*.7+u*1.1);e.rotation_euler=(u*7+i,u*5,i);e.scale=(min(1,u*6)*(1 if u<.9 else .001)+.001,)*3
            for dp in('location','rotation_euler','scale'):e.keyframe_insert(dp,frame=f)
    # 카메라: 앞에서 얼굴과 괴물을 보고, 휙 돌아 등 뒤로
    cd=bpy.data.cameras.new('cam');cam=bpy.data.objects.new('cam',cd);cd.dof.use_dof=HI;cd.dof.focus_object=a;cd.dof.aperture_fstop=2.2;col().objects.link(cam);S().camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=24;cam.rotation_mode='QUATERNION';pq=None
    for f in range(1,N+1):
        t=(f-1)/FPS;k=ease(2.05,3.15,t);ang=math.pi*(1-k);x,y=path(t-.05);R_=2.9+.9*math.sin(math.pi*k)+.75*k;R_-=.5*ease(0,2,t)*(1-k);h=.85+.75*k+.5*math.sin(math.pi*k);h+=.15*ease(6,8,t);jz=a_z(f);cx=x*(1-.28*k)+math.sin(ang)*-R_+(.28*(1-k));cy=y+math.cos(ang)*R_;tg=Vector((x*(1-.2*k)+.34*(1-k)+.12*k,y+1.0*(1-k)-2.6*k,1.02+.12*(1-k)+jz*.35+.24*k));c=Vector((cx,cy,h+jz*.3+.012*math.sin(t*19)));qn=(tg-c).to_track_quat('-Z','Y')@Euler((0,0,.05*math.sin(math.pi*k)+.02*math.sin(t*1.7))).to_quaternion()
        if pq and pq.dot(qn)<0:qn.negate()
        pq=qn.copy();cam.location=c;cam.rotation_quaternion=qn;cd.lens=20.5-1.5*math.sin(math.pi*k)
        for o,dp in((cam,'location'),(cam,'rotation_quaternion'),(cd,'lens')):o.keyframe_insert(dp,frame=f)
    return a,sun
ROT=(0,0,0)
def a_z(f):u=(f-JUMP[0])/(JUMP[1]-JUMP[0]);return 3.3*u*(1-u) if 0<u<1 else 0
if __name__=='__main__':
    hi=sys.argv[1]=='hi';build(hi);bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/{sys.argv[1]}.blend');print('objs',len(bpy.data.objects),'tris',sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
