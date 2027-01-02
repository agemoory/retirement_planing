# 괴물 여섯, 길 위의 물건, 문, 탈것, 나뭇잎, 먼 마을. 재질 색에 그늘(AO)을 곱해 꼭짓점 색 하나로 굽는다.
# 쓰기: python kit.py <나갈 폴더>
import bpy,sys,os,math,random,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import town;from town import *
import people;from people import sel,dec,vmat,tint
from people import ao as ao_
D2=math.pi/2;WH='#fffdf6';INK='#241418'
m=lambda c,e=0:mat(('e' if e else 'k')+c,c,.5,emit=e)
def em(n,par=None,loc=(0,0,0)):o=bpy.data.objects.new(n,None);col().objects.link(o);o.parent=par;o.location=loc;return o
def kids(o):
    r=[]
    for c in o.children:r+=[c] if c.type=='MESH' else [];r+=kids(c)
    return r
def done(name,root,budget=4000,spp=40,dist=.5,thr=1500,mn=250):
    # root 아래 그물들을 하나로 합친다
    bpy.context.view_layer.update();L=[o for o in root.children_recursive if o.type=='MESH'];T=[]
    for o in L:
        mt=[sl.material for sl in o.material_slots];o.data=o.data.copy();mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
        for i,x in enumerate(mt):o.material_slots[i].link='DATA';o.data.materials[i]=x
        k=sum(len(p.vertices)-2 for p in o.data.polygons);T.append(k)
    tot=sum(T);big=[(o,k) for o,k in zip(L,T) if k>thr and not o.data.name.startswith(('t.','cube','Text')) and not (o.name[0]=='t' and not o.name[1:2].isalpha())];rest=tot-sum(k for _,k in big);av=max(budget*.5,budget-rest);sb=sum(k for _,k in big) or 1
    for o,k in big:dec(o,max(mn,int(av*k/sb)))
    sel(L)
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=name;mw=root.matrix_world.copy();o.data.transform(mw.inverted()@o.matrix_world);o.matrix_world=Matrix.Identity(4)
    hid=[x for x in bpy.data.objects if x.type=='MESH' and x!=o]
    for x in hid:x.hide_render=True
    for p in o.data.polygons:pass
    ao_([o],spp,dist);tint(o);o.data.materials.clear();o.data.materials.append(vmat());o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons))
    for x in hid:x.hide_render=False
    OUT.append(o);print(name,tot,sum(len(p.vertices)-2 for p in o.data.polygons),flush=True);return o
OUT=[]
def s_(f,lo,hi,h,c,par,e=0):o=mesh('sdf',f,A(lo,dtype=float),A(hi,dtype=float),h,m(c,e));o.parent=par;return o
def eyes(b,y,z,x=.27,k=1,mad=1,gl='#ffcf1f',dk='#3a1020'):
    for q in(-1,1):
        sph(.235*k,m('#ffffff'),(q*x,y,z),(1,.5,1.05),par=b);sph(.105*k,m(gl,.6),(q*x*.9,y-.1*k,z-.03*k),(1,.4,1),par=b);sph(.055*k,m(INK),(q*x*.88,y-.137*k,z-.035*k),(.7,.4,1.2),par=b);sph(.028*k,m('#ffffff'),(q*x*.88+.03*k,y-.155*k,z+.015*k),par=b)
        if mad:s_(capf((q*(x-.18*k),y-.08*k,z+.11*k),(q*(x+.25*k),y-.05*k,z+.35*k),.055*k,.07*k),(min(0,q*(x+.4*k)),y-.25*k,z-.05),(max(0,q*(x+.4*k)),y+.1,z+.5*k),.02*k,dk,b)
def maw(b,y,z,w=.56,h=.3):
    s_(lambda p:np.maximum(ell(A([0,y+.03,z]),(w,.17,h))(p),-ell(A([0,y-.06,z]),(w-.06,.2,h-.05))(p)),(-.75,y-.35,z-.45),(.75,y+.25,z+.45),.025,'#4a0820',b);s_(U(.03,ell(A([-.06,y,z-.16]),(.2,.16,.09)),ell(A([.07,y-.07,z-.2]),(.17,.14,.07))),(-.4,y-.3,z-.4),(.4,y+.2,z+.1),.02,'#ff7f7a',b)
    for i in range(7):
        x=(-.42+i*.14)*w/.56;t=h*math.sqrt(max(.05,1-(x/w)**2));cyl(.065,.17,m('#ffffff'),(x,y,z+t-.05),(math.pi,0,0),r2=.008,seg=8,par=b)
        if 0<i<6:cyl(.05,.13,m('#ffffff'),(x,y,z-t+.05),r2=.008,seg=8,par=b)
