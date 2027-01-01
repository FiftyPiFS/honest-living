import os
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT)
os.makedirs('site', exist_ok=True)
# tileable cloud strips and skies, painted in numpy
import cv2,numpy as np
def noise(w,h,sx,sy,seed,oct=7,rough=.55):
    r=np.random.default_rng(seed); out=np.zeros((h,w),np.float32); a=1;t=0
    for o in range(oct):
        nx=max(2,round(sx*2**o)); ny=max(2,int(sy*2**o)+2); g=r.random((ny,nx)).astype(np.float32); g=np.hstack([g,g[:,:4],]); 
        g=np.hstack([g[:,nx-4 if nx>4 else 0:nx],g]) if 0 else g
        xs=(np.arange(w)/w*nx).astype(np.float32); ys=(np.arange(h)/h*(ny-1.001)).astype(np.float32)
        x0=xs.astype(int); y0=ys.astype(int); fx=xs-x0; fy=ys-y0; fx=fx*fx*(3-2*fx); fy=(fy*fy*(3-2*fy))[:,None]
        def s(yy): row=g[np.minimum(yy,ny-1)]; return row[:,x0]*(1-fx)+row[:,(x0+1)%nx]*fx
        out+=a*(s(y0)*(1-fy)+s(y0+1)*fy); t+=a; a*=rough
    return out/t
hx=lambda s:np.array([int(s[i:i+2],16) for i in(5,3,1)],np.float32)/255
def strip(name,w,h,sx,seed,top,lit,mid,dark,edge=.055,light=(-6,-14),q=86):
    n=noise(w,h,sx,sx*h/w*1.7,seed); y=np.linspace(0,1,h,dtype=np.float32)[:,None]
    big=noise(w,h,sx*.5,1.5,seed+9,3)
    d=n*1.15+(y-top)*1.5+(big-.5)*.5-.55; al=np.clip(d/edge,0,1)
    s=cv2.GaussianBlur(d,(0,0),5); sh=(np.roll(s,(-light[1]*0-9,light[0]),(0,1))-s); up=np.clip(.5-sh*5.5,0,1); body=np.clip(d*1.1,0,1)
    k=np.clip(up*.9+(.25-body*.45),0,1)[...,None]; col=np.where(k<.5,hx(dark)+(hx(mid)-hx(dark))*k*2,hx(mid)+(hx(lit)-hx(mid))*(k*2-1))
    im=np.dstack([col,al]); cv2.imwrite(f'site/{name}.webp',(np.clip(im,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def grad(name,w,h,stops,stars=0,aur=0,q=90):
    y=np.linspace(0,1,h); im=np.zeros((h,w,3),np.float32)
    for c in range(3): im[...,c]=np.interp(y,[p for p,_ in stops],[hx(k)[c] for _,k in stops])[:,None]
    r=np.random.default_rng(3)
    if aur:
        n=noise(w,h,5,1.2,5,5); x=np.linspace(0,1,w); 
        for k,(b,c) in enumerate((('.26','#5ff0c0'),('.34','#6fa8ff'))):
            cy=float(b)*h+60*np.sin(x*9+k*2)+34*np.sin(x*23+k); Y=np.arange(h)[:,None]; d=(cy[None,:]-Y); ray=.55+.45*noise(w,8,70,1,k+20,3)[4][None,:]; band=np.where(d>0,np.exp(-d/150),np.exp(d/16))*ray*(.35+n)*.5; im+=band[...,None]*hx(c)*.85
    for _ in range(stars):
        px,py=r.integers(4,w-4),int(r.random()**1.4*h*.62); b=r.random()**3; cv2.circle(im,(int(px),py),1 if b<.6 else 2,tuple(float(v) for v in (hx('#eaf2ff')*(.45+.55*b))),-1,cv2.LINE_AA)
    im+=r.normal(0,.004,(h,w,1)); cv2.imwrite(f'site/{name}.webp',(np.clip(im,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
grad('sky_truck',2100,1080,[(0,'#2c2658'),(.3,'#5a3f86'),(.55,'#b0608f'),(.8,'#ff9a72'),(1,'#ffc98a')])
grad('sky_ship',2100,1080,[(0,'#2f86b8'),(.32,'#62b7cf'),(.55,'#b9e2d6'),(.68,'#ffeec6'),(1,'#ffe0a8')])
strip('cloud_a',2800,760,4,11,.62,'#fff3e2','#e6cdb4','#9db4cb')
strip('cloud_b',3200,620,5,23,.50,'#fffaf0','#f2d9ba','#7f9fc0')
strip('cloud_c',3600,520,4,37,.42,'#fffdf8','#f6e0c4','#6f8fb6')
