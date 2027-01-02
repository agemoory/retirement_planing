# 사람: 늘 어린 주인공(child)과 거울 속 진짜 나(adult). 부위마다 따로 내보내 게임에서 색과 표정을 바꾼다.
import bpy,sys,os,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from char import *
import char
def big(f,k,o):
    # 한 점을 두고 키운 모양
    o=A(o);return lambda p:f(o+(p-o)/k)*k
def body(st,h=.0065):
    C=st=='child';a,J=rig(None if C else .86);j=lambda n:J['DEF-'+n];e=lambda n:(lambda J:J['DEF-'+n]);hd=j('head');nk=j('neck');R_=1 if C else .86
    SEG.clear();SEG.update({'DEF-hips':e('spine.001'),'DEF-spine.001':e('spine.002'),'DEF-spine.002':e('spine.003'),'DEF-spine.003':e('neck'),'DEF-neck':e('head'),'DEF-head':lambda J:J['DEF-head']+A([0,0,.3])})
    for s in'LR':
        q=1 if s=='L' else -1;SEG.update({f'DEF-shoulder.{s}':e(f'upper_arm.{s}'),f'DEF-upper_arm.{s}':e(f'forearm.{s}'),f'DEF-forearm.{s}':e(f'hand.{s}'),f'DEF-hand.{s}':(lambda q,s:lambda J:J[f'DEF-hand.{s}']+A([q*.08,0,0]))(q,s),f'DEF-thigh.{s}':e(f'shin.{s}'),f'DEF-shin.{s}':e(f'foot.{s}'),f'DEF-foot.{s}':e(f'toe.{s}'),f'DEF-toe.{s}':(lambda s:lambda J:J[f'DEF-toe.{s}']+A([0,-.08,0]))(s)})
    W=mat('w','#ffffff');G={}
    def add(n,o):G.setdefault(n,[]).append(o);return o
    def rg(n,o,b):return add(n,rigid(o,a,J,b))
    hz=j('thigh.L')[2];SP='DEF-spine.003';HIP=['DEF-hips']+[f'DEF-{b}.{s}' for b in('thigh','shin') for s in'LR'];TOR=['DEF-hips','DEF-spine.001','DEF-spine.002',SP]+[f'DEF-{b}.{s}' for b in('shoulder','upper_arm','forearm') for s in'LR']
    # 바지
    legs=[]
    r=(.098,.098,.05) if C else(.082,.064,.056)
    for s,q in(('L',1),('R',-1)):
        T,K,F=j('thigh.'+s),j('shin.'+s),j('foot.'+s);f=[capf(T+A([q*.006,0,0]),K,r[0],r[1]),capf(K,F+A([0,0,-.01]),r[1],r[2])]
        if C:
            Kh=T+(K-T)*.6;f=[capf(T+A([q*.006,0,0]),Kh,.097,.1),tor(Kh+A([0,0,-.012]),.084,.019)]
            add('skin',bind(mesh('leg',U(.012,capf(T+(K-T)*.4,K,.064,.058),capf(K,F,.058,.047)),F-A([.12,.14,.05]),T+A([.12,.14,.03]),.006,W),a,J,[f'DEF-thigh.{s}',f'DEF-shin.{s}']))
            so_=lambda p,F=F,K=K:np.maximum(capf(F,K,.054,.061)(p),p[...,2]-(F[2]+(K[2]-F[2])*.5));add('sock',bind(mesh('sock',U(.006,so_,tor(F+(K-F)*.48,.05,.011)),F-.13,K+.1,.005,W),a,J,[f'DEF-shin.{s}']))
            add('teal',bind(mesh('band',tor(F+(K-F)*.34,.0535,.008),F-.13,K+.1,.004,W),a,J,[f'DEF-shin.{s}']))
        legs.append(U(.025,*f))
    add('pants',bind(mesh('pants',U(.022,lambda p:np.minimum(legs[0](p),legs[1](p)),ell((0,.012,hz+.05),(.172 if C else .158,.135 if C else .12,.09))),(-.3,-.25,.02),(.3,.25,hz+.16),h,W),a,J,HIP))
    # 윗옷
    lo=hz-.01 if C else hz+.0;tp=nk[2];fs=[capf((0,.01,lo+.13),(0,.012,tp-.1),(.176 if C else .15),.13 if C else .135),ell((0,0,lo+.13),(.172,.148,.13) if C else(.16,.13,.14)),ell((0,.01,tp-.09),(.15,.115,.09) if C else(.175,.12,.09))]
    for s,q in(('L',1),('R',-1)):
        B,Fo,Hn=j('upper_arm.'+s),j('forearm.'+s),j('hand.'+s);w=(.078,.072,.068) if C else(.072,.062,.052);fs+=[capf(B-A([q*.05,0,.012]),Fo,w[0],w[1]),capf(Fo,Hn-A([q*.045,0,0]),w[1],w[2])]
    add('top',bind(mesh('top',U(.045,*fs),(-.72,-.24,lo-.06),(.72,.24,tp+.06),h,W),a,J,TOR,6))
    if C:add('rib',bind(mesh('hem',tor((0,.008,lo+.01),.156,.024,.84),(-.22,-.2,lo-.04),(.22,.2,lo+.06),.005,W),a,J,['DEF-hips','DEF-spine.001']))
    else:
        add('pants',bind(mesh('belt',tor((0,.01,hz+.035),.148,.016,.82),(-.2,-.2,hz),(.2,.2,hz+.08),.005,W),a,J,['DEF-hips']))
        # 옷깃과 넥타이
        for q in(-1,1):rg('shirt',mesh('collar',capf((q*.03,-.108,tp-.02),(q*.075,-.02,tp+.03),.022,.018),(min(0,q*.13),-.18,tp-.08),(max(0,q*.13),.05,tp+.08),.004,W),SP)
        vf=lambda p:np.maximum(U(.045,*fs)(p)-.006,np.abs(p[...,0])-np.clip((p[...,2]-(tp-.27))*.34,0,.1));rg('shirt',mesh('vneck',lambda p:np.maximum(vf(p),p[...,1]+.02),(-.12,-.2,tp-.3),(.12,0,tp+.03),.004,W),SP)
        def yf(z):
            ys=np.linspace(-.3,0,600);P=np.stack([0*ys,ys,0*ys+z],-1);return ys[np.argmax(U(.045,*fs)(P)<0)]
        add('tie',bind(mesh('tie',U(.006,ell((0,yf(tp-.05)-.012,tp-.045),(.024,.016,.02)),*[capf((0,yf(tp-.07-i*.035)-.008,tp-.07-i*.035),(0,yf(tp-.105-i*.035)-.008,tp-.105-i*.035),.014+i*.0025,.0165+i*.0025) for i in range(7)]),(-.06,-.24,tp-.36),(.06,-.02,tp),.004,W),a,J,['DEF-spine.001','DEF-spine.002',SP]))
    for s,q in(('L',1),('R',-1)):
        Hn=j('hand.'+s);F=j('foot.'+s)
        rg('rib' if C else'shirt',mesh('cuff',tor(Hn-A([q*.03,0,0]),.04,.019 if C else .013,1,0),Hn-.09,Hn+.09,.005,W),f'DEF-forearm.{s}')
        p=Hn+A([q*.045,0,-.004]);f=[ell(p,(.047,.042,.026))]
        for i in range(4):
            y=-.03+i*.02;b=p+A([q*.036,y,0]);m=b+A([q*.032,0,-.012]);f+=[capf(b,m,.0135,.013),capf(m,m+A([q*-.002,0,-.03]),.013,.0115)]
        f.append(capf(p+A([-q*.01,-.03,-.004]),p+A([q*.03,-.056,-.02]),.015,.012));rg('skin',mesh('hand',big(U(.009,*f),1.32,p-A([q*.04,0,0])) if C else U(.009,*f),p-.15,p+.15,.0045,W),f'DEF-hand.{s}')
        g=A([F[0],0,0]);b=[f'DEF-foot.{s}',f'DEF-toe.{s}'];mn=g+A([-.15,F[1]-.34,-.02]);mx=g+A([.15,F[1]+.15,.2])
        if C:
            
            up=sub(U(.03,ell(g+A([0,F[1]-.005,.07]),(.055,.065,.055)),ell(g+A([0,F[1]-.12,.055]),(.061,.085,.046))),ell(g+A([0,F[1],.145]),(.045,.05,.045)),.01);so=rbox(g+A([0,F[1]-.072,.021]),(.066,.145,.022),.021);fo=g+A([0,F[1]+.01,0]);up=big(up,1.24,fo);so=big(so,1.24,fo)
            add('shoe',bind(mesh('shoe',up,mn,mx,.005,W),a,J,b,4));add('sole',bind(mesh('sole',lambda p,so=so,g=g,F=F:np.maximum(so(p),ell(g+A([0,F[1]-.087,.02]),(.092,.194,.2))(p)),mn,mx,.005,W),a,J,b,4));add('teal',bind(mesh('strip',lambda p,up=up,F=F:np.maximum(np.abs(up(p)-.001)-.0035,np.abs(p[...,1]-(F[1]-.035)-.25*(p[...,2]-.06))-.012),mn,mx,.004,W),a,J,b,4))
            for k in range(3):rg('sole',mesh('lace',capf(g+A([-.026,F[1]-.06-k*.026,.108-k*.006]),g+A([.026,F[1]-.06-k*.026,.108-k*.006]),.0055),g+A([-.05,F[1]-.16,.06]),g+A([.05,F[1],.14]),.004,W),f'DEF-foot.{s}')
        else:add('shoe',bind(mesh('shoe',U(.02,ell(g+A([0,F[1],.05]),(.046,.06,.05)),ell(g+A([0,F[1]-.13,.035]),(.05,.1,.034)),rbox(g+A([0,F[1]-.08,.012]),(.048,.14,.012),.01)),mn,mx,.005,W),a,J,b,4))
    if C:
        hc=nk+A([0,.045,.012]);rg('top',mesh('hoodback',U(.03,tor(hc+A([0,-.03,.012]),.096,.032,.95),ell(hc+A([0,.06,-.02]),(.105,.05,.07))),hc-.2,hc+.2,.006,W),SP)
        for q in(-1,1):rg('shoe',mesh('string',U(.005,capf((q*.045,-.108,tp-.01),(q*.05,-.142,tp-.11),.0065),ell((q*.05,-.143,tp-.12),(.01,.01,.014))),(q*.05-.03,-.19,tp-.16),(q*.05+.03,-.06,tp+.03),.004,W),SP)
    # 머리와 얼굴
    c=hd+A([0,-.012,.215 if C else .165]);Z=1.2 if C else .86;e_=lambda d,r:ell(c+A(d)*Z,A(r)*Z)
    face=U(.045*Z,e_([0,.012,.03],(.172,.176,.168)),e_([0,-.045,-.055],(.138,.118,.112)),e_([.07,-.09,-.05],(.06,.055,.055)),e_([-.07,-.09,-.05],(.06,.055,.055))) if C else U(.04*Z,e_([0,.012,.035],(.162,.176,.165)),e_([0,-.055,-.075],(.122,.115,.12)),e_([0,-.1,-.15],(.06,.055,.045)),e_([.068,-.09,-.03],(.052,.05,.045)),e_([-.068,-.09,-.03],(.052,.05,.045)))
    ns=[e_([0,-.178,-.028],(.017,.018,.015))] if C else[capf(c+A([0,-.155,.03])*Z,c+A([0,-.188,-.03])*Z,.014*Z,.022*Z),e_([0,-.18,-.038],(.028,.018,.014))]
    hf=U(.014,face,*ns,*[e_([q*(.17 if C else .162),.015,-.02],(.022,.035,.045)) for q in(-1,1)],capf(nk-A([0,0,.03]),hd+A([0,0,.06]),.05 if C else .056));add('skin',bind(mesh('head',hf,c-.3,c+.28,.006,W),a,J,['DEF-head','DEF-neck'],8))
    def on(x,z,off=0):
        ys=np.linspace(-.28,0,1700);P=np.stack([np.full_like(ys,c[0]+x*Z),c[1]+ys,np.full_like(ys,c[2]+z*Z)],-1);return P[np.argmax(face(P)<0)]+A([0,off,0])
    def disc(n,x,z,rx,rz,th,off,tilt=0,cut=None):
        p=on(x,z,off);R=A(Matrix.Rotation(math.atan2(x,.19)*.95,3,'Z')@Matrix.Rotation(tilt,3,'Y'));f=ell(p,A((rx,th,rz))*[Z,1,Z],R);return rg(n,mesh(n,f if cut is None else(lambda P:np.maximum(f(P),cut*(P[...,2]-p[2]))),p-.07,p+.07,.0026,W),'DEF-head')
    def arc(n,x,z,w,hh,th,off=-.002,N=9,sl=0):
        # 얼굴 위에 그은 선: 웃는 눈, 입꼬리, 주름
        P=[on(x+w*(i/(N-1)*2-1),z+hh*(1-(i/(N-1)*2-1)**2)+sl*(i/(N-1)*2-1),off) for i in range(N)];lo_=np.min(P,0)-.02;hi_=np.max(P,0)+.02;return rg(n,mesh(n,lambda q:np.min([capf(u,v,th*Z)(q) for u,v in zip(P,P[1:])],0),lo_,hi_,.0026,W),'DEF-head')
    E=(.042,.052,.031,.0405,.018,.0265) if C else(.029,.027,.0185,.0215,.011,.013);ez=-.004 if C else .012
    for q in(-1,1):
        x=q*(.073 if C else .064);disc('eyew',x,ez,E[0],E[1],.011,.002);disc('iris',x*.965,ez-.002,E[2],E[3],.011,-.0035);disc('pupil',x*.95,ez-.001,E[4],E[5],.011,-.0052);disc('hl',x*.95+.011*(1 if C else .6),ez+.015*(1 if C else .5),.0085*(1 if C else .65),.0095*(1 if C else .65),.008,-.0095);(C and(disc('iris2',x*.958,ez-.019,.021,.0165,.011,-.0046),disc('hl',x*.95-.013,ez-.017,.005,.0055,.008,-.0095)));disc('lid',x*1.01,ez+E[1]*.98,E[0]*1.1,.0065 if C else .0055,.012,-.001,q*(.26 if C else -.04));arc('eyejoy',x,ez-.008,E[0]*.9,.022 if C else .016,.0065 if C else .0055,-.003)
        (arc('brow',x*1.08,ez+.068,.031,.011,.0078,-.005,9,q*-.008) if C else disc('brow',x*1.05,ez+.062,.034,.009,.01,-.002,q*-.02));disc('browsad',x*1.05,ez+(.09 if C else .066),.036 if C else .034,.0085 if C else .009,.01,-.002,q*.34);disc('blush',q*.108,-.06,.03 if C else .026,.019 if C else .017,.004,.001)
        if not C:arc('wrinkle',q*.066,ez-.047,.03,-.006,.0022);arc('wrinkle',q*.062,-.083,.011,.0,.0026);arc('bag',q*.064,ez-.036,.028,-.009,.0042,.001)
    if not C:
        for k in range(3):arc('wrinkle',0,.096+k*.02,.06,.004,.0022)
        for q in(-1,1):
            arc('wrink2',q*.098,ez-.005,.012,.011,.0024);arc('wrink2',q*.1,ez-.024,.012,-.006,.0022);arc('wrink2',q*.085,-.075,.01,-.016,.0028);arc('wrink2',q*.03,-.15,.016,-.004,.0022)
        for x,z,r in((.11,.05,.011),(.095,.085,.007),(-.1,.07,.012),(-.118,.03,.007),(.1,-.045,.009),(-.088,-.06,.007),(.03,.13,.01),(-.045,.14,.013)):disc('spots',x,z,r,r*.85,.004,.0012)
        bd=lambda P:np.maximum(np.maximum(U(.02,ell(c+A([0,-.125,-.16])*Z,A((.085,.05,.1))*Z),ell(c+A([0,-.1,-.25])*Z,A((.045,.035,.09))*Z))(P),P[...,2]-(c[2]-.125*Z)),-(P[...,2]-c[2]+.36*Z));rg('beard',mesh('beard',bd,c-.36,c+.1,.005,W),'DEF-head')
        for q in(-1,1):rg('beard',mesh('must',capf(on(q*.008,-.083,-.006),on(q*.05,-.1,-.004),.011*Z,.006*Z),c-.22,c+.1,.004,W),'DEF-head')
        P0=lambda P:np.maximum(np.maximum(face(P)-.0022,P[...,2]-(c[2]-.055*Z)),P[...,1]-(c[1]-.02));rg('stubble',mesh('stubble',P0,c-.2,c+.16,.005,W),'DEF-head')
    mz=-.085 if C else -.108;k=1 if C else .9
    (disc('mjoy',0,mz+.014,.047,.046,.01,.003,0,1),disc('tongue',0,mz-.018,.026,.0115,.008,-.0015),disc('teeth',0,mz+.0125,.04,.011,.008,-.002,0,1)) if C else(disc('mjoy',0,mz,.036*k,.022*k,.01,.004),disc('tongue',0,mz-.01,.022*k,.01*k,.008,-.001),disc('teeth',0,mz+.0125*k,.027*k,.0065*k,.008,-.002));arc('mok',0,mz+.008,.024*k,-.011,.0045);arc('msad',0,mz-.008,(.036 if C else .024)*k,.018 if C else .014,.0075 if C else .005);disc('mwow',0,mz-(.006 if C else 0),(.031 if C else .018)*k,(.04 if C else .026)*k,.01,.002)
    # 안경
    def specs(nm,rr,xx,zz,th):
        gl=[]
        for q in(-1,1):
            p=on(q*xx,zz,-.022);disc('lens' if C else 'lens',q*xx,zz,rr-.001,rr-.001,.003,-.021);R=A(Matrix.Rotation(math.atan2(q*xx,.19)*.95,3,'Z'));gl.append((lambda p,R:lambda P:(lambda u:np.hypot(np.hypot(u[...,0],u[...,2])-rr*Z,u[...,1])-th)((P-p)@R))(p,R));gl.append(capf(on(q*(xx+rr*.92),zz+.006,-.01),c+A([q*.182,-.02,.0])*Z,.005))
        gl.append(capf(on(.022,zz+.008,-.02),on(-.022,zz+.008,-.02),.005));rg(nm,mesh('frame',U(.003,*gl),c-A([.26,.32,.12]),c+A([.26,.02,.12]),.0038,W),'DEF-head')
    specs('frame',.064 if C else .046,.073 if C else .064,-.004 if C else ez,.0052 if C else .0045)
    # 머리카락: 짧은 머리, 긴 머리, 벗어진 머리
    hc=c+A([0,.014,.03])*Z;R=A([.176,.182,.175])*Z
    def sph(th,ph,r=1.):return hc+R*r*A([math.sin(th)*math.sin(ph),math.sin(th)*math.cos(ph),math.cos(th)])
    def hair(nm,rows,seed,lenk=1,bald=False,tails=None,slick=False):
        rng=np.random.default_rng(seed);V=[];F=[]
        def put_(v,f):k=len(V);V.extend([x[:] for x in v]);F.extend([tuple(i+k for i in t) for t in f])
        for ring,(t0,t1,n,wd,lift) in enumerate(rows):
            for i in range(n):
                ph=2*math.pi*(i+.5*(ring%2))/n+rng.normal(0,.08);fr=abs(math.atan2(math.sin(ph-math.pi),math.cos(ph-math.pi)));front=fr<1.05;side=1.05<=fr<1.55
                if bald and fr<1.25:continue
                e1=t1*(.60 if front and ring==0 else .7 if front else .8 if side else 1)*(1 if C else .93 if not side else 1.0)+rng.normal(0,.05);s0=t0*(.5 if front else 1);sw=rng.normal(.12,.16) if not slick else rng.normal(.3,.05);lf=lift*(.5 if slick else 1)
                p0=sph(s0,ph);p1=sph(s0+(e1-s0)*.4,ph+sw*.3,1.06+lf);p2=sph(s0+(e1-s0)*.8,ph+sw*.7,1.06+lf*.9);p3=sph(e1,ph+sw,1.10+rng.uniform(0,.1)*(.3 if slick else 1)+(.06 if ring>1 else 0))
                if lenk>1 and not front:d=(lenk-1)*(.16 if side else .2)*Z;p2=p2+A([0,0,-d*.3]);p3=A([p3[0]*1.02,p3[1]*1.0+.01,p3[2]-d])
                put_(*clump([p0,p1,p2,p3],wd*Z*rng.uniform(.85,1.15),.02*Z,Vector(p1-hc).normalized()))
        o=raw(nm,V,F,W);sm=o.modifiers.new('s','SUBSURF');sm.levels=sm.render_levels=1;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='s');rg(nm,o,'DEF-head')
        if bald:sc=lambda p:np.maximum(np.maximum(ell(hc+A([0,.004,0]),R*1.03)(p),-(p[...,2]-c[2]+.075)),np.maximum(p[...,2]-c[2]-.05*Z,-(p[...,1]-c[1]+.02)))
        else:sc=lambda p:np.maximum(np.maximum(ell(hc+A([0,.004,0]),R*1.045)(p),-(p[...,2]-c[2]+.075*Z+.9*np.maximum(0,-(p[...,1]-c[1]-.02)))),-ell(c+A([0,-.17,-.02])*Z,A((.15,.12,.13))*Z)(p))
        rg(nm,mesh('scalp',sc,c-.3,c+.32,.008,W),'DEF-head')
        if tails:
            # 묶은 머리는 달릴 때 따로 흔들리게 한 덩어리로 둔다
            V=[];F=[];b=hc+A([0,.165,.03])*Z
            for i in range(9):t=i*.7;d=A([math.sin(t)*.03,math.cos(t)*.02,0]);put_(*clump([b+d*.3,b+A([0,.11,.05])+d*1.6,b+A([0,.16,-.08])+d*1.8,b+A([0,.13,-.27])+d*.7],.034,.026,Vector((0,1,.2))))
            o=raw('tail',V,F,W);rg('tail',o,'DEF-head');rg('tie_',mesh('tie_',tor(b+A([0,.012,.01]),.034,.014,1,1),b-.08,b+.08,.004,W),'DEF-head')
    RO=[(1.15,2.08,17,.04,.09),(.75,1.72,17,.044,.11),(.4,1.3,14,.046,.12),(.08,.95,10,.046,.12)]
    hair('hairM',RO,4,slick=not C);hair('hairF',RO,8,1.0 if C else 2.0,tails=True if C else None)
    TV=[];TF=[]
    for ph,l,up_,w_ in((.25,.15,.085,.027),(-.75,.125,.065,.024),(2.6,.07,.06,.018)):
        p0=sph(.12,ph,.97);v,f=clump([p0,p0+A([math.sin(ph)*.01,math.cos(ph)*.01,up_])*Z,p0+A([math.sin(ph)*l*.6,math.cos(ph)*l*.6,up_*1.5])*Z,p0+A([math.sin(ph)*l,math.cos(ph)*l,up_*.75])*Z],w_*Z,.015*Z,Vector((0,0,1)));n_=len(TV);TV.extend([x[:] for x in v]);TF.extend([tuple(i+n_ for i in t) for t in f])
    to=raw('tuft',TV,TF,W);sm=to.modifiers.new('s','SUBSURF');sm.levels=sm.render_levels=1;bpy.context.view_layer.objects.active=to;bpy.ops.object.modifier_apply(modifier='s');rg('tuft',to,'DEF-head')
    if not C:hair('hairB',[(1.45,2.1,17,.04,.03),(1.3,1.9,15,.042,.04)],5,bald=True)
    if C:
        # 돼지저금통 가방 (등에 붙는 점을 원점으로 따로)
        bc=A([0,.25,nk[2]-.2]);pf=U(.02,ell(bc,(.15,.105,.14)),*[ell(bc+A([q*.085,0,.13]),(.035,.02,.045)) for q in(-1,1)],*[ell(bc+A([q*.08,.02,-.125]),(.035,.04,.035)) for q in(-1,1)]);L=[mesh('pig',pf,bc-.24,bc+.24,.006,mat('pig','#ff8fb0',.28)),mesh('snout',ell(bc+A([0,.105,0]),(.05,.03,.038)),bc-.1,bc+A([.1,.18,.1]),.004,mat('snout','#ff6f98',.28)),mesh('slot',rbox(bc+A([0,.045,.128]),(.04,.012,.008),.006),bc+A([-.06,0,.1]),bc+A([.06,.09,.16]),.003,mat('ink','#241418',.15)),mesh('coin',lambda p:np.maximum(np.hypot(p[...,0]-bc[0],p[...,2]-bc[2]-.15)-.036,np.abs(p[...,1]-bc[1]-.045)-.006),bc+A([-.06,0,.1]),bc+A([.06,.09,.21]),.003,mat('gold','#ffc02e',.22))]
        for q in(-1,1):
            L+=[mesh('nos',ell(bc+A([q*.018,.132,0]),(.008,.006,.013)),bc-.02+A([q*.018,.13,0]),bc+.02+A([q*.018,.13,0]),.0025,mat('ink','#241418',.15)),mesh('pe',ell(bc+A([q*.062,.088,.05]),(.014,.012,.018)),bc-.03+A([q*.062,.088,.05]),bc+.03+A([q*.062,.088,.05]),.003,mat('ink','#241418',.15))]
            add('strap',bind(mesh('strap',U(.02,capf((q*.085,.12,nk[2]-.05),(q*.095,0,nk[2]+.022),.02),capf((q*.095,0,nk[2]+.022),(q*.1,-.118,nk[2]-.07),.02),capf((q*.1,-.118,nk[2]-.07),(q*.13,-.1,nk[2]-.2),.018),capf((q*.13,-.1,nk[2]-.2),(q*.12,.13,nk[2]-.25),.014)),(q*.11-.09,-.2,nk[2]-.3),(q*.11+.09,.2,nk[2]+.08),.006,W),a,J,['DEF-spine.002',SP],3))
        PIG=(L,bc)
    return a,J,G,(PIG if C else None),(lo,tp,hz)
