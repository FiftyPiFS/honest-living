import os
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT)
os.makedirs('site', exist_ok=True)
import re
src=open(ROOT+'/post.py').read().split("wh=sys.argv")[0]; exec(src)
def lift(im,g): return np.power(np.clip(im,0,1),g)
def rd(p): return cv2.imread(p,-1).astype(np.float32)/65535
def ax(p,sh): a=rd(p)[...,:3]; return cv2.resize(a,(sh[1],sh[0]),interpolation=cv2.INTER_LINEAR) if a.shape[:2]!=sh[:2] else a
def fg(name,im,m,k=.8):
    if not (np.clip(m,0,1)*255+.5).astype(np.uint8).any(): return print(name,'has nothing in it, so it was not written')
    web(f'site/{name}.webp',np.dstack([np.clip(im*k,0,1),np.clip(m,0,1)]),88)
def meet(q,n=90):
    """a strip whose two ends are blended into each other, because the grain in the rock doesn't come round again"""
    p=q.copy(); p[...,:3]*=p[...,3:]; k=(.5*(1-np.arange(n,dtype=np.float32)/n))[None,:,None]; l,r=p[:,:n].copy(),p[:,::-1][:,:n].copy(); p[:,:n]=l*(1-k)+r*k; p[:,::-1][:,:n]=r*(1-k)+l*k; p[...,:3]/=np.maximum(p[...,3:],1e-4); return p
