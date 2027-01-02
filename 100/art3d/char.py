# 주인공 만들기: 부드러운 덩어리(SDF)로 몸과 옷을 빚고 뼈대에 붙인다.
# 뼈대와 동작: Quaternius Universal Animation Library (CC0)
import bpy,math,numpy as np
from mathutils import Vector,Matrix
UAL=__import__('os').environ.get('UAL') or '/home/user/j-ponzo/gltf-universal-animation-library/glTF/AnimationLibrary_Godot_Standard.gltf'
A=np.array
def ell(c,r,rot=None):
    c=A(c);r=A(r)
    def f(p):
        q=p-c
        if rot is not None:q=q@rot
        k=np.linalg.norm(q/r,axis=-1);k2=np.linalg.norm(q/(r*r),axis=-1);return k*(k-1)/np.maximum(k2,1e-6)
    return f
def capf(a,b,ra,rb=None):
    a=A(a,dtype=float);b=A(b,dtype=float);rb=ra if rb is None else rb
    def f(p):
        t=np.clip(((p-a)@(b-a))/max(1e-9,(b-a)@(b-a)),0,1);return np.linalg.norm(p-a-t[...,None]*(b-a),axis=-1)-(ra+(rb-ra)*t)
    return f
def rbox(c,h,r):
    c=A(c);h=A(h)
    return lambda p:(lambda q:np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r)(np.abs(p-c)-h+r)
def tor(c,R,r,sy=1,ax=2):
    c=A(c)
    def f(p):
        q=p-c;i=[k for k in range(3) if k!=ax];u=q[...,i[0]];v=q[...,i[1]]/sy;return np.hypot(np.hypot(u,v)-R,q[...,ax])-r
    return f
def U(k,*fs):
    def f(p):
        d=fs[0](p)
        for g in fs[1:]:
            e=g(p);h=np.clip(.5+.5*(e-d)/k,0,1);d=e*(1-h)+d*h-k*h*(1-h)
        return d
    return f
def sub(a,b,k=.01):
    def f(p):
        d=a(p);e=-b(p);h=np.clip(.5-.5*(e-d)/-k,0,1) if False else np.clip(.5+.5*(e-d)/k,0,1);return d*(1-h)+e*h+k*h*(1-h)
    return f
def mesh(name,f,lo,hi,h,mat):
    from skimage.measure import marching_cubes
    ax=[np.arange(a,b+h,h) for a,b in zip(lo,hi)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1);v,t,_,_=marching_cubes(f(P).astype(np.float32),0,spacing=(h,)*3);return raw(name,v+A(lo),t[:,::-1] if False else t,mat)
def raw(name,v,t,mat,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata([list(map(float,x)) for x in v],[],[list(map(int,x)) for x in t]);m.update();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o);m.materials.append(mat)
    if smooth:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    import bmesh;b=bmesh.new();b.from_mesh(m);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(m);b.free();return o
def mat(name,c,rough=.6,sss=0,coat=0,metal=0,emit=0,bump=0,bs=60,alpha=1,sheen=0):
    if name in bpy.data.materials:return bpy.data.materials[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree;p=N.nodes['Principled BSDF'];h=c.lstrip('#');col=[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4)]
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.12;p.inputs['Sheen Weight'].default_value=sheen;p.inputs['Alpha'].default_value=alpha
    if sss:p.inputs['Subsurface Weight'].default_value=sss;p.inputs['Subsurface Radius'].default_value=(1,.35,.2);p.inputs['Subsurface Scale'].default_value=.03
    if emit:p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=emit
    if bump:
        n=N.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bs;n.inputs['Detail'].default_value=4;b=N.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01;N.links.new(n.outputs[0],b.inputs['Height']);N.links.new(b.outputs[0],p.inputs['Normal']);x=N.nodes.new('ShaderNodeTexCoord');N.links.new(x.outputs['Object'],n.inputs['Vector'])
    m.diffuse_color=(*col,1);m['hex']=c;return m