MC_={'할부':'#e6246f','대출':'#c43a2a','학자금':'#6a45d8','병원비':'#1fa694','물가':'#f08a1f','저승':'#2a2440'}
def monster_(w,K):
    g=em('mon');b=em('monb',g);c=MC_[w];dk='#'+''.join('%02x'%int(int(c[i:i+2],16)*.55) for i in(1,3,5));sx=.86;sy=0;hz=1.15
    if w=='할부':
        bd=rbox(A([0,0,.95]),(.82,.2,.95),.19);s_(sub(U(.03,bd,*[capf((q*.55,0,1.8),(q*.78,-.02,2.18),.13,.02) for q in(-1,1)]),ell(A([0,-.2,.58]),(.56,.2,.3)),.04),(-.95,-.4,-.1),(.95,.4,2.3),.026,c,b);maw(b,-.2,.58);eyes(b,-.17,1.27,dk=dk)
        cube(.34,.05,.26,m('#ffc02e'),(-.55,-.21,1.72),par=b,bev=.03);cube(1.66,.03,.3,m(INK),(0,.2,.5),par=b,bev=.005);text('할부',.5,m(WH),(0,.215,1.25),(D2,0,math.pi),par=b)
    if w=='대출':
        s_(sub(rbox(A([0,0,.8]),(.86,.42,.8),.14),ell(A([0,-.42,.55]),(.56,.22,.3)),.04),(-1.1,-.7,-.2),(1.1,.7,1.9),.03,'#ffe7c4',b);f=lambda p:np.maximum(np.maximum(.66*np.abs(p[...,0])+.75*(p[...,2]-1.5)-.68,-(p[...,2]-1.42)),np.abs(p[...,1])-.6)-.06;s_(f,(-1.5,-.85,1.2),(1.5,.85,2.7),.035,c,b);maw(b,-.42,.55);eyes(b,-.4,1.18,dk=dk);cube(.3,.3,.6,m('#a85a3a'),(.62,.1,2.25),par=b);cube(.38,.38,.12,m(WH),(.62,.1,2.56),par=b)
        for q in(-1,1):cyl(.1,1.2,m(WH),(q*.74,-.46,.62),par=b);cube(.3,.3,.1,m(WH),(q*.74,-.46,1.24),par=b)
        cyl(.24,.1,m('#ffc02e'),(0,-.68,1.86),(D2,0,0),par=b);text('원',.34,m('#8a4a00'),(0,-.74,1.86),(D2,0,0),par=b);text('대출',.5,m('#8a2a1a'),(0,.44,.95),(D2,0,math.pi),par=b);sx=.92
    if w=='학자금':
        s_(sub(rbox(A([0,0,.85]),(.84,.26,.85),.1),ell(A([0,-.26,.55]),(.56,.2,.3)),.04),(-1,-.6,-.15),(1,.5,1.85),.03,c,b);cube(1.5,.3,1.5,m('#fff6e0'),(.12,.07,.85),par=b);cube(.16,.56,1.72,m(dk),(-.82,0,.85),par=b,bev=.05);maw(b,-.26,.55);eyes(b,-.24,1.2,dk=dk)
        cyl(.5,.3,m('#1f1b2e'),(0,0,1.82),par=b);cube(1.45,1.45,.09,m('#1f1b2e'),(0,0,2.0),(0,0,.785),par=b,bev=.02);sph(.07,m('#ffc02e'),(0,0,2.07),par=b);cyl(.02,.75,m('#ffc02e'),(.36,-.2,2.07),(0,D2,-.5),par=b,seg=8);cyl(.02,.5,m('#ffc02e'),(.7,-.38,1.82),par=b,seg=8);cyl(.1,.26,m('#ffc02e'),(.7,-.38,1.5),r2=.03,par=b,seg=10);text('학자금',.42,m('#ffe08a'),(0,.275,1.0),(D2,0,math.pi),par=b)
    if w=='병원비':
        s_(sub(U(.05,rbox(A([0,0,.85]),(.84,.34,.82),.2)),ell(A([0,-.34,.5]),(.52,.2,.28)),.04),(-1.05,-.65,-.15),(1.05,.6,1.85),.03,'#f4fffc',b);cube(1.72,.72,.24,m(c),(0,0,.14),par=b,bev=.08);maw(b,-.34,.5,.52,.28);eyes(b,-.33,1.1,dk=dk)
        for r in((.62,.2),(.2,.62)):cube(r[0],.16,r[1],m('#f0303a'),(0,0,2.0),par=b,bev=.04);cube(r[0]*.8,.06,r[1]*.8,m('#f0303a'),(0,.36,1.1),par=b,bev=.02)
        s_(tor(A([0,0,1.78]),.34,.05,1,1),(-.5,-.1,1.4),(.5,.1,2.2),.03,dk,b);cube(.6,.05,.3,m('#ffffff'),(-.3,-.36,1.55),(0,.1,0),par=b);text('영수증',.17,m('#c0303a'),(-.3,-.4,1.55),(D2,0,0),par=b)
    if w=='물가':
        s_(sub(U(.06,ell(A([0,0,.95]),(.95,.72,.95))),ell(A([0,-.66,.6]),(.54,.26,.3)),.04),(-1.1,-.9,-.1),(1.1,.9,2.0),.032,c,b);maw(b,-.56,.6,.54);eyes(b,-.56,1.3,dk=dk);cube(.3,.22,.5,m('#27b35a'),(0,0,2.1),par=b,bev=.05);f=lambda p:np.maximum(np.maximum(np.abs(p[...,0])*.8+(p[...,2]-2.95)*.62,-(p[...,2]-2.3)),np.abs(p[...,1])-.1)-.03;s_(f,(-.9,-.25,2.1),(.9,.25,3.1),.03,'#27b35a',b)
        cube(.52,.05,.36,m(WH),(.62,-.55,1.85),(0,.3,0),par=b);text('+30%',.17,m('#e02020'),(.62,-.585,1.85),(D2,-.3,0),par=b);text('물가',.55,m(WH),(0,.72,1.05),(D2+.0,0,math.pi),par=b);sx=.98
    if w=='저승':
        rb=lambda p:(np.hypot(p[...,0]*.95,p[...,1]*1.25)-(.95-.36*np.clip(p[...,2]/1.5,0,1.1)+.05*np.sin(np.arctan2(p[...,1],p[...,0])*9)*np.clip(1-p[...,2],0,1)))*.8;s_(lambda p:np.maximum(np.maximum(rb(p),p[...,2]-1.62),-(p[...,2]+.25-.1*np.sin(np.arctan2(p[...,1],p[...,0])*7))),(-1.15,-1,-.5),(1.15,1,1.8),.035,c,b);s_(ell(A([0,-.05,1.95]),(.47,.42,.5)),(-.6,-.6,1.3),(.6,.5,2.6),.03,'#dfe6f2',b)
        for q in(-1,1):sph(.13,m('#1a1428'),(q*.18,-.42,1.98),(1,.5,1.2),par=b);sph(.06,m('#b48cff',.9),(q*.18,-.49,1.98),(1,.5,1),par=b);s_(capf((q*.08,-.46,2.12),(q*.33,-.38,2.24),.03,.035),(min(0,q*.45),-.6,2),(max(0,q*.45),-.2,2.4),.018,INK,b);cyl(.02,1.1,m('#b48cff'),(q*.4,-.16,1.55),par=b,seg=6)
        s_(capf((-.12,-.46,1.7),(.12,-.46,1.7),.022),(-.2,-.55,1.6),(.2,-.35,1.8),.015,'#6a3a5a',b);cyl(1.0,.05,m('#15111f'),(0,-.02,2.3),par=b,seg=28);cyl(.44,.7,m('#15111f'),(0,-.02,2.62),r2=.34,par=b,seg=24);cyl(.45,.07,m('#6a4ad0'),(0,-.02,2.38),par=b,seg=24);cube(.16,.06,1.0,m('#b48cff'),(0,-.62,1.0),(-.22,0,0),par=b);hz=1.35;sx=.62;sy=-.05
    J={}
    for s,q in(('L',1),('R',-1)):
        up=em('ua',b,(q*sx,sy,hz));lo=em('fa',up,(0,0,-.6));th=em('th',b,(q*.4,0,.08));sh=em('sh',th,(0,0,-.36));sk=c if w not in('저승',) else '#2a2440';hd='#dfe6f2' if w=='저승' else sk;rr=.13 if w!='저승' else .17
        s_(capf((0,0,0),(0,0,-.6),rr,rr*.82),(-.25,-.25,-.75),(.25,.25,.25),.025,sk,up);hp=A([0,0,-.66]);s_(capf((0,0,0),(0,0,-.5),rr*.82,.12),(-.25,-.25,-.7),(.25,.25,.25),.025,sk,lo);s_(tor(A([0,0,-.5]),.12,.045),(-.25,-.25,-.65),(.25,.25,-.35),.02,'#ffffff' if w!='저승' else '#6a4ad0',lo)
        s_(U(.04,ell(hp,(.19,.1,.17)),*[capf(hp+A([-.15+i*.1,-.02,-.1]),hp+A([-.19+i*.127,-.07,-.33]),.055,.045) for i in range(4)],capf(hp+A([-q*.13,-.03,.03]),hp+A([-q*.3,-.08,-.1]),.055,.045)),hp-.45,hp+.35,.022,hd,lo)
        if w!='저승':s_(capf((0,0,0),(0,0,-.36),.15,.13),(-.2,-.2,-.55),(.2,.2,.2),.025,dk,th);s_(U(.05,capf((0,0,0),(0,0,-.2),.13,.1),ell(A([0,-.1,-.26]),(.16,.27,.11))),(-.25,-.45,-.42),(.25,.25,.2),.022,INK,sh)
        J[s]=(up,lo,th,sh)
    # 팔다리는 따로 움직이므로 부모에서 떼어 각자 원점 기준으로 내보낸다
    for s in'LR':
        up,lo,th,sh=J[s];lo.parent=None;lo.location=(9,0,0);done(f'm{K}_fa{s}',lo,1900)
        up.parent=None;up.location=(9,0,0);done(f'm{K}_ua{s}',up,420)
        if w!='저승':sh.parent=None;sh.location=(9,0,0);done(f'm{K}_sh{s}',sh,800);th.parent=None;th.location=(9,0,0);done(f'm{K}_th{s}',th,380)
    done(f'm{K}_b',b,8200,48,.6)
