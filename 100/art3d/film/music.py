# 오프닝 음악과 효과음: 모두 코드로 만든 소리라 저작권 걱정이 없다.  python music.py out.wav
import numpy as np,wave,sys
SR=44100;B=60/128;F=lambda s:round(s*30)/30
LEN=[('a',3.3),('b',3.3),('c',1.5),('d',1.7),('e',1.5),('f',2.3),('g',2.2),('h',3.1)]+[(f'i{k}',(3 if k==6 else 2)*B) for k in range(1,7)]+[('j',4.4)]
T={};t=0
for n,l in LEN:T[n]=t;t+=F(l)
N=int((t+.05)*SR);L_=np.zeros(N);R_=np.zeros(N);rng=np.random.default_rng(3);mid=lambda m:440*2**((m-69)/12)
def put(x,at,g=1,pan=0):
    i=int(at*SR)
    if i>=N:return
    x=x[:N-i];L_[i:i+len(x)]+=x*g*(1-max(0,pan));R_[i:i+len(x)]+=x*g*(1+min(0,pan))
tt=lambda d:np.arange(int(d*SR))/SR
def env(x,a=.005,r=.05):
    n=len(x);e=np.ones(n);k=min(n,int(a*SR));e[:k]=np.linspace(0,1,k);k=min(n,int(r*SR));e[-k:]*=np.linspace(1,0,k);return x*e
def lp(x,fc):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def hp(x,fc):return x-lp(x,fc)
def piano(m,d=1.6):
    u=tt(d);f=mid(m);return env(sum(np.sin(2*np.pi*f*k*u*(1+.0004*k*k))*np.exp(-u*(2.2+k*1.1))/k**1.5 for k in range(1,7)),.003,.1)
def pad(ms,d):
    u=tt(d);x=sum(np.sin(2*np.pi*mid(m)*u*c+p) for m in ms for c,p in((1,0),(1.004,1),(.997,2)))/len(ms)/3;return env(x,.5,.5)
def heart(g=1):
    u=tt(.28);x=np.sin(2*np.pi*(52*u+18*(1-np.exp(-u*30))/30))*np.exp(-u*14);return env(x*g,.004,.03)
def noise(d):return rng.standard_normal(int(d*SR))
def whoosh(d,up=True):
    u=tt(d);n=noise(d);a=hp(lp(n,900),200);b=hp(lp(n,7000),1800);k=u/d if up else 1-u/d;return env((a*(1-k)+b*k)*k**2*.5,.01,.03)
def boom():
    u=tt(1.1);return env(np.sin(2*np.pi*(38*u+60*(1-np.exp(-u*9))/9))*np.exp(-u*3.2)+lp(noise(1.1),300)*np.exp(-u*9)*.9,.002,.2)
def bell(m,d=2.2):
    u=tt(d);f=mid(m);return env(sum(a*np.sin(2*np.pi*f*k*u)*np.exp(-u*q) for k,a,q in((1,1,1.6),(2.76,.5,2.6),(5.4,.25,4),(8.9,.12,7))),.002,.2)
# 1 마지막 밤과 세 가지 후회
end=T['f']+1.75
for i,(ch) in enumerate([(45,52,57,60),(41,48,57,60),(43,50,55,59),(40,47,56,59)]):
    d=end/4+.5;put(pad(ch,d),i*end/4,.16)
for i,m in enumerate([76,72,69,71,72,64,69,68]):put(piano(m,2.2),.75+i*.82,.17,.25*(-1)**i)
k=.5
while k<T['f']+1.6:
    g=.55 if k<T['c'] else .8;put(heart(),k,g);put(heart(),k+.19,g*.65);k+=1.02 if k<T['f'] else .62
wind=lp(noise(end),500);wind=hp(wind,120)*(.6+.4*np.sin(tt(end)*1.7));put(env(wind,.6,.4),0,.12)
for n in'cde':put(boom(),T[n],.42);put(whoosh(.28),T[n]-.28,.35)
for n,m in zip('cde',(64,60,57)):put(piano(m,2),T[n]+.1,.28);put(piano(m+12,2),T[n]+.1,.14)
put(boom(),T['f']+1.7,.55)
# 2 되감기: 거꾸로 감기는 소리와 빨라지는 초침
g0=T['g'];d=T['h']+.9-g0;u=tt(d);sw=np.sin(2*np.pi*np.cumsum(120*2**(u/d*3.3))/SR)*(.4+.6*(np.sin(2*np.pi*np.cumsum(9+16*u/d)/SR)>0));put(env(sw*(u/d)**1.3,.05,.02),g0,.15);put(whoosh(d),g0,.75)
for r in range(5):
    x=piano([76,72,69,64,60][r],.9)[::-1];put(x,g0+r*.38,.22)