def go(wh):
    if 'market' in wh:   # post.py makes the main pictures
        im=rd('out/market.png')[...,:3]; d=ax('out/market_aux.png',im.shape)[...,2]*45; states('market',lambda z:fin(fog(fog(lift(z,.76),d,(.17,.27,.24),17,34,.46),d,(.27,.23,.18),9.5,17,.12),sat=1.02),im)
    if 'edge' in wh:     # post.py makes the main pictures
        states('edge',lambda z:fin(lift(z,.84)),rd('out/edge_on.png')[...,:3]); x0,y0,x1,y1=json.load(open('out/edge_rail.state.json'))['box']; web('site/edge_rail.webp',np.dstack([cv2.imread('site/edge_near_on.webp')[y0:y1,x0:x1].astype(np.float32)/255,rd('out/edge_rail.png')[...,3]]),88)
    if 'falls' in wh:
        for k,g,fc,fs in (('night',.70,(.20,.34,.56),.50),('dusk',.88,(.86,.52,.50),.34)):
            im=rd(f'out/falls_{k}.png')[...,:3]; a=ax('out/falls_aux.png',im.shape); d=a[...,2]*45; im=lift(im,g); far=np.where(d>44,0,d); im=fog(im,far,fc,20,44,fs); im=fin(im,sat=1.15)
            web(f'site/falls_{k}.webp',im); fg(f'falls_{k}_near',im,a[...,1],1); fg(f'falls_{k}_fg',im,a[...,0])
    if 'harbour' in wh:
        im=rd('out/harbour.png')[...,:3]; a=ax('out/harbour_aux.png',im.shape); d=ax('out/harbour_d.png',im.shape)[...,2]*200; near=np.where(d<175,d,0); im=fog(lift(im,.84),near,(.80,.72,.78),28,150,.52); im=fin(im,sat=1.12); web('site/harbour.webp',im); fg('harbour_fg',im,a[...,0])
        web('site/harbour_mid.webp',np.dstack([im,np.clip((78-d)/4,0,1)]),84); web('site/harbour_near.webp',np.dstack([im,np.clip((21-d)/1.5,0,1)]),86)
        # the tram stop: only what it changes, its shadow included, with everything else see-through
        t=rd('out/harbour_tram.png')[...,:3]; t=fin(fog(lift(t,.84),near,(.80,.72,.78),28,150,.52),sat=1.12); c=cv2.GaussianBlur(np.abs(t-im).max(2),(0,0),2.5); h,w=c.shape; hit=(c>.035).astype(np.uint8); hit[:,int(w*.17):]=0; hit[:int(h*.55)]=0; hit[int(h*.86):]=0
        n,lab,st,_=cv2.connectedComponentsWithStats(hit); big=lab==1+st[1:,4].argmax(); m=cv2.GaussianBlur(cv2.dilate(big.astype(np.float32),np.ones((7,7))),(0,0),2); web('site/harbour_tram.webp',np.dstack([t,m]),88)
    if 'rock' in wh:
        im=rd('out/rock.png')[...,:3]; a=ax('out/rock_aux.png',im.shape); im=fin(lift(im,.90),sat=1.08); web('site/rock.webp',im); fg('rock_fg',im,a[...,0]); states('rock',lambda z:fin(lift(z,.90),sat=1.08),rd('out/rock.png')[...,:3]); cv2.imwrite('site/rock_mid.webp',np.dstack([cv2.imread('site/rock.webp'),(np.clip((44.6-a[...,2]*45)/3,0,1)*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,86])
    for n,g in (('ship',.92),('truck',.86)):
        if n in wh:
            q=rd(f'out/{n}.png'); a=ax(f'out/{n}_aux.png',q.shape); al=q[...,3]; im=q[...,:3]; bg=np.array((.75,.7,.55) if n=='ship' else (.5,.35,.2),np.float32); im=im*al[...,None]+bg*(1-al[...,None])*.6
            im=fin(lift(im,g),sat=1.1); web(f'site/{n}.webp',np.dstack([im,al]),88); fg(f'{n}_fg',im,a[...,0]*al)
            if n=='truck':   # the ice on the brake: what it changes, in colour or in how much shows through
                x0,y0,x1,y1=json.load(open('out/truck_brakeice.state.json'))['box']; r=rd('out/truck_brakeice.png'); q2=q.copy(); q2[y0:y0+r.shape[0],x0:x0+r.shape[1]]=r; al2=q2[...,3]; t=fin(lift(q2[...,:3]*al2[...,None]+bg*(1-al2[...,None])*.6,g),sat=1.1); d=cv2.GaussianBlur(np.maximum(np.abs(t-im).max(2),np.abs(al2-al)),(0,0),1.2); m=cv2.GaussianBlur(cv2.dilate(np.clip((d-.022)/.03,0,1),np.ones((3,3))),(0,0),1); s_=(slice(y0,y1),slice(x0,x1)); web('site/truck_brakeice.webp',np.dstack([t,m*al2])[s_],88)
    if 'strips' in wh:
        q=rd('out/truck_far.png'); a=ax('out/truck_far_aux.png',q.shape); d=a[...,2]*300; m=q[...,3]>.01; lo,hi=np.percentile(d[m],[3,97]); im=fog(lift(q[...,:3],.9),d,(.62,.38,.52),lo+(hi-lo)*.1,hi,.34); w=np.linspace(0,1,q.shape[0],dtype=np.float32)[:,None,None]; web('site/truck_far.webp',meet(np.dstack([np.clip(im,0,1),q[...,3]]),50),80)
        q=rd('out/truck_near.png'); q=meet(q); web('site/truck_near.webp',np.dstack([lift(q[...,:3],.9),q[...,3]]),82)

import math
CAMS={'std':((0,-11.5,2.9),(0,3,1.75),33),'hi':((0,-11.5,3.0),(0,3,2.35),31),'ter':((0,-11.5,2.9),(0,3,2.15),33),'bel':((0,-11.5,2.9),(0,3,2.35),31)}
def worldy(d,c):
    p,t,l=CAMS[c]; h,w=d.shape; f=np.array(t,float)-np.array(p); f/=np.linalg.norm(f); r=np.cross(f,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,f)
    x=(np.arange(w)+.5-w/2)/w*36/l; y=-(np.arange(h)+.5-h/2)/w*36/l; X,Y=np.meshgrid(x,y); D=np.stack([f[i]+X*r[i]+Y*u[i] for i in range(3)],-1); D/=np.linalg.norm(D,axis=-1,keepdims=True); return p[1]+d*D[...,1], p[2]+d*D[...,2]
NEW={'cistern':('std',7,.72,1.05,((.12,.26,.26),16,30,.35)),'hock':('std',2.56,.80,1.08,None),'coldstore':('std',3.7,.92,1.08,None),'dome':('hi',None,.80,1.12,None),'terraces':('ter',3.97,.90,1.12,((.80,.56,.62),20,44,.30)),'clink':('std',4.1,.76,1.06,None),'hall':('hi',3.02,.90,1.1,None),'clocks':('hi',5.35,.80,1.12,None),'drill':('hi',None,.74,1.12,None),'belfry':('bel',5.7,.82,1.12,None)}
def new(k):
    c,Y0,g,sat,fg_=NEW[k]; c='std' if k=='drill' else c; im=rd(f'out/{k}.png')[...,:3]; a=ax(f'out/{k}_aux.png',im.shape); d=a[...,2]*45; im=lift(im,g)
    if fg_: im=fog(im,np.where(d>44.5,0,d),*fg_)
    im=fin(im,sat=sat); web(f'site/{k}.webp',im,84); fg(f'{k}_fg',im,a[...,0])
    if Y0:
        y,z=worldy(d,c); sky=d>44.5; m=np.where(sky,0,np.clip((Y0-y)/.12+.5,0,1)); web(f'site/{k}_mid.webp',np.dstack([im,m]),84)
    states(k,lambda z:fin(fog(lift(z,g),np.where(d>44.5,0,d),*fg_) if fg_ else lift(z,g),sat=sat),rd(f'out/{k}.png')[...,:3])
    if k=='clink':  # with the cells open, people in them are no longer behind bars
        im=rd('out/clink.png')[...,:3].copy(); r=rd('out/clink_open.png')[...,:3]; im[280:280+r.shape[0],200:200+r.shape[1]]=r; im=fin(lift(im,g),sat=sat); y,z=worldy(ax('out/clink_open_aux.png',im.shape)[...,2]*45,c); web('site/clink_mid_open.webp',np.dstack([im,np.clip((Y0-y)/.12+.5,0,1)]),84)
    if k=='hock':   # the green ring: only what it changes, with everything else see-through
        t=fin(lift(rd('out/hock_ring.png')[...,:3],g),sat=sat); c=cv2.GaussianBlur(np.abs(t-im).max(2),(0,0),1); h,w=c.shape; hit=(c>.03).astype(np.uint8); hit[:,:int(w*.562)]=0; hit[:,int(w*.583):]=0; hit[:int(h*.55)]=0; hit[int(h*.6):]=0
        m=cv2.GaussianBlur(cv2.dilate(hit.astype(np.float32),np.ones((5,5))),(0,0),1.2); web('site/hock_ring.webp',np.dstack([t,m]),88)
import json,glob
def states(room,grade,main):
    """the small pictures of things that change. grade turns a whole linear picture into a finished one. main is the linear picture"""
    todo=[json.load(open(p)) for p in glob.glob(f'out/{room}_*.state.json')]; done={None:(main,grade(main))}
    for q in sorted(todo,key=lambda q:q['on'] is not None):
        x0,y0,x1,y1=q['box']; r=rd(f"out/{room}_{q['name']}.png"); im,was=done[q['on'] if q['kind']=='state' else None]; im=im.copy(); at_=(slice(y0,y0+r.shape[0]),slice(x0,x0+r.shape[1])); c=r[...,:3]
        if q['kind']=='layer':   # colour bled outwards, so that the edges stay clean when it moves
            a=r[...,3]; w=(a>.6).astype(np.float32); n=cv2.GaussianBlur(w,(0,0),4)[...,None]; bled=cv2.GaussianBlur(c*w[...,None],(0,0),4)/np.maximum(n,1e-4); im[at_]=np.where(w[...,None]>0,c,np.where(n>1e-4,bled,c)); out=grade(im)[at_]
        elif q['kind']=='cover': out=was[at_]; a=r[...,3]   # the main picture's own colours, in the shape of these things
        else:
            im[at_]=c; t=grade(im); done[q['name']]=(im,t); out=t[at_]; d=cv2.GaussianBlur(np.abs(t-was).max(2)[at_],(0,0),1.2); a=cv2.GaussianBlur(cv2.dilate(np.clip((d-.022)/.03,0,1),np.ones((5,5))),(0,0),1.5)
            h,w=a.shape; e=np.minimum(np.minimum(np.arange(w),np.arange(w)[::-1])[None],np.minimum(np.arange(h),np.arange(h)[::-1])[:,None]); a=a*np.clip(e/8,0,1)
        web(f"site/{room}_{q['name']}.webp",np.dstack([out,a]),88); print(room,q['name'],q['box'])
def reel(k,x,y,w,h,g,sat):
    for i in range(5):
        base=rd(f'out/{k}.png')[...,:3].copy(); r=rd(f'out/{k}_r{i}.png')[...,:3]; base[y:y+h,x:x+w]=r[:h,:w]; im=fin(lift(base,g),sat=sat)[y:y+h,x:x+w]; web(f'site/{k}_r{i}.webp',im,80)
for q in sys.argv[1:]:
    if q in NEW: new(q)
    elif q=='gears':
        for i in range(8): g=rd(f'out/gear{i}.png'); im=lift(g[...,:3],.8); im=im.mean(2,keepdims=True)+(im-im.mean(2,keepdims=True))*1.12; web(f'site/gear{i}.webp',np.dstack([np.clip(im,0,1),g[...,3]]),84)
    elif q=='title': t=rd('out/title.png'); web('site/title.webp',np.dstack([np.clip(fin(lift(t[...,:3],.80),sat=1.12),0,1),t[...,3]]),88)
    elif q=='reel_drill': reel('drill',560,0,740,780,.74,1.12)
if __name__=='__main__': go(sys.argv[1:])