def dec(o,n):
    k=sum(len(p.vertices)-2 for p in o.data.polygons)
    if k<=n:return
    m=o.modifiers.new('d','DECIMATE');m.ratio=n/k;bpy.context.view_layer.objects.active=o
    while o.modifiers[0]!=m:bpy.ops.object.modifier_move_up(modifier='d')
    bpy.ops.object.modifier_apply(modifier='d')
def sel(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
def ao(L,spp=48,dist=.35):
    # 옷 주름과 겹친 곳의 그늘을 꼭짓점에
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp
    if not s.world:s.world=bpy.data.worlds.new('w')
    s.world.light_settings.distance=dist;s.render.bake.target='VERTEX_COLORS'
    for o in L:
        me=o.data;at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');me.color_attributes.active_color=at
        md=o.modifiers.get('a')
        if md:md.show_render=md.show_viewport=False
        sel([o]);bpy.ops.object.bake(type='AO');n=len(me.loops);x=np.empty(n*4,np.float32);at=me.color_attributes['Col'];at.data.foreach_get('color',x);vi=np.empty(n,int);me.loops.foreach_get('vertex_index',vi);u=x.reshape(-1,4)[:,0];z=(np.bincount(vi,u)/np.maximum(1,np.bincount(vi)))[vi];z=.32+.68*np.clip(z,0,1)**.8;at.data.foreach_set('color',np.stack([z,z**1.12,z**1.06,np.ones(n)],-1).ravel().astype(np.float32))
        if md:md.show_render=md.show_viewport=True
def vmat():
    m=bpy.data.materials.get('V')
    if not m:m=bpy.data.materials.new('V');m.use_nodes=True;v=m.node_tree.nodes.new('ShaderNodeVertexColor');v.layer_name='Col';m.node_tree.links.new(v.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    return m
HIDE=('mok','msad','mwow','browsad','eyejoy','wrinkle','wrink2','spots','beard','bag','stubble','hairF','hairB','tail','tie_')
def export(st,out,budget):
    bpy.ops.wm.read_factory_settings(use_empty=True);a,J,G,PIG,(lo,tp,hz)=body(st);O={}
    for n,L in G.items():
        sel(L)
        if len(L)>1:bpy.ops.object.join()
        o=bpy.context.object;o.name=n;O[n]=o
    tot=sum(len(o.data.polygons) for o in O.values());small={n:len(o.data.polygons) for n,o in O.items()}
    for n,o in O.items():dec(o,max(260,int(budget*small[n]/tot*(.55 if n in('pants','top') else 1.25))))
    for n in HIDE:
        if n in O:O[n].hide_render=True
    for o in (PIG[0] if PIG else []):o.hide_render=True
    ao([o for n,o in O.items() if n not in HIDE and n!='skin'])
    FACE=('eyew','iris','iris2','pupil','hl','lid','brow','blush','mjoy','tongue','teeth','frame','lens','tuft')
    if 1:
        # 머리카락 밑 그늘이 벗어진 정수리에 남지 않게 살은 따로 굽는다
        off=[O[n] for n in FACE if n in O]+([O['hairM']] if st!='child' else [])
        for o in off:o.hide_render=True
        ao([O['skin']])
        for o in off:o.hide_render=False
    for n in HIDE:
        if n in O:O[n].hide_render=False
    ao([O[n] for n in HIDE if n in O and n not in('wrinkle','wrink2','spots','bag','stubble')],16)
    for n in('wrinkle','wrink2','spots','bag','stubble')+FACE[:6]+('blush','mjoy','tongue','teeth','mok','msad','mwow','eyejoy','brow','browsad'):
        if n in O:
            at=O[n].data.color_attributes.new('Col','FLOAT_COLOR','CORNER');at.data.foreach_set('color',np.ones(len(O[n].data.loops)*4,np.float32));O[n].data.color_attributes.active_color=at
    # 배 나온 몸과 마른 몸
    for n in('top','pants','rib','shirt','tie'):
        if n not in O:continue
        o=O[n];o.shape_key_add(name='Basis');k=o.shape_key_add(name='fat');zc=lo+.14
        for v,d in zip(o.data.vertices,k.data):
            x,y,z=v.co
            if abs(x)<.24 and z>hz-.16:g=math.exp(-((z-zc)/.15)**2);d.co=Vector((x*(1+.34*g),y*(1+.3*g)-(.085*g if y<0 else 0),z))
    for o in O.values():o.data.materials.clear();o.data.materials.append(vmat())
    if PIG:
        L,bc=PIG;cs=[]
        for o in L:dec(o,2600 if o.name.startswith('pig') else 300)
        for o in L:o.hide_render=False
        ao(L,24)
        for o in L:tint(o)
        sel(L);bpy.ops.object.join();p=bpy.context.object;p.name='pigbag';p.data.materials.clear();p.data.materials.append(vmat());bpy.context.scene.cursor.location=bc+A([0,-.1,0]);bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    keep={'Sprint_Loop','Jump_Loop','Idle_Loop','Dance_Loop','Driving_Loop','Walk_Loop','Jog_Fwd_Loop','Crouch_Idle_Loop','Idle_Talking_Loop'}
    for x in list(bpy.data.actions):
        if x.name not in keep or st!='child':bpy.data.actions.remove(x)
    a.animation_data_create();a.animation_data.action=None
    for p in a.pose.bones:p.matrix_basis.identity()
    # 손가락 뼈 움직임은 쓰지 않는다
    print(st,'tri',{n:len(o.data.polygons) for n,o in O.items()},flush=True)
    bpy.ops.export_scene.gltf(filepath=f'{out}/{st}.glb',export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=st=='child',export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,export_morph=True,export_morph_normal=False,export_rest_position_armature=True,export_all_influences=False)
def tint(o):
    # 그늘에 재질 색을 곱한다
    me=o.data;n=len(me.loops);x=np.empty(n*4,np.float32);at=me.color_attributes['Col'];at.data.foreach_get('color',x);x=x.reshape(-1,4);ms=[np.array(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]) for m in me.materials]
    for p in me.polygons:x[p.loop_start:p.loop_start+p.loop_total,:3]*=ms[p.material_index]
    at.data.foreach_set('color',x.ravel())
if __name__=='__main__':
    for st,b in(('child',42000),('adult',36000)):
        if len(sys.argv)<3 or sys.argv[2]==st:export(st,sys.argv[1],b)
