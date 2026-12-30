"""도트 엔진. REIN SLOTS의 tools/monsters.py에서 크기를 자유롭게 바꿔 쓰도록 떼어 냈다.
덩어리마다 가장자리에서 부풀린 높이로 빛을 계산하고, 색은 6단계 띠에서만 고른다."""
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
S=144; Y,X=np.mgrid[0:S,0:S].astype(float); INK=(24,10,34); W=(255,255,255)
hx=lambda s:[tuple(int(c[i:i+2],16) for i in(0,2,4)) for c in s.split()]
RM=dict(
 grn=hx('123848 1a6050 2c9450 62c848 b4ec58 f0ffb0'), red=hx('3c1040 701848 b42848 ec4c4c ff8c5c ffd098'), org=hx('4c1838 8c2c30 cc5420 f48c28 ffc048 fff098'),
 pur=hx('1c1444 382068 6034a0 9458d8 c890f8 f4d0ff'), blu=hx('141c54 1c3c8c 2470c8 40a8f0 88dcff e4fcff'), ice=hx('2c3c84 4870b8 74a8e0 a8d8f8 d8f4ff ffffff'),
 pnk=hx('4c1850 8c2c70 cc4c8c f880a8 ffb8c4 fff0e0'), wht=hx('3c3468 6c64a0 a4a0d0 d8d8f0 f8f8ff ffffff'), crm=hx('5c3048 986058 d09c70 f0d098 fff0c8 ffffff'),
 brn=hx('2c1430 502030 843c30 b8683c e0a058 ffdc94'), gry=hx('1c1c3c 34385c 58648c 8c9cbc c4d4e4 ffffff'), gld=hx('582430 98481c d88818 fcc42c ffec74 fffcd0'),
 blk=hx('0c0820 18143c 2c2858 484884 7878b4 b8b8e0'), tea=hx('10284c 145468 1c8c88 38c8a8 88f0c0 e4ffe8'), lav=hx('30082c 64102c b82018 f45818 ffb430 fff8a0'), nit=hx('100c2c 1c1850 302c80 5048b8 8078e8 c8c0ff'),
 skn=hx('6c2c40 a85048 e08c64 ffc89c ffe4c4 fff8ec'), olv=hx('1c2840 344838 5c7838 8ca844 c4d864 f4f8a8'), bun=hx('48203c 80402c b86c30 e4a044 fccc6c fff0b0'), choc=hx('200c24 3c1828 5c2828 84402c b0643c dc9c60'))
