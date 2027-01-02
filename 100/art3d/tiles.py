# 동네 네 곳. 24m 두 칸(A, B)이 번갈아 이어진다. 빛은 Cycles로 계산해 그림(큰 면)과 꼭짓점(작은 것)에 굽는다.
# 쓰기: python tiles.py <동네 0~3> <나갈 폴더> [texture=2048] [samples=64] [GPU]
import bpy,sys,os,math,random,time,numpy as np,bmesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import town;from town import *
L=24
def grp(n,loc=(0,0,0),rot=(0,0,0)):g=bpy.data.objects.new(n,None);col().objects.link(g);return put(g,loc,rot)
def old(y,i):
    # 달동네 집: 낮은 슬레이트집, 파란 물탱크, 담벼락 그림
    g=grp('old',(5.3+.5*(i%2),y,0),(0,0,-math.pi/2));C=['#f2c9a0','#a9d4cf','#f3b3a6','#e9dfae','#b9c9ea','#d8e0c0'][i%6];w=5.4;H=[2.9,5.3,3.1][i%3];wl=mat('ow'+str(i%6),C,.95,bump=.45,bs=5);z=mat('cem','#bdb4a8',.95,bump=.4,bs=8);R=['#2f86c9','#e0775a','#3f9a78'][i%3]
    cube(w,4.4,H,wl,(0,2.4,H/2),par=g,bev=.03);cube(w+.1,.12,.5,z,(0,.15,.25),par=g)
    tin(w+.9,5.2,g,(0,2.3,H),mat('tin'+R,R,.55,coat=.2),.55+.25*(i%2))
    for x in(-1.7,.2):win(g,x,1.75,1.0,.8,y=.19,lit=(i+int(x))%2==0,c='#e8f0ea');[cyl(.018,.95,mat('bar','#5d6a70',.5,metal=.6),(x-.42+q*.21,.05,1.75),par=g) for q in range(5)]
    cube(.95,.1,2.0,mat('od'+R,R,.6,bump=.2),(1.85,.16,1.05),par=g);cube(1.3,1.1,.07,z,(1.85,-.35,2.25),(.12,0,0),par=g);cube(1.2,.5,.16,z,(1.85,-.1,.08),par=g);sph(.04,mat('gold','#ffc02e',.22,metal=.9),(1.5,.08,1.0),par=g)
    cube(.9,.14,.34,mat('glass','#7fc4dd',.06,coat=1),(-.8,.12,.36),par=g)
    if H>4:
        for x in(-1.6,.1,1.7):win(g,x,4.1,.85,.85,y=.19,lit=x>0,c='#e8f0ea')
        cube(w,.9,.1,z,(0,-.2,2.85),par=g)
        for q in range(12):cyl(.02,.75,mat('bar','#5d6a70',.5,metal=.6),(-w/2+.1+q*(w-.2)/11,-.6,3.25),par=g)
        cube(w,.05,.05,mat('bar','#5d6a70',.5,metal=.6),(0,-.6,3.63),par=g,bev=.01)
        for q,c in enumerate(('#ffffff','#ff8fa3','#7cc6f2','#ffd45c','#ffffff')):cube(.5,.03,.62,mat('cl'+c,c,.9,bump=.3,bs=9),(-2+q*.72,-.72,3.3),par=g,bev=.01)
    for q in range(3):cyl(.17,.62,mat('lpg','#d9dde0',.4,metal=.4),(-2.4+q*.0,-.0-.38*q+.0,.31),par=g,seg=14) if q<2 else None
    for q in range(5):plant(g,-1.9+q*.46,-.18,0,1.15,['#ff6f91','#ffd23e','#b58cff','#ffffff'][q%4])
    cyl(.55,.95,mat('tank','#2f7de1',.4,coat=.4),(-1.6,3.2,H+.9),par=g);cyl(.6,.09,mat('tank2','#1f5fb5',.4),(-1.6,3.2,H+1.4),par=g)
    if i%2==0:text(['월세 있음','행운 전파사','철물점'][i//2%3],.36,mat('red','#f0442e',.4,coat=.3),(-.8,.02,2.5),(math.pi/2,0,0),par=g)
    else:[flower(g,-2.3+q*.55,.1,1.05+.12*(q%2),['#ff6f91','#ffd23e','#ffffff'][q%3]) for q in range(0)]
def tin(w,d,par,loc,m,h):
    k=('tin',round(w,2),round(d,2),round(h,2))
    if k not in MC:
        nx=int(w/.1);V=[];F=[]
        for sg in(-1,1):
            b=len(V)
            for i in range(nx+1):
                for j in(0,1):V.append((-w/2+w*i/nx,sg*d/2*j,h*(1-j)+(.05 if i%2 else 0)))
            for i in range(nx):a=b+i*2;q=(a,a+1,a+3,a+2);F.append(q if sg<0 else q[::-1])
        me=bpy.data.meshes.new('tin');me.from_pydata(V,[],F);MC[k]=me
    o=obj(MC[k],m,loc=loc,par=par);cyl(.07,w,m,(loc[0],loc[1],loc[2]+h+.03),(0,math.pi/2,0),par=par);return o
def apt(x,y,n,c,i,w=13,d=9,fl=11):
    # 아파트 한 동
    g=grp('apt',(x,y,0),(0,0,-math.pi/2));H=fl*2.9+1;wl=mat('aw'+c,'#f6f1e8',.9,bump=.08,bs=10);ac=mat('ac'+c,c,.7);cube(w,d,H,wl,(0,d/2,H/2),par=g,bev=.06)
    for q in(-1,1):cube(.9,.2,H,ac,(q*(w/2-.45),-.02,H/2),par=g)
    cube(1.6,.24,H+1.4,ac,(0,-.02,H/2+.7),par=g);cube(w+.3,d+.3,.4,mat('trim','#fffaf0',.6),(0,d/2,H),par=g);cube(4,4,2.2,wl,(0,d/2,H+1.1),par=g)
    for f in range(fl):
        for q in(-4.3,-2.1,2.1,4.3):
            z=2.2+f*2.9;cube(1.75,.08,1.5,mat('glass','#7fc4dd',.06,coat=1) if (f*3+int(q)+i)%5 else mat('lit','#ffe2a0',.3,emit=.8),(q,-.02,z),par=g,bev=0);cube(1.95,.3,.12,mat('trim','#fffaf0',.6),(q,-.1,z-.85),par=g,bev=0);cube(.06,.12,1.5,mat('trim','#fffaf0',.6),(q,-.04,z),par=g,bev=0)
    text(n,1.5,mat('wall_w','#fff6e6',.85),(0,-.2,H-1.5),(math.pi/2,0,0),par=g)
def podium(y,i,w=7.4):
    # 아파트 앞 상가: 카페, 빵집
    n,c,tc=[('달빵집','#c9772e','#ffffff'),('온유 약국','#1f8f58','#ffffff'),('봄 카페','#5a3a2a','#ffe9c4'),('별 학원','#2f63d8','#ffffff')][i%4];g=grp('pod',(5.3,y,0),(0,0,-math.pi/2));tr=mat('trim','#fffaf0',.6);H=4.1;cube(w,4.5,H,[brick('br2','#f0e2cc','#e2cfb4'),brick('br1','#c8583a','#b04a30')][i%2],(0,2.3,H/2),par=g,bev=.04);cube(w+.2,4.7,.22,tr,(0,2.3,H),par=g)
    for q in(-1,1):
        cube(w*.36,.08,2.2,mat('lit','#ffe2a0',.3,emit=.8),(q*w*.26,.0,1.35),par=g,bev=0);cube(w*.36+.16,.06,2.36,tr,(q*w*.26,.03,1.35),par=g)
        for k in range(4):cube(.05,.12,2.2,tr,(q*w*.26-w*.18+w*.36*k/3,-.02,1.35),par=g,bev=.01)
        for k in range(5):sph(.13,mat('gd'+str(k%5),['#ff5a4a','#ffc02e','#4fc46a','#4aa8ff','#ff8fc0'][k%5],.4),(q*w*.26-.8+k*.4,-.08,.75),(1,.8,1+.3*(k%2)),par=g)
    cube(1.1,.1,2.3,mat('dr'+c,c,.5),(0,-.02,1.15),par=g);cube(.8,.06,1.7,mat('glass','#7fc4dd',.06,coat=1),(0,-.07,1.3),par=g);cube(w-.4,.22,.72,mat('sg'+c,c,.4,coat=.5),(0,-.1,3.25),par=g,bev=.08);text(n,.56,mat('st'+tc,tc,.4,emit=.15),(0,-.23,3.23),(math.pi/2,0,0),par=g);cube(w-.3,1.2,.08,mat('aw'+c,c,.7),(0,-.55,2.72),(.22,0,0),par=g,bev=.02)
    for q in(-1,1):
        x=q*2.6;cyl(.36,.05,mat('white','#f7f5ef',.45,coat=.2),(x,-1.0,.74),par=g);cyl(.035,.72,mat('bar','#5d6a70',.5,metal=.6),(x,-1.0,.37),par=g);cyl(.95,.4,mat('aw'+c,c,.7),(x,-1.0,2.15),r2=.03,par=g);cyl(.03,1.4,mat('bar','#5d6a70',.5,metal=.6),(x,-1.0,1.4),par=g)
        for k in(-1,1):cube(.34,.34,.06,mat('wood','#8a4b2a',.6,bump=.2,bs=20),(x+k*.6,-1.0,.46),par=g);cyl(.02,.44,mat('bar','#5d6a70',.5,metal=.6),(x+k*.6,-1.0,.22),par=g)
    for k in range(7):bushv(g,-w/2+.5+k*1.05,2.3,H+.25)
def bushv(g,x,y,z,r=.45):
    for q in range(3):sph(r*(1-.15*q),mat('lf'+str(q),['#4fae3f','#63c04c','#3f9a48'][q],.85,bump=.6,bs=8),(x+.28*q-.2,y+.2*(q%2),z),par=g)
def tower(x,y,i,w=10,d=9,H=34):
    g=grp('tw',(x,y,0),(0,0,-math.pi/2));c=['#8fd3ea','#9fb8f2','#7fe0cf','#c3b2f0'][i%4];gl=mat('glass'+c,c,.05,coat=1);fr=mat('trim','#fffaf0',.6);go=mat('gold','#ffc02e',.22,metal=.9)
    cube(w,d,H,gl,(0,d/2,H/2+4),par=g,bev=.15);cube(w+.5,d+.5,4.2,mat('marb','#f7efe2',.35,coat=.4,bump=.05,bs=3),(0,d/2,2.1),par=g)
    for f in range(int(H/1.7)):
        cube(w,.1,.13,fr,(0,-.07,4.6+f*1.7),par=g,bev=0)
        for q in(-1,1):cube(.1,d,.13,fr,(q*(w/2+.07),d/2,4.6+f*1.7),par=g,bev=0)
    for q in range(6):cube(.14,.16,H,fr if q%5 else go,(-w/2+q*w/5,-.11,H/2+4),par=g,bev=0)
    for q in(-1,1):
        for k in range(1,4):cube(.16,.14,H,fr,(q*(w/2+.11),k*d/4,H/2+4),par=g,bev=0)
    cube(w*.7,d*.7,1.6,fr,(0,d/2,H+4.7),par=g);cyl(.12,5,go,(0,d/2,H+7.5),r2=.02,par=g)
    n,sc=[('호텔 윤슬','#1d2f4a'),('명품관','#2a1f2d'),('갤러리 온','#5a1f3a'),('꽃 카페','#3a2a1a')][i%4]
    for q in(-1,1):cube(w*.34,.08,2.5,mat('lit','#ffe2a0',.3,emit=.8),(q*w*.28,-.27,1.5),par=g,bev=0);cube(w*.34+.2,.06,2.7,go,(q*w*.28,-.24,1.5),par=g);[cube(.06,.12,2.5,go,(q*w*.28-w*.17+w*.34*k/3,-.3,1.5),par=g,bev=.01) for k in range(4)]
    for q in(-1,1):
        for k in range(2):sph(.28,mat('gd'+str((k+i)%5),['#ff5a4a','#ffc02e','#4fc46a','#4aa8ff','#ff8fc0'][(k+i)%5],.4),(q*w*.28-.6+k*1.2,-.34,.75),(1,.5,1.5),par=g)
    cube(1.5,.1,2.7,mat('glass','#7fc4dd',.06,coat=1),(0,-.3,1.4),par=g);cube(w*.9,1.5,.18,mat('sg'+sc,sc,.4,coat=.5),(0,-.9,3.1),par=g,bev=.06);cube(5.2,.2,.8,mat('sg'+sc,sc,.4,coat=.5),(0,-.35,3.75),par=g,bev=.08);text(n,.62,mat('stg','#ffe27a',.4,emit=.3),(0,-.47,3.72),(math.pi/2,0,0),par=g)
    for q in(-1,1):cyl(.32,.6,mat('marb','#f7efe2',.35,coat=.4,bump=.05,bs=3),(q*1.5,-.9,.3),par=g);sph(.42,mat('lf0','#4fae3f',.85,bump=.6,bs=8),(q*1.5,-.9,.95),par=g)
    cube(1.9,2.2,.03,mat('red','#f0442e',.4,coat=.3),(0,-1.1,.15),par=g,bev=.01)
def vend(y):
    for q,c in((0,'#f0442e'),(.95,'#2f7de1')):
        cube(.8,.85,1.85,mat('vm'+c,c,.35,coat=.5),(4.95,y+q,1.05),bev=.05);cube(.05,.68,.85,mat('lit2','#eafcff',.3,emit=.9),(4.54,y+q,1.42),bev=.01)
        for k in range(8):cyl(.06,.17,mat('gd'+str((k+int(q))%5),['#ff5a4a','#ffc02e','#4fc46a','#4aa8ff','#ff8fc0'][(k+int(q))%5],.4),(4.5,y+q-.24+(k%4)*.16,1.2+(k//4)*.35),seg=8)
def scooter(y,c='#3fc9b0'):
    g=grp('sc',(3.75,y,.13),(0,0,.25));c=mat('scm'+c,c,.25,coat=.8);bk=mat('tire','#26232b',.8)
    for q in(-.55,.5):cyl(.24,.13,bk,(0,q,.24),(0,math.pi/2,0),par=g);cyl(.12,.15,mat('ac','#e9edf0',.5),(0,q,.24),(0,math.pi/2,0),par=g)
    sph(.3,c,(0,.42,.55),(.7,1.25,.75),par=g);cube(.3,.5,.08,c,(0,-.05,.3),par=g,bev=.03);cube(.34,.08,.65,c,(0,-.42,.62),(-.25,0,0),par=g,bev=.04);cube(.26,.6,.1,mat('seat','#8a4b2a',.5),(0,.35,.82),par=g,bev=.05);cyl(.025,.6,bk,(0,-.36,1.02),(0,math.pi/2,0),par=g)
def parked(y,c):
    # 길가에 세운 작은 차
    g=grp('car',(3.9,y,.13));m=mat('car'+c,c,.2,coat=1);gl=mat('glass','#7fc4dd',.06,coat=1);bk=mat('tire','#26232b',.8);cube(1.45,3.1,.62,m,(0,0,.55),par=g,bev=.2);cube(1.25,1.7,.62,gl,(0,.15,1.05),par=g,bev=.2);cube(1.2,1.45,.1,m,(0,.15,1.38),par=g,bev=.05)
    for a in(-.68,.68):
        for b in(-1,1):cyl(.31,.2,bk,(a,b,.31),(0,math.pi/2,0),par=g);cyl(.17,.22,mat('ac','#e9edf0',.5),(a,b,.31),(0,math.pi/2,0),par=g)
    for a in(-.45,.45):sph(.13,mat('globe','#fff3cf',.3,emit=1),(a,-1.52,.62),(1,.4,1),par=g);cube(.28,.06,.14,mat('red','#f0442e',.4,coat=.3),(a,1.54,.65),par=g,bev=.02)
def ground(tier,Y0):
    asp=mat('asphalt',['#77727c','#6d6a78','#64646f','#565866'][tier],.9,bump=.35,bs=40);walk=brick('walk',*[('#d3c3ad','#c4b299'),('#f0cfa8','#e6bd92'),('#e9ddcf','#dccbb8'),('#f2ebe2','#dfd6cc')][tier],2.2);cu=mat('curb','#f5efe4',.8);w=mat('lineW','#fffdf5',.7);yl=mat('yel','#ffcb2e',.7)
    cube(6,L,.3,asp,(0,Y0,-.15),bev=0);cube(6,L,.3,walk,(6.0,Y0,-.02),bev=0);cube(1.9,L,.3,walk,(-4.0,Y0,-.02),bev=0);cube(26,L,.3,mat('grass','#7cc658',.95,bump=.4,bs=4),(22,Y0,-.05),bev=0)
    for q in(-3.06,3.06):
        for k in range(12):cube(.2,1.97,.34,cu,(q,Y0-11+k*2,0),bev=.03)
    for q in(-2.75,2.75):cube(.1,L,.01,yl,(q,Y0,.004),bev=0)
    for k in range(6):cube(.12,2.1,.01,w,(0,Y0+10-k*4,.004),bev=0)
def promenade(tier,Y0,v):
    r=mat('rail','#ffffff',.35,coat=.4);t=mat('railt',['#8a93a0','#19b5a5','#3b82d6','#e0b03b'][tier],.35,coat=.4);cube(.35,L,1.6,mat('conc','#e6ddcf',.9,bump=.3,bs=6),(-4.9,Y0,-.62))
    for k in range(12):y=Y0-11+k*2;cube(.13,.13,1.0,r,(-4.9,y,.65),bev=.03);sph(.085,t,(-4.9,y,1.2))
    for z in(.5,.8,1.08):cyl(.035 if z<1 else .05,L,t if z>1 else r,(-4.9,Y0,z),(math.pi/2,0,0),seg=10)
    for k in range(3):
        y=Y0+8-k*8;lamp(y)
        if tier<3:
            for q in range(4):bush(-4.48+.12*(q%2),y-3.2+q*.37,.5+.1*(q%2),.3,['#7fb2ff','#c09cff','#ffb0da'][(k+v)%3])
            cube(.7,1.9,.3,mat('box_','#ffffff',.6),(-4.5,y-2.65,.2),bev=.06)
        else:cyl(.4,.6,mat('marb','#f7efe2',.35,coat=.4,bump=.05,bs=3),(-4.35,y-2.6,.4));sph(.5,mat('lf1','#63c04c',.85,bump=.6,bs=8),(-4.35,y-2.6,1.0))
        g=grp('bench',(-4.45,y-5,.13));wd=mat('wood','#8a4b2a',.6,bump=.2,bs=20)
        for q in range(3):cube(.11,1.5,.05,wd,(-.15+q*.14,0,.45),par=g,bev=.015);cube(.04,1.5,.11,wd,(-.24,0,.6+q*.14),par=g,bev=.015)
        for q in(-.55,.55):cube(.4,.06,.45,mat('lampm','#1f6f78',.4,coat=.3),(0,q,.22),par=g)
def flags(y):
    C=['#ff5a4a','#ffc02e','#4fc46a','#4aa8ff','#ff8fc0','#ffffff'];P=[(-3.5+t/16*8.2,y,3.5+t/16*1.4-1.0*math.sin(math.pi*t/16)) for t in range(17)]
    for i,p in enumerate(P):
        me=bpy.data.meshes.new('flag');me.from_pydata([(-.16,0,0),(.16,0,0),(0,0,-.36)],[],[(0,1,2)]);obj(me,mat('fg'+str(i%6),C[i%6],.7),loc=p,rot=(rnd.uniform(-.4,.4),0,rnd.uniform(-.2,.2)))
    for p,q in zip(P,P[1:]):d=Vector(q)-Vector(p);o=cyl(.008,d.length,mat('wire','#2a2a33',.6),(Vector(p)+Vector(q))/2,seg=4);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
TREES=[8.2,.2,-7.8]
def trunk(x,y):
    bark=mat('bark2','#c08a66',.9,bump=.3,bs=14);g=grp('trunk',(x,y,0));cube(1.1,1.1,.1,mat('curb','#f5efe4',.8),(0,0,.12),par=g,bev=.03);cyl(.17,1.7,bark,(0,0,.9),(.05,0,0),r2=.11,par=g)
    for a in range(4):q=a*1.57+.3;cyl(.085,1.3,bark,(math.cos(q)*.35,math.sin(q)*.35,2.05),(-math.sin(q)*.65,math.cos(q)*.65,0),r2=.04,seg=10,par=g)
def pole_(y):
    w=mat('pole','#b5aa9c',.9,bump=.2);cyl(.13,7,w,(4.75,y,3.5),r2=.09)
    for z in(6.3,6.7):cube(1.5,.1,.1,mat('pol2','#7c7268',.8),(4.75,y,z))
    cyl(.24,.75,mat('trans','#8d99a5',.5,coat=.3),(4.4,y,5.4))
    for x,z in((4.1,6.38),(5.4,6.38),(4.2,6.78),(5.3,6.78)):
        P=[(x,y-12*t/8,z-.45*math.sin(math.pi*t/8)) for t in range(9)]
        for p,q in zip(P,P[1:]):d=Vector(q)-Vector(p);o=cyl(.014,d.length,mat('wire','#2a2a33',.6),(Vector(p)+Vector(q))/2,seg=4);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def tile(tier,v,Y0):
    ground(tier,Y0);promenade(tier,Y0,v);w=mat('lineW','#fffdf5',.7)
    for y in TREES:trunk(3.85,Y0+y)
    if tier==0:
        Y=[9.2,3.4,-2.6,-8.6]
        for k,y in enumerate(Y):
            if k==2 and v:hanok(Y0+y,5.4)
            else:old(Y0+y,k+v*4)
        for y in(11,-1):pole_(Y0+y)
        scooter(Y0+5.6,'#d9643a');[cube(.5,.4,.36,mat('crate'+str(q%2),['#2f86c9','#e0b03b'][q%2],.6),(5.0,Y0-5.6+(q%2)*.5,.3+.36*(q//2)),(0,0,.1*q),bev=.03) for q in range(4)];text('할부 없는 동네' if v else '힘내자',.9,w,(0,Y0-6,.008),(0,0,math.pi),ext=.001)
        for q in range(3):old(Y0+8-q*8,q+1+v);bpy.context.view_layer.update()
        for o in [x for x in bpy.data.objects if x.name.startswith('old') and x.parent is None][-3:]:o.location.x=11.5;o.location.z=2.2
    if tier==1:
        if v==0:shop(Y0+9.3,0);shop(Y0+4,1);hanok(Y0-1.8);shop(Y0-7.6,3)
        else:hanok(Y0+8.8);shop(Y0+3,4);shop(Y0-2.3,5);hanok(Y0-8.2)
        vend(Y0-11.4 if v==0 else Y0+5.9);scooter(Y0+1.9);scooter(Y0-5.2,'#ff8f6b');flags(Y0+6);flags(Y0-6)
        for y in(11,-1):pole_(Y0+y)
        text('천천히' if v else '학교앞',1.25,w,(-1.45,Y0+3,.008),(0,0,math.pi),ext=.001).scale=(.8,1.9,1)
    if tier==2:
        podium(Y0+7.8,v*2);podium(Y0-.2,v*2+1);hg=grp('hedge')
        for k in range(8):bushv(hg,5.6,Y0-4.8-k*.95,.55,.5)
        apt(15,Y0+5,f'{101+v*2}동',['#ff8f6b','#3b82d6'][v],v);apt(17,Y0-9,f'{102+v*2}동',['#4fb08a','#f2a81d'][v],v+2,fl=13);parked(Y0+4,'#f0442e');parked(Y0-4.5,'#eef1f4');parked(Y0-11,'#2f7de1')
        for k in range(8):cube(.42,2.4,.012,w,(-2.45+k*.7,Y0-10,.006),bev=0)
    if tier==3:
        tower(5.9,Y0+6.2,v*2,10,9,[30,40][v]);tower(5.9,Y0-5.8,v*2+1,10,9,[44,26][v]);parked(Y0+3.9,'#1d1d2b');parked(Y0-3.9,'#ffc53a')
        for k in range(8):cube(.42,2.4,.012,w,(-2.45+k*.7,Y0-10,.006),bev=0)
    for x,y in((1.5,2),(-1.2,-8)):
        cyl(.42,.012,mat('mh','#8d8a94',.45,metal=.2),(x,Y0+y,.006),seg=24);[cyl(.36-.1*q,.016,mat('mh'+str(q%2),['#77747f','#9a97a1'][q%2],.45,metal=.2),(x,Y0+y,.007+q*.001),seg=24) for q in range(3)]
def main(tier,out,tex=2048,spp=64,gpu=False,only=None):
    os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);town.HI=False;MC.clear();town.rnd.seed(7+tier);sun=world();sun.data.angle=.03;s=S();TL=[]
    for v in(0,1):
        b=set(bpy.data.objects);tile(tier,v,-L*v);bpy.context.view_layer.update();TL.append([o for o in bpy.data.objects if o not in b])
    # 나뭇잎 그림자를 드리울 덩어리(굽기에만 쓴다)와 이웃 칸
    sh=[];lf=mat('fol','#ffb7cf',.8)
    for v in(0,1,-1,2):
        for y in TREES:
            for a in range(7):q=a*1.05;sh.append(sph(.72 if a<6 else .95,lf,(3.85+(math.cos(q)*.85 if a<6 else 0),y-L*v+(math.sin(q)*.85 if a<6 else 0),2.75+.25*(a%2)+(.35 if a==6 else 0)),(1,1,.85)))
    def kind(m):
        p=m.node_tree.nodes['Principled BSDF']
        if p.inputs['Emission Strength'].default_value>=.5:return'glow'
        if m.name.startswith('glass'):return'glass'
    parts=[]
    for v,Lq in enumerate(TL):
        G={'glow':[],'glass':[],'tex':[],'vert':[]}
        for o in Lq:
            if o.type!='MESH':continue
            m=o.material_slots[0].material;k=kind(m);d=o.dimensions;a=sorted(d)
            if not k:k='tex' if o.data.name.startswith('cube') and a[1]>.42 and a[2]>.8 else 'vert'
            G[k].append(o)
        R={}
        for k,Q in G.items():
            if not Q:continue
            for o in Q:
                mt=o.material_slots[0].material;o.data=o.data.copy();mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw;o.material_slots[0].link='DATA';o.data.materials[0]=mt
            bpy.ops.object.select_all(action='DESELECT')
            for o in Q:o.select_set(True)
            bpy.context.view_layer.objects.active=Q[0];bpy.ops.object.join();o=bpy.context.object;o.name=f't{tier}{"AB"[v]}_{k}'
            # 무늬는 물체 좌표로 그리므로, 합친 뒤에는 칸의 원점이 기준이 된다
            s.cursor.location=(0,-L*v,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR');bpy.ops.object.transform_apply(location=False,rotation=True,scale=True);R[k]=o
            if k in('tex','vert'):
                b=bmesh.new();b.from_mesh(o.data);dl=[f for f in b.faces if (f.normal.z<-.9 and f.calc_center_median().z<.3) or (f.normal.x>.8 and f.calc_center_median().x>6.5)];bmesh.ops.delete(b,geom=dl,context='FACES');b.to_mesh(o.data);b.free()
        parts.append(R)
    nb=[]
    for v,R in enumerate(parts):
        for o in R.values():
            n=o.copy();col().objects.link(n);n.location.y+=2*L if v else -2*L;nb.append(n)
    s.render.engine='CYCLES';c=s.cycles;c.samples=spp;c.max_bounces=4;c.diffuse_bounces=3;c.sample_clamp_indirect=3;c.use_adaptive_sampling=False
    if gpu:
        P=bpy.context.preferences.addons['cycles'].preferences
        for t in('OPTIX','CUDA','HIP','ONEAPI'):
            try:P.compute_device_type=t;P.get_devices();D=[d for d in P.devices if d.type==t]
            except Exception:continue
            if D:
                for d in P.devices:d.use=d.type==t
                c.device='GPU';print('GPU',t,[d.name for d in D]);break
    bk=s.render.bake;bk.use_pass_direct=bk.use_pass_indirect=bk.use_pass_color=True;bk.margin=6;rep=[]
    for v,R in enumerate(parts):
        o=R['vert'];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;me=o.data;at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');me.color_attributes.active_color=at;bk.target='VERTEX_COLORS';t=time.time();bpy.ops.object.bake(type='DIFFUSE');tv=time.time()-t
        # 튀는 점을 누르려고 같은 면 안에서 살짝 고른다
        n=len(me.loops);x=np.empty(n*4,np.float32);at=me.color_attributes['Col'];at.data.foreach_get('color',x);x=x.reshape(-1,4);
        # 다른 물건에 모서리가 묻힌 가는 기둥은 새카맣게 구워지므로 바닥값을 둔다
        al=np.zeros((n,3),np.float32);ms=[(np.array(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]),.62 if m.name.startswith(('trim','gold','bark2')) else .3) for m in me.materials]
        for p in me.polygons:c_,k_=ms[p.material_index];al[p.loop_start:p.loop_start+p.loop_total]=c_*k_*(.8+.3*p.normal.z-.25*p.normal.x)
        x[:,:3]=np.maximum(x[:,:3],al/1.36*1.0);x[:,:3]=tone(x[:,:3]);x[:,3]=1;at.data.foreach_set('color',x.ravel())
        o=R['tex'];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');t=time.time()
        if not o.data.uv_layers:o.data.uv_layers.new(name='UV')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0012,area_weight=0,margin_method='FRACTION');bpy.ops.object.mode_set(mode='OBJECT');tu=time.time()-t
        im=bpy.data.images.new(o.name,tex,tex,float_buffer=True);im.colorspace_settings.name='Linear Rec.709'
        for sl in o.material_slots:
            N=sl.material.node_tree;q=N.nodes.new('ShaderNodeTexImage');q.image=im;q.name='BK'
            for z in N.nodes:z.select=False
            q.select=True;N.nodes.active=q
        bk.target='IMAGE_TEXTURES';t=time.time();bpy.ops.object.bake(type='DIFFUSE');ti=time.time()-t;x=np.empty(tex*tex*4,np.float32);im.pixels.foreach_get(x);np.save(f'{out}/{o.name}.npy',x.reshape(tex,tex,4)[::-1,:,:3].astype(np.float16))
        for sl in o.material_slots:
            N=sl.material.node_tree;N.nodes.remove(N.nodes['BK'])
        rep.append((o.name,{k:len(r.data.polygons) for k,r in R.items()},'v%.0f uv%.0f t%.0f'%(tv,tu,ti)));print(rep[-1],flush=True)
    for o in nb+sh:bpy.data.objects.remove(o)
    EX={}
    for R in parts:
        for k,o in R.items():
            me=o.data;n=len(me.loops)
            if k=='glow' or k=='glass':
                at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');cc=np.ones((n,4),np.float32);ms=[np.array(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:]) for m in me.materials]
                for p in me.polygons:cc[p.loop_start:p.loop_start+p.loop_total]=ms[p.material_index]
                at.data.foreach_set('color',cc.ravel())
            if k not in EX:
                m=bpy.data.materials.new('T_'+k);m.use_nodes=True
                if k!='tex':vn=m.node_tree.nodes.new('ShaderNodeVertexColor');vn.layer_name='Col';m.node_tree.links.new(vn.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
                EX[k]=m
            me.materials.clear();me.materials.append(EX[k]);me.polygons.foreach_set('material_index',[0]*len(me.polygons));o.location=(0,0,0)
    bpy.data.objects.remove(sun)
    bpy.ops.export_scene.gltf(filepath=f'{out}/t{tier}.glb',export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
def tone(a):
    # 밝은 곳이 하얗게 날아가지 않게 살짝 누른다
    a=np.maximum(a,0)*1.36;p=a.max(-1,keepdims=True);k=.76;q=np.where(p>k,1-(1-k)**2/(p+1-2*k),p);return a*q/np.maximum(p,1e-5)
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];main(int(a[0]),a[1],int(a[2]) if len(a)>2 else 2048,int(a[3]) if len(a)>3 else 64,'GPU' in a)