LEG=.70   # 아이 다리는 키의 3분의 1
def rig(k=None):
    hp=.65*(.86/.65 if k else LEG)
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=UAL);new=[o for o in bpy.data.objects if o not in before];a=[o for o in new if o.type=='ARMATURE'][0]
    for o in new:
        if o.type=='MESH':bpy.data.objects.remove(o)
    def fac(n):
        if k:return(k,1,k) if 'thigh' in n or 'shin' in n else(k,k,k) if 'foot' not in n and 'toe' not in n else(1,.9,k)
        if 'thigh' in n:return(1.06,1,.66*LEG)
        if 'shin' in n:return(1,1,.625*LEG)
        if 'foot' in n or 'toe' in n:return(1,.8,.605*(LEG if 'foot' in n else 1) if 'foot' in n else .9)
        if 'forearm' in n or 'upper' in n or 'shoulder' in n:return(.72,.72,.72)
        if 'hand' in n or 'index' in n or 'middle' in n or 'ring' in n or 'pinky' in n or 'thumb' in n:return(.68,.9,.9)
        return(.72,.72,.72)
    bpy.context.view_layer.objects.active=a;bpy.ops.object.mode_set(mode='EDIT');E=a.data.edit_bones;old={b.name:(b.head.copy(),b.tail.copy(),b.parent.name if b.parent else None) for b in E};nw={}
    def H(n):
        if n in nw:return nw[n]
        h,t,p=old[n]
        if p is None:nw[n]=h.copy();return nw[n]
        if n=='DEF-hips':nw[n]=Vector((0,.03,.06+.54*LEG if not k else .917*k));return nw[n]
        f=fac(n);d=h-old[p][0];nw[n]=H(p)+Vector(d[i]*f[i] for i in range(3));return nw[n]
    for b in E:b.use_connect=False
    for n in old:H(n)
    for b in E:
        h,t,p=old[b.name];b.head=nw[b.name];b.tail=nw[b.name]+(t-h)*.7
    bpy.ops.object.mode_set(mode='OBJECT')
    for ac in bpy.data.actions:
        for L in ac.layers:
            for st in L.strips:
                for cb in st.channelbags:
                    for fc in list(cb.fcurves):
                        if fc.data_path.endswith('location'):
                            if 'hips' in fc.data_path:
                                for q in fc.keyframe_points:q.co.y*=hp;q.handle_left.y*=hp;q.handle_right.y*=hp
                            else:cb.fcurves.remove(fc)
    return a,{n:A(v) for n,v in nw.items()}
SEG={}
def bind(o,a,J,bones,pw=7):
    v=A([x.co[:] for x in o.data.vertices]);D=[]
    for n in bones:
        s=J[n];e=SEG[n](J);t=np.clip(((v-s)@(e-s))/max(1e-9,(e-s)@(e-s)),0,1);D.append(np.linalg.norm(v-s-t[:,None]*(e-s),axis=1)+.004)
    W=1/A(D).T**pw;W/=W.sum(1,keepdims=True);W[W<.02]=0;W/=W.sum(1,keepdims=True)
    for i,n in enumerate(bones):
        g=o.vertex_groups.new(name=n)
        for j in np.nonzero(W[:,i])[0]:g.add([int(j)],float(W[j,i]),'REPLACE')
    o.parent=a;m=o.modifiers.new('a','ARMATURE');m.object=a;return o
def rigid(o,a,J,b):SEG.setdefault(b,lambda J:J[b]+.01);return bind(o,a,J,[b])
def clump(pts,wid,thk,nrm,n=7):
    # 머리카락 한 가닥: 휘어진 납작한 원뿔
    P=[Vector(p) for p in pts];V=[];F=[];K=14
    def bez(t):
        q=P[:]
        while len(q)>1:q=[q[i].lerp(q[i+1],t) for i in range(len(q)-1)]
        return q[0]
    for i in range(K+1):
        t=i/K;c=bez(t);d=(bez(min(1,t+.02))-bez(max(0,t-.02))).normalized();u=d.cross(nrm).normalized();w=u.cross(d);r=(math.sin(math.pi*min(1,t*.62+.28))**.8)*(1-t**3.2)+.004
        for k in range(n):
            a=2*math.pi*k/n;V.append(c+u*math.cos(a)*wid*r+w*math.sin(a)*thk*r)
    for i in range(K):
        for k in range(n):F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    V.append(P[0]);z=len(V)-1;F+=[(k,z,(k+1)%n) for k in range(n)];V.append(bez(1));z=len(V)-1;F+=[(K*n+k,K*n+(k+1)%n,z) for k in range(n)]
    return V,F
