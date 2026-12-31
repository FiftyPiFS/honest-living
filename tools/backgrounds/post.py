import os
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT)
os.makedirs('site', exist_ok=True)
import cv2,numpy as np,sys
def lin(p): return cv2.imread(p,-1)[:,:,:3].astype(np.float32)/65535
def fin(im,sh=1.0,sat=1.12):
    b=np.clip(im-.62,0,None); q=cv2.resize(b,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); g=cv2.GaussianBlur(q,(0,0),7)*.8+cv2.GaussianBlur(q,(0,0),26)*.9
    im=im+cv2.resize(g,(im.shape[1],im.shape[0]))*.75
    im=1-np.exp(-im*1.0)*(1-0) if False else im
    g=im.mean(2,keepdims=True); im=g+(im-g)*sat
    h,w=im.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); v=1-.30*np.clip(((y/h-.52)*1.7)**2+((x/w-.5)*1.15)**2-.15,0,1); im=im*v[...,None]
    n=np.random.default_rng(1).normal(0,.006,(h,w,1)).astype(np.float32); return np.clip(im+n,0,1)
def fog(im,d,col,a,b,s):
    t=np.clip((d-a)/(b-a),0,1)[...,None]*s; return im*(1-t)+np.array(col[::-1],np.float32)*t
def web(p,im,q=86): cv2.imwrite(p,(im*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def lift(im,g): return np.power(np.clip(im,0,1),g)
wh=sys.argv[1:]
if 'market' in wh:
    im=lin('out/market.png'); a=lin('out/market_aux.png'); d=a[...,2]*45; m=np.clip(a[...,1],0,1)
    im=lift(im,.76); im=fog(im,d,(.17,.27,.24),17,34,.46); im=fog(im,d,(.27,.23,.18),9.5,17,.12); im=fin(im,sat=1.02)
    web('site/market.webp',im); web('site/market_fg.webp',np.dstack([im*.82,m]),88); web('site/market_mid.webp',np.dstack([im,np.clip((21.95-d)/1.9,0,1)]),86)
if 'edge' in wh:
    a=lin('out/edge_aux.png'); r=a[...,2]; m=np.clip(a[...,1],0,1); near=np.clip((1-r)/(1-.36),0,1); near[r<.6]=1
    for k in ('off','on'):
        im=lin(f'out/edge_{k}.png'); im=lift(im,.86 if k=='off' else .84)
        sky=near<.5
        if k=='off':
            h,w=r.shape; x=np.arange(w,dtype=np.float32); f=1-.55*np.clip((x-1540)/120,0,1); im=im*np.where(near>.5,f[None,:],1)[...,None]
        im=fin(im)
        if k=='off': web('site/edge.webp',im); web('site/edge_fg.webp',np.dstack([im*.8,m]),88)
        web(f'site/edge_near_{k}.webp',np.dstack([im,near]),86)