# ---------- 사람 ----------
def folk(name,P,clip,f,hair='hairM',hc='#3a2a22',budget=5200,extra=None,hide=(),arm=None):
    a,J,G,_,_z=people.body('adult',.011);C={'pants':'#3a3f55','top':'#39507a','shirt':'#ffffff','tie':'#c8383a','skin':'#f3c4a2','shoe':'#2a2024','eyew':'#ffffff','iris':'#4a2c1a','pupil':'#1a0f12','hl':'#ffffff','lid':'#3a1f18','brow':hc,'blush':'#ff9d8f','mok':'#8a3030','frame':'#2a2a33',hair:hc};C.update(P)
    act(a,clip);S().frame_set(f)
    if arm:
        a.animation_data.action=None
        for bn,e in arm.items():
            pb=a.pose.bones[bn];M=pb.matrix.copy();pb.matrix=Matrix.Translation(M.translation)@Euler(e).to_matrix().to_4x4()@Matrix.Translation(-M.translation)@M;bpy.context.view_layer.update()
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();g=em('folk')
    for n,L in G.items():
        for o in L:
            if n in C and n not in hide:me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));w=bpy.data.objects.new('fk',me);col().objects.link(w);w.matrix_world=o.matrix_world.copy();me.materials.clear();me.materials.append(m(C[n]));mw=w.matrix_world.copy();w.parent=g;w.matrix_world=mw
    for L in G.values():
        for o in L:bpy.data.objects.remove(o)
    bpy.data.objects.remove(a)
    if extra:extra(g)
    return done(name,g,budget,32,.3,120,70)