def spl(P,n=10,closed=True):
    P=[np.array(p,float) for p in P]; N=len(P); o=[]
    for i in range(N if closed else N-1):
        g=lambda k:P[k%N] if closed else P[max(0,min(N-1,k))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.linspace(0,1,n,endpoint=False): o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o+([] if closed else [tuple(P[-1])])
def poly(*P): i=Image.new('1',(S,S)); ImageDraw.Draw(i).polygon([tuple(p) for p in P],fill=1); return np.array(i)
def blob(*P): return poly(*spl(P))
def ell(x,y,a,b=None,r=0):
    b=b or a; c,s=np.cos(r),np.sin(r); u=(X-x)*c+(Y-y)*s; v=-(X-x)*s+(Y-y)*c; return (u/a)**2+(v/b)**2<=1
def stroke(P,w0,w1=None):
    w1=w0 if w1 is None else w1; L=sum(np.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(P,P[1:])); q=spl(P,max(14,int(L/len(P)*2.5)),False); m=np.zeros((S,S),bool)
    for i,(x,y) in enumerate(q): r=w0+(w1-w0)*i/max(1,len(q)-1); m|=(X-x)**2+(Y-y)**2<=max(.35,r)**2
    return m
def box(x0,y0,x1,y1): return (X>=x0)&(X<=x1)&(Y>=y0)&(Y<=y1)
def rbox(x0,y0,x1,y1,r=2):
    m=box(x0,y0,x1,y1); dx=np.minimum(X-x0,x1-X); dy=np.minimum(Y-y0,y1-Y); return m&(dx+dy>=r)
def star(cx,cy,R,r,n=5,rot=-90):
    return poly(*[(cx+(R if i%2==0 else r)*np.cos(np.radians(rot+i*180/n)),cy+(R if i%2==0 else r)*np.sin(np.radians(rot+i*180/n))) for i in range(n*2)])
class M:
    def __init__(s,w=48,h=None): s.w=w; s.h=h or w; s.c=np.zeros((S,S,3)); s.a=np.zeros((S,S),bool)
    def part(s,m,ramp,R=7,lt=0,line=True):
        r=RM[ramp] if isinstance(ramp,str) else ramp; m=m&(X>=1)&(X<=s.w-2)&(Y>=1)&(Y<=s.h-2)
        if line: o=edt(~m)<=1.01; o&=~m&s.a; s.c[o]=r[0]
        d=edt(np.pad(m,1))[1:-1,1:-1]; t=np.clip(d/R,0,1); h=np.sqrt(1-(1-t)**2)*R; h=gf(np.where(m,h,0),1); gy,gx=np.gradient(h); n=np.sqrt(gx**2+gy**2+1); l=(gx*.52+gy*.66+.62)/n
        l=np.clip(l*.92+lt,0,1); i=np.digitize(l,(.10,.34,.60,.84,.965)); i=np.where(m&(i==0)&(l>.02),1,i)
        for k in range(6): s.c[m&(i==k)]=r[k]
        s.a|=m; return s
    def fill(s,m,c,only=True): m=m&s.a if only else m&(X<s.w)&(Y<s.h); s.c[m]=c; s.a|=m; return s
    def px(s,c,*P):
        for x,y in P:
            if 0<=x<s.w and 0<=y<s.h: s.c[int(y),int(x)]=c; s.a[int(y),int(x)]=True
        return s
    def eye(s,x,y,w=2.6,h=3.6,c=(90,40,120),glow=None): # 짙은 테, 색 눈동자, 큰 빛
        s.fill(ell(x,y,w,h),INK)
        if glow: s.fill(ell(x,y,w-.8,h-.8),glow); s.fill(ell(x-.4,y,.7,h*.6),INK)
        else:
            s.fill(ell(x,y+h*.4,w*.66,h*.45),c); s.px(W,(x-w*.4,y-h*.4)); 
            if w>=2.5: s.px(W,(x-w*.4+1,y-h*.4),(x-w*.4,y-h*.4+1))
        return s
    def eyes(s,x0,x1,y,**k): return s.eye(x0,y,**k).eye(x1,y,**k)
    def out(s,line=True):
        w,h=s.w,s.h; a=s.a.copy(); a[h:]=0; a[:,w:]=0
        p=np.pad(a,1); n=p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]; o=n&~a; img=np.zeros((S,S,4),np.uint8); img[...,:3]=np.clip(s.c,0,255); img[a,3]=255
        if line:
            for y,x in zip(*np.where(o[:h,:w])):
                up=y>0 and a[y-1,x]; lf=x>0 and a[y,x-1]; dn=a[y+1,x]; rt=a[y,x+1]
                if (dn or rt) and not(up or lf): q=s.c[y+1,x] if dn else s.c[y,x+1]; img[y,x]=(*(q*.38+np.array(INK)*.62).astype(int),255)
                else: img[y,x]=(*INK,255)
        return img[:h,:w]
def ascii(rows,pal,w=16): # 작은 아이콘: 글자 하나가 점 하나
    h=len(rows); im=np.zeros((w,w,4),np.uint8); oy=(w-h)//2; ox=(w-max(map(len,rows)))//2
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch in pal: im[oy+j,ox+i]=(*pal[ch],255)
    return im
class Sheet:
    def __init__(s,cell): s.cell=cell; s.d={}
    def __call__(s,f,name=None): s.d[name or f.__name__.lstrip('_')]=f; return f
    def add(s,name,im): s.d[name]=im
    def save(s,path,cols=16):
        n=len(s.d); c=s.cell; r=-(-n//cols); sh=Image.new('RGBA',(min(n,cols)*c,r*c))
        for i,(k,f) in enumerate(s.d.items()):
            if callable(f): m=M(c); f(m); im=m.out()
            else: im=f
            im=im if isinstance(im,Image.Image) else Image.fromarray(im); sh.paste(im,((i%cols)*c,i//cols*c))
        q=sh.quantize(255,method=Image.Quantize.FASTOCTREE,dither=0) if False else sh
        q.save(path,optimize=True); return list(s.d)
def preview(path,out,k=3,bg=(60,50,90,255)):
    i=Image.open(path).convert('RGBA'); b=Image.new('RGBA',i.size,bg); b.alpha_composite(i); b.resize((b.width*k,b.height*k),0).convert('RGB').save(out)
