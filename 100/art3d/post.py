# 마무리: 빛 번짐과 색
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
def grade(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255;l=np.clip((a.max(-1,keepdims=True)-.78)/.22,0,1)*a;s=a.shape[1]/576;b=sum(np.stack([gf(l[...,i],r*s) for i in range(3)],-1)*w for r,w in((5,.16),(18,.16)))
    a=1-(1-a)*(1-np.clip(b,0,1));m=a.mean(-1,keepdims=True);a=m+(a-m)*1.1;a=a+.06*np.sin((a-.5)*np.pi*2)*.5*np.array([1,1,.9]);a*=np.array([1.02,1.0,.985]);return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    for f in sys.argv[2:]:grade(Image.open(f)).resize((1080,1920),Image.LANCZOS).save(sys.argv[1]+f.split('/')[-1])