def plate(t,c,z=2.12,w=1.0):
    def f(g):cube(w,.08,.38,m(c),(0,0,z),par=g,bev=.03);text(t,.27,m(WH),(0,-.05,z),(D2,0,0),par=g);cyl(.02,.2,m('#ffffff'),(0,0,z-.25),par=g,seg=6)
    return f
# ---------- 물건 ----------
def props():
    def P(n,f,b=3000,**k):g=em('g_'+n);f(g);done(n,g,b,**k)
    def bill(g):
        s_(rbox(A([0,0,.36]),(.5,.27,.34),.07),(-.6,-.4,-.05),(.6,.4,.8),.025,'#3c3658',g);cube(.84,.05,.44,m(WH),(0,-.27,.4),par=g);text('청구서',.27,m('#e8291c'),(0,-.3,.4),(D2,0,0),par=g)
        for i in range(5):cube(.56,.4,.03,m(['#ffffff','#fff0d0'][i%2]),(-.1+i*.05,0,.73+i*.035),(0,0,i*.35),par=g,bev=.005)
        cyl(.06,.1,m('#333'+'333'),(.38,-.1,.74),par=g);sph(.09,m('#ff3a2a',.9),(.38,-.1,.84),par=g)
    P('o_bill',bill)
    def box(g):
        for(x,z,w,h,r)in((0,.27,.9,.54,0),(.06,.72,.6,.36,.25)):b=em('b',g,(x,0,0));b.rotation_euler.z=r;cube(w,w*.72,h,m('#d9a468'),(0,0,z),par=b,bev=.03);cube(.13,w*.73,h+.01,m('#f5e2bd'),(0,0,z),par=b,bev=.02)
        cube(.34,.02,.22,m(WH),(-.24,-.335,.3),par=g,bev=.005);text('택배',.15,m('#8a4a2a'),(-.24,-.35,.3),(D2,0,0),par=g)
    P('o_box',box)
    def cone(g):
        for x in(-.36,.36):cube(.48,.48,.06,m('#3a3a46'),(x,0,.03),par=g,bev=.02);cyl(.19,.68,m('#ff6a1f'),(x,0,.4),r2=.035,par=g,seg=20);cyl(.142,.14,m(WH),(x,0,.42),r2=.11,par=g,seg=20);cyl(.085,.09,m(WH),(x,0,.62),r2=.066,par=g,seg=20)
        for i in range(8):cube(.15,.05,.17,m(['#ffcf2e','#26232b'][i%2]),(-.53+i*.15,-.02,.5),par=g,bev=.004)
        sph(.08,m('#ffb02e',.9),(0,0,.66),par=g)
    P('o_cone',cone)
    def ball(g):
        sph(.34,m('#ffffff'),(0,0,0),par=g,seg=28);t=(1+5**.5)/2
        for a in(-1,1):
            for b in(-1,1):
                for v in((0,a,b*t),(a,b*t,0),(b*t,0,a)):d=Vector(v).normalized();o=cyl(.115,.03,m('#23202b'),d*.33,seg=5,par=g);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    P('o_ball',ball)
    def snow(g):
        R=random.Random(3);bs=[ell(A([0,0,0]),(.44,.44,.44))]+[ell(A([R.gauss(0,1) for _ in range(3)])*.2,(.27,)*3) for _ in range(9)];s_(U(.06,*bs),(-.7,)*3,(.7,)*3,.04,'#f4f9ff',g);cyl(.05,.35,m('#ff8a2c'),(0,-.55,.03),(D2,0,0),r2=.01,par=g)
        for q in(-1,1):sph(.06,m(INK),(q*.16,-.43,.15),par=g)
    P('o_snow',snow,1400)
    gold,gl2=m('#ffbf1f'),m('#ffe69a')
    def coinf(g,z=.7):cyl(.27,.075,gold,(0,0,z),(D2,0,0),seg=28,par=g);o=mesh('r',tor(A([0,0,z]),.245,.04,1,1),A([-.35,-.1,z-.35]),A([.35,.1,z+.35]),.02,gl2);o.parent=g;text('원',.34,m('#fff3c0'),(0,-.05,z),(D2,0,0),par=g,ext=.02);text('원',.34,m('#fff3c0'),(0,.05,z),(D2,0,math.pi),par=g,ext=.02)
    P('o_coin',coinf,700)
    def gift(g):
        coinf(g)
        for q in(-1,1):s_(U(.03,ell(A([q*.4,0,.82]),(.17,.05,.09)),ell(A([q*.5,0,.9]),(.15,.045,.07)),ell(A([q*.36,0,.74]),(.12,.045,.06))),(-.75,-.1,.6),(.75,.1,1.05),.02,'#ffffff',g)
    P('o_gift',gift,1300)
    def heart(g):
        f=lambda p:(lambda x,y,z:((x*x+2.25*y*y+z*z-1)**3-x*x*z**3-.1125*y*y*z**3))(p[...,0]/.27,p[...,1]/.27,(p[...,2]-.85)/.27)
        s_(f,(-.45,-.3,.4),(.45,.3,1.3),.022,'#ff2f62',g);sph(.05,m('#ffffff'),(-.17,-.17,1.0),(1.3,.5,.8),par=g)
    P('o_heart',heart,900)
    def pill(g):
        s_(capf((-.14,0,.72),(.14,0,1.0),.15),(-.4,-.2,.5),(.4,.2,1.25),.022,'#27c06a',g);f=capf((-.14,0,.72),(.14,0,1.0),.153);s_(lambda p:np.maximum(f(p),(p[...,0]+p[...,2]-.86)),(-.4,-.2,.5),(.4,.2,1.25),.022,'#ffffff',g)
        for r in((.3,.1),(.1,.3)):cube(r[0],.1,r[1],m('#27c06a'),(.34,0,1.3),par=g,bev=.02)
    P('o_pill',pill,1100)
    P('o_env',lambda g:(cube(.8,.06,.5,m('#e0281c'),(0,0,.85),par=g,bev=.03),cube(.36,.08,.36,gold,(0,0,.85),(0,.785,0),par=g,bev=.03),text('복',.26,m('#b01810'),(0,-.05,.85),(D2,0,0),par=g),text('복',.26,m('#b01810'),(0,.05,.85),(D2,0,math.pi),par=g)))
    def balloon(g):s_(U(.05,ell(A([0,0,2.75]),(.34,.34,.4)),capf((0,0,2.42),(0,0,2.34),.06,.04)),(-.45,-.45,2.2),(.45,.45,3.25),.035,'#ffffff',g);cyl(.012,1.2,m('#ffffff'),(0,0,1.75),seg=6,par=g);sph(.06,m('#ffffff',.9),(-.14,-.26,2.92),par=g)
    P('o_balloon',balloon,900)
    def bag(g):
        cube(.62,.32,.66,m('#e02a78'),(0,0,.66),par=g,bev=.03);cube(.63,.33,.14,m('#ffcf2e'),(0,0,.5),par=g,bev=.01);text('SALE',.22,m(WH),(0,-.17,.78),(D2,0,0),par=g);text('SALE',.22,m(WH),(0,.17,.78),(D2,0,math.pi),par=g)
        for y in(-.1,.1):s_(lambda p,y=y:np.maximum(tor(A([0,y,.98]),.14,.022,1,1)(p),-(p[...,2]-.96)),(-.25,y-.1,.9),(.25,y+.1,1.25),.018,'#ffffff',g)
    P('o_bag',bag,1400)
    def pad(g):
        cyl(.8,.18,m('#2f63d8'),(0,0,.09),seg=32,par=g);s_(tor(A([0,0,.19]),.7,.08),(-.9,-.9,.05),(.9,.9,.35),.035,'#ffcf2e',g);cyl(.62,.04,m('#3fe8c8',.7),(0,0,.19),seg=32,par=g)
        for q in range(2):
            for s in(-1,1):cube(.34,.1,.03,m(WH),(s*.11,.1-q*.24,.215),(0,0,s*-.75),par=g,bev=.005)
    P('o_pad',pad,2600)
    def cake(g):
        cyl(.42,.26,m('#ffc2d4'),(0,0,.62),seg=28,par=g);cyl(.29,.22,m('#fff3d6'),(0,0,.85),seg=24,par=g);s_(U(.02,*[ell(A([math.sin(i*.63)*.4,math.cos(i*.63)*.4,.74]),(.09,.09,.07)) for i in range(10)]),(-.55,-.55,.6),(.55,.55,.9),.03,'#ffffff',g)
        for i in range(5):sph(.065,m('#e8202c'),(math.sin(i*1.26)*.2,math.cos(i*1.26)*.2,1.0),par=g)
        cyl(.03,.24,m('#4aa8ff'),(0,0,1.08),seg=8,par=g);sph(.06,m('#ffc62e',.9),(0,0,1.25),(1,1,1.5),par=g)
    P('o_cake',cake,2200)
    def rider(g):
        cube(.24,1.05,.07,m('#23232d'),(0,0,.13),par=g,bev=.03);cyl(.03,1.05,m('#23232d'),(0,-.46,.62),(-.12,0,0),par=g,seg=10);cyl(.025,.5,m('#23232d'),(0,-.4,1.14),(0,D2,0),par=g,seg=8);cube(.25,.3,.05,m('#2fd06a'),(0,.1,.18),par=g)
        for y in(-.46,.46):cyl(.11,.07,m('#15151c'),(0,y,.11),(0,D2,0),par=g,seg=16)
    folk('o_kick',{'top':'#2fb86a','pants':'#2a2f45','tie':'#2fb86a'},'Idle_Loop',5,extra=lambda g:(rider(g),[setattr(o,'location',o.location+Vector((0,.12,.16))) for o in g.children if o.name.startswith('fk')]),hide=('tie','frame'),arm={'DEF-upper_arm.L':(-.9,0,0),'DEF-upper_arm.R':(-.9,0,0),'DEF-forearm.L':(-.5,0,0),'DEF-forearm.R':(-.5,0,0)})
    folk('o_boss',{'top':'#4a4460','pants':'#37324a','iris':'#4a2c1a','brow':'#2a2024'},'Idle_Loop',5,'hairB','#57505a',extra=plate('야근?','#d4351d'),arm={'DEF-upper_arm.L':(-1.5,0,0),'DEF-upper_arm.R':(-1.5,0,0)})
    def host(g):plate('지금 주문!','#8a3fd0',2.14,1.35)(g);cube(.5,.34,.34,m('#ffcf2e'),(0,-.52,1.12),par=g);cube(.1,.35,.35,m('#e0281c'),(0,-.52,1.12),par=g)
    folk('o_host',{'top':'#ff5f9c','pants':'#fff0f4','tie':'#ffcf2e','shoe':'#e02a78'},'Idle_Loop',5,'hairF','#6a3a22',extra=host,hide=('frame',),arm={'DEF-upper_arm.L':(-1.15,0,0),'DEF-upper_arm.R':(-1.15,0,0)})
    folk('o_rel',{'top':'#b45fb0','pants':'#4a3a5a','tie':'#ffcf2e'},'Idle_Loop',5,'hairF','#a7a0a8',extra=plate('결혼은?','#2f9e6f',2.14,1.15),arm={'DEF-upper_arm.L':(-1.3,0,.3),'DEF-upper_arm.R':(-.2,0,0)})
    for i,(t,p,h,hc,f) in enumerate((('#5a78b0','#2f3550','hairM','#2a2024',4),('#e0704a','#3a4a6a','hairF','#4a2a1c',14),('#3b9a80','#4a4450','hairB','#777079',22))):folk(f'o_crowd{i}',{'top':t,'pants':p},'Walk_Loop',f,h,hc,4200)