k=g0;st=.24
while k<T['h']+.86:
    c=hp(noise(.02),2500)*np.exp(-tt(.02)*220);put(c,k,.55,.3 if int(k*9)%2 else -.3);k+=st;st=max(.055,st*.915)
# 3 서른 살: 종소리 하나
h=T['h']+.9
for m,q in((84,.2),(79,.13),(91,.08)):put(bell(m),h,q)
put(pad((60,67,72,76),2.2),h,.2);put(whoosh(.9),T['i1']-.9,.7)
for i in range(8):put(env(hp(noise(.07),1200)*np.exp(-tt(.07)*45),.001,.01),T['i1']-.94+i*.1175,.06+.03*i)
# 4 이번 생은 다르게 달린다
s0=T['i1'];nb=13
def kick():
    u=tt(.25);return env(np.sin(2*np.pi*(50*u+95*(1-np.exp(-u*35))/35))*np.exp(-u*13),.001,.03)
def clap():
    u=tt(.16);return env(hp(lp(noise(.16),6500),900)*(np.exp(-u*32)+.5*np.exp(-np.abs(u-.012)*400)),.001,.02)
hat=lambda:hp(noise(.04),7000)*np.exp(-tt(.04)*110)
def saw(m,d,fc=2600):
    u=tt(d);f=mid(m);return env(lp(sum(np.sin(2*np.pi*f*c*k*u)/k for k in range(1,10) for c in(1,1.005)),fc)*np.exp(-u*2.2),.004,.03)
def pluck(m,d=.3):
    u=tt(d);f=mid(m);return env((np.sin(2*np.pi*f*u)+.45*np.sign(np.sin(2*np.pi*f*u))*.5+.3*np.sin(4*np.pi*f*u))*np.exp(-u*9),.002,.03)
CH=[(48,(60,64,67)),(43,(59,62,67)),(45,(60,64,69)),(41,(60,65,69))];ME=[79,None,76,79,84,None,83,79, 79,None,74,79,83,None,86,83, 84,None,81,84,88,None,86,84, 89,88,86,84,86,88,91,None]
for b in range(nb+6):
    at=s0+b*B;bs,tr=CH[(b//4)%4] if b<12 else CH[0] if b>12 else CH[1];fin=b>=nb
    if b<nb or b%2==0:put(kick(),at,.85 if not fin else .6)
    if b%2==1 and b!=12:put(clap(),at,.34 if not fin else .22)
    for e in range(2):
        put(hat(),at+(e+.5)*B/1,.0 if e else .16,.3)
        put(saw(bs-12 if not e else bs,B/2*.95,700),at+e*B/2,.26)
        put(sum(saw(m,B/2*.8) for m in tr),at+e*B/2,.05 if e else .03,-.3)
        q=ME[(b*2+e)%len(ME)]
        if q and not fin:put(pluck(q),at+e*B/2,.2,.15)
put(boom(),s0,.6);put(bell(88,1.2),s0,.06)
# 장면 소리: 문, 점프, 동전, 우산
for m,x in((79,0),(84,.07),(88,.14)):put(pluck(m,.4),T['i2']+.62+x,.16)
u=tt(.25);put(env(np.sin(2*np.pi*(300*u+800*u*u)),.005,.05),T['i3']+.17,.13);put(env(np.sin(2*np.pi*(260*u+1500*u*u)),.005,.05),T['i5']+.1,.15)
for i in range(6):put(bell(88+i%3*2,.35),T['i4']+.1+i*.13,.07,.3*(-1)**i)
# 5 제목
j=T['j'];put(boom(),j,.8)
for m in(60,64,67,72,76,84):put(bell(m,4.4),j,.07)
put(pad((60,64,67,72),4.4),j,.3)
for i,m in enumerate((79,84,88,91)):put(pluck(m,.5),j+.95+i*.09,.15)
x=np.stack([L_,R_],1);nf=int(.45*SR);x[-nf:]*=np.linspace(1,0,nf)[:,None]
# 가벼운 울림
for dl,g in((.031,.14),(.067,.1),(.113,.07)):k=int(dl*SR);x[k:]+=x[:-k,::-1]*g
x=np.tanh(x*1.25);x*=.89/np.abs(x).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close();print('길이',round(t,2),{k:round(v,2) for k,v in T.items()})
for a in range(0,int(t),2):print(a,round(float(np.sqrt((x[a*SR:(a+2)*SR]**2).mean())),3),end=' | ')