def hero(h=.0065):
    a,J=rig();j=lambda n:J['DEF-'+n];e=lambda n:(lambda J:J['DEF-'+n])
    SEG.update({'DEF-hips':e('spine.001'),'DEF-spine.001':e('spine.002'),'DEF-spine.002':e('spine.003'),'DEF-spine.003':e('neck'),'DEF-neck':e('head'),'DEF-head':lambda J:J['DEF-head']+A([0,0,.3])})
    for s in'LR':
        q=1 if s=='L' else -1;SEG.update({f'DEF-shoulder.{s}':e(f'upper_arm.{s}'),f'DEF-upper_arm.{s}':e(f'forearm.{s}'),f'DEF-forearm.{s}':e(f'hand.{s}'),f'DEF-hand.{s}':(lambda q,s:lambda J:J[f'DEF-hand.{s}']+A([q*.08,0,0]))(q,s),f'DEF-thigh.{s}':e(f'shin.{s}'),f'DEF-shin.{s}':e(f'foot.{s}'),f'DEF-foot.{s}':e(f'toe.{s}'),f'DEF-toe.{s}':(lambda s:lambda J:J[f'DEF-toe.{s}']+A([0,-.08,0]))(s)})
    sk=mat('skin','#ffcaa3',.42,sss=.35,coat=.08);hood=mat('hood','#ffc53a',.85,bump=.25,bs=26,sheen=.3);rib=mat('rib','#f08a12',.9,bump=.2,bs=90);pant=mat('pant','#3a72cf',.85,bump=.3,bs=30,sheen=.2);wh=mat('white','#f7f5ef',.45,coat=.2);red=mat('red','#f0442e',.4,coat=.3);hairm=mat('hair','#3a2118',.38,coat=.25);pigm=mat('pig','#ff8fb0',.28,coat=.7,sss=.1);ink=mat('ink','#241418',.15,coat=1);gold=mat('gold','#ffc02e',.22,metal=.9);mint=mat('mint','#3fe6c0',.1,coat=1,emit=.25,alpha=.2)
    out=[];hz=j('thigh.L')[2];nk=j('neck');hd=j('head');c=hd+A([0,-.012,.185])
    # 바지
    fs=[];legs=[]
    for s,q in(('L',1),('R',-1)):
        T,S,F=j('thigh.'+s),j('shin.'+s),j('foot.'+s);legs.append(U(.025,*[capf(T+A([q*.006,0,0]),S,.088,.071),capf(S,F+A([0,0,.035]),.071,.066),tor(F+A([0,-.002,.03]),.046,.017)]))
    o=mesh('pants',U(.022,lambda p:np.minimum(legs[0](p),legs[1](p)),ell((0,.012,hz+.05),(.158,.12,.09))),(-.3,-.2,.05),(.3,.2,hz+.16),h,pant);out.append(bind(o,a,J,['DEF-hips']+[f'DEF-{b}.{s}' for b in('thigh','shin') for s in'LR']))
    for s in'LR':
        F=j('foot.'+s);out.append(bind(mesh('sock',tor(F+A([0,0,.004]),.043,.012),F-.09,F+.09,.005,wh),a,J,[f'DEF-shin.{s}']))
    # 후드티
    lo=hz+.02;lo-=.03;fs=[capf((0,.01,lo+.13),(0,.012,nk[2]-.1),.165,.125),ell((0,-.0,lo+.13),(.172,.148,.13)),ell((0,.01,nk[2]-.09),(.15,.115,.09))]
    for s,q in(('L',1),('R',-1)):
        B,Fo,Hn=j('upper_arm.'+s),j('forearm.'+s),j('hand.'+s);fs+=[capf(B-A([q*.05,0,.012]),Fo,.078,.072),capf(Fo,Hn-A([q*.045,0,0]),.072,.068)]
    body=U(.045,*fs);out.append(bind(mesh('hoodie',body,(-.56,-.22,lo-.05),(.56,.22,nk[2]+.06),h,hood),a,J,['DEF-hips','DEF-spine.001','DEF-spine.002','DEF-spine.003']+[f'DEF-{b}.{s}' for b in('shoulder','upper_arm','forearm') for s in'LR'],6))
    out.append(bind(mesh('hem',tor((0,.008,lo+.01),.156,.024,.84),(-.22,-.2,lo-.04),(.22,.2,lo+.06),.005,rib),a,J,['DEF-hips','DEF-spine.001']))
    for s,q in(('L',1),('R',-1)):
        Hn=j('hand.'+s);out.append(rigid(mesh('cuff',tor(Hn-A([q*.03,0,0]),.04,.019,1,0),Hn-.09,Hn+.09,.005,rib),a,J,f'DEF-forearm.{s}'))
        p=Hn+A([q*.045,0,-.004]);fs=[ell(p,(.047,.042,.026))]
        for i in range(4):
            y=-.03+i*.02;b=p+A([q*.036,y,.0]);m=b+A([q*.032,0,-.012]);fs+=[capf(b,m,.0135,.013),capf(m,m+A([q*-.002,0,-.03]),.013,.0115)]
        fs.append(capf(p+A([-q*.01,-.03,-.004]),p+A([q*.03,-.056,-.02]),.015,.012));out.append(rigid(mesh('hand',U(.009,*fs),p-.11,p+.11,.0042,sk),a,J,f'DEF-hand.{s}'))
    # 모자(후드)와 끈
    hc=nk+A([0,.045,.012]);out.append(rigid(mesh('hoodback',U(.03,tor(hc+A([0,-.03,.012]),.096,.032,.95),ell(hc+A([0,.06,-.02]),(.105,.05,.07))),hc-.2,hc+.2,.006,hood),a,J,'DEF-spine.003'))
    for q in(-1,1):out.append(rigid(mesh('string',U(.005,capf((q*.045,-.108,nk[2]-.01),(q*.05,-.142,nk[2]-.11),.0065),ell((q*.05,-.143,nk[2]-.12),(.01,.01,.014))),(q*.05-.03,-.19,nk[2]-.16),(q*.05+.03,-.06,nk[2]+.03),.004,wh),a,J,'DEF-spine.003'))
    # 신발
    for s,q in(('L',1),('R',-1)):
        F=j('foot.'+s);g=A([F[0],0,0]);up=sub(U(.03,ell(g+A([0,F[1]-.005,.07]),(.055,.065,.055)),ell(g+A([0,F[1]-.12,.055]),(.061,.085,.046))),ell(g+A([0,F[1]+.0,.145]),(.045,.05,.045)),.01);b=[f'DEF-foot.{s}',f'DEF-toe.{s}'];mn=g+A([-.12,F[1]-.27,-.02]);mx=g+A([.12,F[1]+.12,.16])
        out.append(bind(mesh('shoe',up,mn,mx,.005,wh),a,J,b,4));so=rbox(g+A([0,F[1]-.072,.021]),(.066,.145,.022),.021);out.append(bind(mesh('sole',lambda p,so=so,g=g,F=F:np.maximum(so(p),ell(g+A([0,F[1]-.072,.02]),(.073,.155,.2))(p)),mn,mx,.005,red),a,J,b,4))
        for k in range(3):out.append(bind(mesh('lace',capf(g+A([-.026,F[1]-.06-k*.026,.108-k*.006]),g+A([.026,F[1]-.06-k*.026,.108-k*.006]),.0055),g+A([-.05,F[1]-.16,.06]),g+A([.05,F[1],.14]),.004,red),a,J,[f'DEF-foot.{s}']))
        out.append(bind(mesh('strip',lambda p,up=up,g=g,F=F:np.maximum(np.abs(up(p)-.001)-.0035,np.abs(p[...,1]-(F[1]-.035)-.25*(p[...,2]-.06))-.012),mn,mx,.004,mat('teal','#19b5a5',.5)),a,J,b,4))
    # 머리
    face=U(.045,ell(c+A([0,.012,.03]),(.172,.176,.168)),ell(c+A([0,-.045,-.055]),(.138,.118,.112)),ell(c+A([.07,-.09,-.05]),(.06,.055,.055)),ell(c+A([-.07,-.09,-.05]),(.06,.055,.055)))
    fs=[face,ell(c+A([0,-.178,-.028]),(.017,.018,.015))]
    hf=U(.014,*fs,*[ell(c+A([q*.17,.015,-.02]),(.022,.035,.045)) for q in(-1,1)],capf(nk-A([0,0,.03]),hd+A([0,0,.06]),.05));out.append(bind(mesh('head',hf,c-.27,c+.24,.0055,sk),a,J,['DEF-head','DEF-neck'],8))
    ey=c+A([0,0,-.005])
    def on(x,z,off=0):
        ys=np.linspace(-.26,0,1600);P=np.stack([np.full_like(ys,c[0]+x),c[1]+ys,np.full_like(ys,c[2]+z)],-1);d=face(P);return P[np.argmax(d<0)]+A([0,off,0])
    def disc(n,x,z,rx,rz,th,m,off,tilt=0):
        p=on(x,z,off);yaw=math.atan2(x,.19)*.95;R=(Matrix.Rotation(yaw,3,'Z')@Matrix.Rotation(tilt,3,'Y'));rot=A(R);o=mesh(n,ell(p,(rx,th,rz),rot),p-.07,p+.07,.0028,m);return rigid(o,a,J,'DEF-head')
    iris=mat('iris','#6b3a1e',.1,coat=1);hl=mat('hl','#ffffff',.2,emit=1.2);brow=mat('brow','#3a2118',.6)
    for q in(-1,1):
        out+=[disc('eyew',q*.072,-.004,.036,.044,.011,mat('eyew','#ffffff',.12,coat=1),.002),disc('iris',q*.069,-.006,.0265,.034,.011,iris,-.0035),disc('pupil',q*.068,-.005,.0165,.023,.011,ink,-.0052),disc('hl',q*.068+.011,.011,.0085,.0095,.008,hl,-.0095),disc('hl2',q*.068-.01,-.019,.0045,.005,.008,hl,-.0085),disc('lid',q*.073,.039,.04,.0065,.012,ink,-.001,q*-.12),disc('brow',q*.075,.083,.036,.0085,.01,brow,-.002,q*-.14),disc('blush',q*.105,-.057,.026,.017,.004,mat('blush','#ff7f6e',.6,alpha=.35),.001)]
    mz=-.085;out+=[disc('mouth',0,mz,.036,.022,.01,mat('mouth','#7d1f22',.3),.004),disc('tongue',0,mz-.01,.022,.01,.008,mat('tongue','#ff7f7a',.3),-.001),disc('teeth',0,mz+.0125,.027,.0065,.008,wh,-.002)]
    # AI글라스
    gl=[]
    for q in(-1,1):
        p=on(q*.073,-.002,-.022);out.append(disc('lens',q*.073,-.002,.05,.05,.003,mint,-.021))
        R=A(Matrix.Rotation(math.atan2(q*.073,.19)*.95,3,'Z'));gl.append((lambda p,R:lambda P:(lambda u:np.hypot(np.hypot(u[...,0],u[...,2])-.051,u[...,1])-.0055)((P-p)@R))(p,R));gl.append(capf(on(q*.12,.004,-.01),c+A([q*.182,-.02,.0]),.005))
    gl.append(capf(on(.022,.006,-.02),on(-.022,.006,-.02),.005));out.append(rigid(mesh('frame',U(.003,*gl),c-A([.22,.28,.09]),c+A([.22,.02,.09]),.0035,ink),a,J,'DEF-head'))
    # 머리카락
    rng=np.random.default_rng(4);V=[];F=[];hc=c+A([0,.014,.03]);R=A([.176,.182,.175])
    def add(v,f):
        k=len(V);V.extend([x[:] for x in v]);F.extend([tuple(i+k for i in t) for t in f])
    def sph(th,ph,r=1.):return hc+R*r*A([math.sin(th)*math.sin(ph),math.sin(th)*math.cos(ph),math.cos(th)])   # ph 0=뒤
    crown=(.35,.5)
    for ring,(t0,t1,n,wd,lift) in enumerate([(1.15,2.08,17,.04,.09),(.75,1.72,17,.044,.11),(.4,1.3,14,.046,.12),(.08,.95,10,.046,.12)]):
        for i in range(n):
            ph=2*math.pi*(i+.5*(ring%2))/n+rng.normal(0,.08);fr=abs(math.atan2(math.sin(ph-math.pi),math.cos(ph-math.pi)));front=fr<1.05;side=1.05<=fr<1.55
            e1=t1*(.60 if front and ring==0 else .7 if front else .8 if side else 1)+rng.normal(0,.05);s0=t0*(.5 if front else 1);sw=rng.normal(.12,.16)
            p0=sph(s0,ph,1.0);p1=sph(s0+(e1-s0)*.4,ph+sw*.3,1.06+lift);p2=sph(s0+(e1-s0)*.8,ph+sw*.7,1.06+lift*.9);p3=sph(e1,ph+sw,1.10+rng.uniform(0,.1)+(.06 if ring>1 else 0));add(*clump([p0,p1,p2,p3],wd*rng.uniform(.85,1.15),.02,Vector(p1-hc).normalized()))
    for ph,l in((.3,.13),(-.5,.11),(1.4,.1)):
        p0=sph(.15,ph);add(*clump([p0,p0+A([math.sin(ph)*.02,math.cos(ph)*.02,.05]),p0+A([math.sin(ph)*.06,math.cos(ph)*.06,.07]),p0+A([math.sin(ph)*l,math.cos(ph)*l,.045])],.022,.012,Vector((0,0,1))))
    o=raw('hair',V,F,hairm);sm=o.modifiers.new('s','SUBSURF');sm.levels=sm.render_levels=1;out.append(rigid(o,a,J,'DEF-head'))
    cap_=lambda p:np.maximum(np.maximum(ell(hc+A([0,.004,0]),R*1.045)(p),-(p[...,2]-c[2]+.075+ .9*np.maximum(0,-(p[...,1]-c[1]-.02)))),-ell(c+A([0,-.17,-.02]),(.15,.12,.13))(p));out.append(rigid(mesh('scalp',cap_,c-.24,c+.26,.007,hairm),a,J,'DEF-head'))
    # 돼지저금통 가방
    bc=A([0,.215,nk[2]-.19]);pf=U(.02,ell(bc,(.15,.105,.14)),*[ell(bc+A([q*.085,-.0,.13]),(.035,.02,.045)) for q in(-1,1)],*[ell(bc+A([q*.08,.02,-.125]),(.035,.04,.035)) for q in(-1,1)]);S='DEF-spine.003';out.append(rigid(mesh('pig',pf,bc-.24,bc+.24,.0055,pigm),a,J,S))
    out.append(rigid(mesh('snout',ell(bc+A([0,.105,.0]),(.05,.03,.038)),bc-.1,bc+A([.1,.18,.1]),.004,mat('snout','#ff6f98',.28,coat=.7)),a,J,S))
    for q in(-1,1):
        out.append(rigid(mesh('nos',ell(bc+A([q*.018,.132,.0]),(.008,.006,.013)),bc-.02+A([q*.018,.13,0]),bc+.02+A([q*.018,.13,0]),.0025,ink),a,J,S));out.append(rigid(mesh('pe',ell(bc+A([q*.062,.088,.05]),(.014,.012,.018)),bc-.03+A([q*.062,.088,.05]),bc+.03+A([q*.062,.088,.05]),.003,ink),a,J,S))
        sh=j('upper_arm.L')*A([q,1,1]);out.append(bind(mesh('strap',U(.02,capf((q*.085,.12,nk[2]-.05),(q*.095,.0,nk[2]+.022),.02),capf((q*.095,0,nk[2]+.022),(q*.1,-.118,nk[2]-.07),.02),capf((q*.1,-.118,nk[2]-.07),(q*.13,-.1,nk[2]-.2),.018),capf((q*.13,-.1,nk[2]-.2),(q*.12,.13,nk[2]-.25),.014)),(q*.11-.09,-.2,nk[2]-.3),(q*.11+.09,.2,nk[2]+.08),.006,red),a,J,['DEF-spine.002',S],3))
    out.append(rigid(mesh('slot',rbox(bc+A([0,.045,.128]),(.04,.012,.008),.006),bc+A([-.06,.0,.1]),bc+A([.06,.09,.16]),.003,ink),a,J,S));o=mesh('coin',lambda p:np.maximum(np.hypot(p[...,0]-bc[0],p[...,2]-bc[2]-.15)-.036,np.abs(p[...,1]-bc[1]-.045)-.006),bc+A([-.06,0,.1]),bc+A([.06,.09,.21]),.003,gold);out.append(rigid(o,a,J,S))
    return a,J,out
def act(a,n):
    a.animation_data_create();x=bpy.data.actions.get(n);a.animation_data.action=x
    try:a.animation_data.action_slot=x.slots[0]
    except Exception:pass
    return x
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True);a,J,out=hero();print('tri',sum(len(o.data.polygons) for o in out));bpy.ops.wm.save_as_mainfile(filepath='/tmp/hero.blend')