def things():
    def P(n,f,b=3000,**k):g=em('g_'+n);f(g);done(n,g,b,**k)
    def gate(g):
        # 문: 흰 기둥과 지붕. 색은 게임에서 천막(gatec)에만 입힌다
        for q in(-1,1):cyl(.1,2.9,m(WH),(q*1.04,0,1.45),seg=18,par=g);cyl(.2,.16,m('#ffcf5a'),(q*1.04,0,.08),seg=18,par=g);sph(.17,m('#ffbf1f'),(q*1.04,0,3.06),par=g)
        for i in range(9):sph(.055,m('#fff3b0',.9),(-.92+i*.23,-.2,2.72-.1*math.sin(math.pi*i/8)),par=g)
    P('gate',gate,2400)
    def gatec(g):
        for q in(-1,1):
            for i in range(4):cyl(.108,.3,m('#ffffff'),(q*1.04,0,.45+i*.66),seg=18,par=g)
        giwa_=rbox(A([0,0,2.9]),(1.2,.2,.13),.1);s_(giwa_,(-1.4,-.35,2.6),(1.4,.35,3.2),.03,'#ffffff',g)
    P('gatec',gatec,1800)
    def car(g):
        sc=em('sc',g);sc.scale=(1.25,1,1);c=m('#ff3a2e');s_(U(.12,rbox(A([0,0,.45]),(.62,1.45,.24),.2),rbox(A([0,.25,.72]),(.52,.7,.16),.14)),(-.8,-1.7,.1),(.8,1.7,1.1),.04,'#ff3a2e',sc);cube(1.0,.05,.34,m('#bfeaff'),(0,-.42,.98),(.6,0,0),par=sc,bev=.02);cube(.12,2.92,.02,m(WH),(-.2,0,.695),par=sc,bev=0);cube(.12,2.92,.02,m(WH),(.2,0,.695),par=sc,bev=0);cube(.86,.8,.12,m('#3a2a2a'),(0,.3,.86),par=sc,bev=.05);cube(.86,.18,.42,m('#5a3a30'),(0,.72,1.0),par=sc,bev=.07);cube(1.3,.3,.07,m('#23232d'),(0,1.45,.95),par=sc);[cube(.07,.2,.3,m('#23232d'),(q*.45,1.42,.8),par=sc) for q in(-1,1)]
        for x in(-.64,.64):
            for y in(-.95,.95):cyl(.3,.24,m('#1f1c26'),(x,y,.3),(0,D2,0),par=sc,seg=22);cyl(.17,.26,m('#ffcf2e'),(x,y,.3),(0,D2,0),par=sc,seg=14)
        for q in(-.42,.42):sph(.12,m('#fff6c8',.9),(q,-1.42,.52),(1,.5,1),par=sc);cube(.3,.06,.12,m('#ff5a3a',.9),(q,1.46,.55),par=sc)
    P('car',car,6500)
    def board(g):
        # 점프할 때 발에서 떨어졌다 붙는 호버보드
        s_(lambda p:rbox(A([0,0,0]),(.2,.62,.045),.045)(p-np.stack([0*p[...,0],0*p[...,0],.35*np.clip(np.abs(p[...,1])-.42,0,1)],-1)),(-.3,-.8,-.1),(.3,.8,.25),.02,'#19c5b0',g);cube(.1,.9,.02,m('#ffcf2e'),(0,0,.05),par=g,bev=.005)
        for y in(-.36,.36):cyl(.1,.08,m('#fff1a8',.9),(0,y,-.07),seg=14,par=g)
    P('board',board,1800)
    def umb(g):
        f=lambda p:np.abs(ell(A([0,0,1.0]),(.95,.95,.62))(p))-.022;n=8
        def c(p):a=np.arctan2(p[...,1],p[...,0]);return np.maximum(f(p),-(p[...,2]-1.16-.09*np.abs(np.sin(a*n/2))))
        s_(c,(-1.1,-1.1,1.0),(1.1,1.1,1.75),.032,'#ffffff',g);cyl(.02,1.5,m('#8a4b2a'),(0,0,.86),seg=8,par=g);sph(.05,m('#ffbf1f'),(0,0,1.68),par=g);s_(lambda p:np.maximum(tor(A([.08,0,.13]),.08,.025,1,1)(p),p[...,2]-.14),(-.1,-.06,0),(.25,.06,.2),.014,'#e0281c',g)
    P('umb',umb,3000,dist=.25)
    def dog(g):
        s_(U(.05,ell(A([0,.05,.36]),(.16,.28,.17)),ell(A([0,-.3,.58]),(.2,.19,.18)),ell(A([0,-.47,.53]),(.1,.1,.075)),*[capf((x,y,.3),(x,y-.02,.05),.06,.055) for x in(-.1,.1) for y in(-.14,.24)],capf((0,.3,.46),(0,.42,.68),.06,.05)),(-.4,-.75,-.05),(.4,.6,.95),.02,'#f0b06a',g)
        for q in(-1,1):s_(ell(A([q*.19,-.26,.6]),(.05,.09,.14)),(min(0,q*.3),-.4,.4),(max(0,q*.3),-.1,.8),.018,'#b5713a',g);sph(.035,m(INK),(q*.085,-.475,.63),par=g)
        sph(.04,m(INK),(0,-.57,.555),par=g);cyl(.165,.05,m('#e0281c'),(0,-.18,.46),(.9,0,0),par=g,seg=16);sph(.035,m('#ff7f7a'),(0,-.53,.46),(1,.6,1.3),par=g)
    P('dog',dog,2200)
    for n,c,c2,t in(('birdI','#4aa8ff','#2f7de1','IRP'),('birdP','#ffc62e','#f09a1a','연금')):
        def bird(g,c=c,c2=c2,t=t):
            s_(U(.06,ell(A([0,0,0]),(.33,.4,.31)),ell(A([0,-.24,.28]),(.24,.23,.22)),ell(A([0,.46,.06]),(.12,.24,.06))),(-.5,-.65,-.45),(.5,.85,.65),.026,c,g);cyl(.07,.2,m('#ff7a1f'),(0,-.52,.26),(D2,0,0),r2=.01,par=g);s_(ell(A([0,-.14,-.08]),(.24,.3,.25)),(-.4,-.6,-.4),(.4,.4,.3),.026,'#fff6e0',g)
            for q in(-1,1):sph(.05,m(INK),(q*.12,-.43,.34),par=g);sph(.018,m('#ffffff'),(q*.12+.015,-.475,.36),par=g);cyl(.02,.18,m('#ff7a1f'),(q*.1,0,-.36),par=g,seg=6)
            cube(.84,.06,.32,m(WH),(0,0,-.58),par=g);text(t,.25,m('#3a2a1a'),(0,-.04,-.58),(D2,0,0),par=g);text(t,.25,m('#3a2a1a'),(0,.04,-.58),(D2,0,math.pi),par=g)
        P(n,bird,2200)
        P(n+'w',lambda g,c2=c2:s_(U(.03,ell(A([.2,0,0]),(.26,.16,.035)),ell(A([.42,.06,0]),(.2,.1,.03)),ell(A([.36,.15,0]),(.18,.07,.028))),(-.1,-.25,-.08),(.7,.3,.08),.018,c2,g),500)
    def fol(g):
        R=random.Random(3);B=[(0,0,3.05,.95)]+[(math.cos(a*1.05)*.85,math.sin(a*1.05)*.85,2.6+.25*(a%2),.68) for a in range(6)]+[(math.cos(a*2.1+.5)*.5,math.sin(a*2.1+.5)*.5,3.55,.6) for a in range(3)];s_(U(.05,*[ell(A([x,y,z]),(r*.9,r*.9,r*.78)) for x,y,z,r in B]),(-1.8,-1.8,1.7),(1.8,1.8,4.4),.11,'#e6e6e6',g);V=[];F=[]
        for x,y,z,r in B:
            for _ in range(40):
                u=R.uniform(-.7,1);t=R.uniform(0,6.283);q=math.sqrt(1-u*u);n=Vector((q*math.cos(t),q*math.sin(t),u));p=Vector((x,y,z))+Vector((n.x,n.y,n.z*.85))*r*R.uniform(.9,1.08);M=(n.to_track_quat('Z','Y').to_matrix()@Euler((R.uniform(-.9,.9),R.uniform(-.9,.9),R.uniform(0,6))).to_matrix());s=R.uniform(.12,.2);b=len(V);V+=[(p+M@Vector(v)*s)[:] for v in((0,-1,0),(.62,0,.12),(0,1,0),(-.62,0,.12))];F.append((b,b+1,b+2,b+3))
        me=bpy.data.meshes.new('lv');me.from_pydata(V,[],F);o=obj(me,m('#ffffff'));o.parent=g
    P('fol',fol,1100,dist=1.2)
    def spark(g):s_(lambda p:tor(A([0,0,0]),1,.05)(p),(-1.2,-1.2,-.1),(1.2,1.2,.1),.05,'#ffffff',g)
    P('ring',spark,700)
    def goal(g):
        for q in(-1,1):
            cyl(.2,4,m('#ffbf1f'),(q*2.75,0,2),seg=22,par=g);[cyl(.21,.3,m(WH),(q*2.75,0,.6+i*.8),seg=22,par=g) for i in range(4)];sph(.34,m('#fff0b8',.9),(q*2.75,0,4.2),par=g)
        cube(6.1,.4,.95,m('#e0281c'),(0,0,3.75),par=g,bev=.12)
        for i in range(12):
            for j in range(2):cube(.5,.5,.02,m(['#ffffff','#23202b'][(i+j)%2]),(-2.75+i*.5,.5*j,.012),par=g,bev=0)
    P('goal',goal,3600)
def far():
    b=set(bpy.data.objects);S().frame_set(1);town.HI=False;town.MC.clear();farvillage();sun=world();gr=hz('fg2','#8fc9a8')
    for x,y,r,h in((-60,-330,110,44),(120,-340,130,70),(200,-250,70,46),(-250,-360,90,26),(20,-380,160,58)):sph(1,gr,(x,y,-4),(r,r*.5,h),seg=32)
    # 산꼭대기 전망탑
    w=hz('tw','#ffffff');cyl(1.1,26,w,(14,-182,40),r2=.7,seg=14);cyl(4,3.4,w,(14,-182,50),r2=3.2,seg=20);cyl(4.1,.9,hz('tw2','#e8503a'),(14,-182,50.4),seg=20);cyl(.35,14,hz('tw2','#e8503a'),(14,-182,60),r2=.08,seg=8)
    L=[o for o in bpy.data.objects if o not in b and o.type=='MESH'];g=em('g_far')
    for o in L:o.data=o.data.copy();mt=o.material_slots[0].material;o.material_slots[0].link='DATA';o.data.materials[0]=mt
    sel(L);bpy.ops.object.join();o=bpy.context.object;o.name='far';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);hid=[x for x in bpy.data.objects if x.type=='MESH' and x!=o]
    for x in hid:x.hide_render=True
    me=o.data;at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');me.color_attributes.active_color=at;s=S();s.render.engine='CYCLES';s.cycles.samples=40;k=s.render.bake;k.target='VERTEX_COLORS';k.use_pass_direct=k.use_pass_indirect=k.use_pass_color=True;sel([o]);bpy.ops.object.bake(type='DIFFUSE');o.data.materials.clear();o.data.materials.append(vmat());o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons));print('far',len(me.polygons))
    for x in hid:x.hide_render=False
    OUT.append(o)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True);town.HI=True;S().world=bpy.data.worlds.new('w');which=sys.argv[2:] or ['mon','props','things','far']
    if 'mon' in which:
        for i,w in enumerate(MC_):monster_(w,i)
    if 'props' in which:props()
    if 'things' in which:things()
    if 'far' in which:far()
    sel(OUT)
    for x in list(bpy.data.actions):bpy.data.actions.remove(x)
    bpy.ops.export_scene.gltf(filepath=f'{sys.argv[1]}/kit.glb',export_format='GLB',use_selection=True,export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
