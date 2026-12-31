"""forty years of nobody coming to clean it: soot, damp, sludge, rubbish, repairs made of other rubbish"""
from lib import *
import lib
from mathutils import noise
Q=random.Random(77)
def nb(x,y,s=0,o=5): return noise.fractal(Vector((x,y,s)),1,2,o)
def dirty(st=1.0,soft=(),skip=(),soot='#17130f',slime='#2b3018',sat=.62,val=.86,zt=2.6):
    for name,m in list(lib._m.items()):
        if name in skip or not m.use_nodes: continue
        n=m.node_tree.nodes; l=m.node_tree.links; P=[x for x in n if x.type=='BSDF_PRINCIPLED']
        if not P or P[0].inputs['Emission Strength'].default_value>0 and P[0].inputs['Emission Color'].default_value[0]>0 and not name=='ice': continue
        p=P[0]; k=st*(.42 if name in soft else 1); inp=p.inputs['Base Color']; src=inp.links[0].from_socket if inp.links else None
        hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1-(1-sat)*(.6 if name in soft else 1); hs.inputs['Value'].default_value=1-(1-val)*(.5 if name in soft else 1)
        if src: l.new(src,hs.inputs['Color'])
        else: hs.inputs['Color'].default_value=inp.default_value
        g=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],sp.inputs[0])
        def ns(sc,vec,lo,hi,det=6):
            mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=vec; l.new(g.outputs['Position'],mp.inputs[0]); q=n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=sc; q.inputs['Detail'].default_value=det; l.new(mp.outputs[0],q.inputs['Vector'])
            r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; l.new(q.outputs[0],r.inputs[0]); return r.outputs[0]
        def ma(op,a,b):
            q=n.new('ShaderNodeMath'); q.operation=op; q.use_clamp=True
            for i,v in enumerate((a,b)):
                if isinstance(v,(int,float)): q.inputs[i].default_value=v
                else: l.new(v,q.inputs[i])
            return q.outputs[0]
        streak=ns(2.6,(1,1,.07),.52,.68); blot=ns(.9,(1,1,1),.44,.66,8); speck=ns(7,(1,1,1),.56,.70)
        zr=n.new('ShaderNodeMapRange'); zr.inputs[1].default_value=zt; zr.inputs[2].default_value=0; l.new(sp.outputs[2],zr.inputs[0]); low=ma('MULTIPLY',ma('POWER',zr.outputs[0],2.2),ma('ADD',blot,.35))
        ao=n.new('ShaderNodeAmbientOcclusion'); ao.samples=2; ao.inputs['Distance'].default_value=.45; iv=n.new('ShaderNodeMapRange'); iv.inputs[1].default_value=.92; iv.inputs[2].default_value=.35; l.new(ao.outputs['AO'],iv.inputs[0])
        f=ma('MAXIMUM',ma('MULTIPLY',streak,.62*k*(1.35 if 'stone' in name or name in('rock','pale') else 1)),ma('MAXIMUM',ma('MULTIPLY',low,.80*k),ma('MAXIMUM',ma('MULTIPLY',iv.outputs[0],.88*k),ma('MULTIPLY',speck,.40*k))))
        cm=n.new('ShaderNodeMix'); cm.data_type='RGBA'; l.new(blot,cm.inputs[0]); cm.inputs[6].default_value=(*hexc(soot),1); cm.inputs[7].default_value=(*hexc(slime),1)
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(f,mx.inputs[0]); l.new(hs.outputs[0],mx.inputs[6]); l.new(cm.outputs[2],mx.inputs[7]); l.new(mx.outputs[2],inp)
        if p.inputs['Metallic'].default_value>.3: p.inputs['Metallic'].default_value*=.6; p.inputs['Roughness'].default_value=max(.5,p.inputs['Roughness'].default_value)
def junkmats():
    G={}
    G['mud']=mat('g_mud','#3b3022','#1e1912',.55,scale=5,bump=.9,bscale=9,island=.15); G['sludge']=mat('g_sludge','#20240f','#12130b',.05,scale=2,bump=.10,bscale=3,island=0)
    G['board']=mat('g_board','#5d4a38','#2f251d',.9,scale=5,bump=.5,bscale=14,island=.4,stretch=(6,6,.7)); G['rag']=mat('g_rag','#6e655c','#3b342f',.97,scale=9,bump=.5,bscale=16,island=.45); G['rag2']=mat('g_rag2','#5c4742','#2e2422',.97,scale=9,bump=.5,bscale=16,island=.4); G['tarp']=mat('g_tarp','#4c5046','#2a2b26',.75,scale=3,bump=.5,bscale=7)
    G['tin']=mat('g_tin','#6a665e','#5a3520',.6,.5,scale=6,bump=.4,island=.3); G['btl']=mat('g_btl','#2d3d24','#1c2616',.12,bump=.03,island=.3); G['scrap']=mat('g_scrap','#8f866f','#4e4635',.95,scale=7,bump=.3,island=.5); G['peel']=mat('g_peel','#5c6630','#3c3a1a',.8,scale=9,bump=.3,island=.5)
    return G
def patch(c,r,m,z=.03,seed=0,idx=0,lump=0):
    n=46; v=[(c[0],c[1],z+lump)]; k=4
    for j in range(1,k+1):
        for i in range(n):
            a=2*pi*i/n; e=1+.55*nb(cos(a)*1.4+seed,sin(a)*1.4,seed)+.12*nb(cos(a)*6,sin(a)*6+seed,3); t=j/k; v.append((c[0]+r[0]*t*e*cos(a),c[1]+r[1]*t*e*sin(a),z+lump*(1-t*t)-(.035 if j==k else 0)))
    f=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for j in range(k-1):
        for i in range(n): b=1+j*n; q=(i+1)%n; f.append((b+i,b+n+i,b+n+q,b+q))
    return obj('patch',v,f,m,True,0,idx)
def rag(c,s,m,h=.12,seed=0,idx=0,rz=0):
    n=18; v=[]; f=[]
    for j in range(n+1):
        for i in range(n+1):
            u=i/n-.5; w=j/n-.5; e=max(0,1-(abs(u)*2)**4)*max(0,1-(abs(w)*2)**4); X=u*s[0]*(1+.25*nb(w*3,seed,1)); Y=w*s[1]*(1+.25*nb(u*3,seed,4)); a=cos(rz);b=sin(rz)
            v.append((c[0]+X*a-Y*b,c[1]+X*b+Y*a,c[2]+.015+h*e*(.55+.9*abs(nb(u*5+seed,w*5,seed)))))
    for j in range(n):
        for i in range(n): q=j*(n+1)+i; f.append((q,q+1,q+n+2,q+n+1))
    return obj('rag',v,f,m,True,0,idx)
def bottle(c,m,rot=(0,0,0),s=1,idx=0): lathe('btl',[(0,0),(.05*s,0),(.052*s,.15*s),(.018*s,.2*s),(.018*s,.27*s),(0,.27*s)],c,m,10,rot,idx)
def tin(c,m,rot=(0,0,0),s=1,idx=0): lathe('tin',[(0,0),(.06*s,0),(.063*s,.13*s),(.05*s,.13*s),(.05*s,.02),(0,.02)],c,m,10,rot,idx)
def heap(c,r,h,G,seed,idx=0,n=26):
    x0,y0=c; k=34; v=[]; f=[]; H=lambda u,w:h*max(0,1-(u*u+w*w))**.8*(1+.5*nb(u*2.2+seed,w*2.2,seed))
    for j in range(k+1):
        for i in range(k+1): u=(i/k-.5)*2.1; w=(j/k-.5)*2.1; v.append((x0+u*r,y0+w*r*.72,H(u,w)+.05*nb(u*6+seed,w*6,2)*(1 if u*u+w*w<1 else 0)-.01))
    for j in range(k):
        for i in range(k): q=j*(k+1)+i; f.append((q,q+1,q+k+2,q+k+1))
    obj('heap',v,f,G['mud'],True,0,idx); B=Soup(); S=Soup(); P=Soup()
    def at():
        a=Q.uniform(0,6.28); t=sqrt(Q.random())*.95; u,w=t*cos(a),t*sin(a); return x0+u*r,y0+w*r*.72-.03,max(.02,H(u,w))
    for i in range(n):
        x,y,z=at(); rr=(Q.uniform(-.7,.7),Q.uniform(-1.1,1.1),Q.uniform(0,3)); t=i%6
        if t==0: B.box((x,y,z+.04),(Q.uniform(.3,.75),.09,.025),rr,.01)
        elif t in(1,4): S.box((x,y,z+.03),(Q.uniform(.08,.2),Q.uniform(.08,.18),.012),rr,.02)
        elif t==2: P.box((x,y,z+.03),(.09,.08,.05),rr,.03)
        elif t==3: (bottle if Q.random()<.6 else tin)((x,y,z+.03),G['btl'] if Q.random()<.6 else G['tin'],(Q.uniform(.9,1.8),Q.uniform(-1,1),Q.uniform(0,6)),Q.uniform(.8,1.2),idx)
        else: rag((x,y,z),(Q.uniform(.25,.5),Q.uniform(.2,.4)),G[Q.choice(('rag','rag2'))],.09,Q.uniform(0,40),idx,Q.uniform(0,3))
    B.done('hb',G['board'],.005,idx); S.done('hs',G['scrap'],0,idx); P.done('hp',G['peel'],.01,idx)
def litter(x0,x1,y0,y1,n,G,idx=0,avoid=()):
    S=Soup();P=Soup();B=Soup()
    for i in range(n):
        x=Q.uniform(x0,x1); y=y0+(y1-y0)*Q.random()**.6
        if any(a<x<b for a,b in avoid): continue
        t=Q.random(); rz=Q.uniform(0,3)
        if t<.5: S.box((x,y,.03+.012*Q.random()),(Q.uniform(.06,.22),Q.uniform(.06,.17),.008),(Q.uniform(-.12,.12),Q.uniform(-.12,.12),rz),.02)
        elif t<.68: P.box((x,y,.035),(Q.uniform(.05,.1),Q.uniform(.05,.08),.03),(0,0,rz),.02)
        elif t<.80: B.box((x,y,.035),(Q.uniform(.15,.5),.06,.02),(0,0,rz),.01)
        elif t<.88: rag((x,y,.0),(Q.uniform(.22,.42),Q.uniform(.15,.3)),G[Q.choice(('rag','rag2'))],.06,Q.uniform(0,40),idx,rz)
        elif t<.95: bottle((x,y,.075),G['btl'],(pi/2,0,rz),1,idx)
        else: tin((x,y,.085),G['tin'],(pi/2,0,rz),1,idx)
    S.done('ls',G['scrap'],0,idx);P.done('lp',G['peel'],.008,idx);B.done('lb',G['board'],.004,idx)
def filthyfloor(x0,x1,y0,y1,n,G,idx=0):
    for i in range(n):
        x=Q.uniform(x0,x1); y=Q.uniform(y0,y1); s=Q.uniform(.35,1.1); patch((x,y),(s*1.5,s*.62),G['mud'],.026,i*3.7,idx,.012)
    for i in range(int(n*.62)):
        x=Q.uniform(x0,x1); y=Q.uniform(y0,y1); s=Q.uniform(.22,.72); patch((x,y),(s*1.7,s*.5),G['sludge'],.034,i*5.1+90,idx)
def gutter(x0,x1,y,G,idx=0,w=.2):
    x=x0
    while x<x1: s=Q.uniform(.4,.9); patch((x,y+Q.uniform(-.05,.05)),(s,w*Q.uniform(.7,1.3)),G['mud'],.03,x*2.3,idx,.015); patch((x+.2,y-.03),(s*.8,w*.55),G['sludge'],.05,x*1.7+9,idx); x+=s*1.25
def boards(c,w,h,G,n=4,idx=0,seed=0):
    r=random.Random(seed); S=Soup(); N=Soup()
    for i in range(n):
        z=c[2]-h/2+h*(i+.5)/n; a=r.uniform(-.16,.16); L=w*r.uniform(.85,1.15); S.box((c[0]+r.uniform(-.05,.05),c[1]-.012*i,z),(L,.03,h/n*r.uniform(.62,.92)),(0,a,0),.012)
        for q in(-1,1): N.box((c[0]+q*L*.42*cos(a),c[1]-.02-.012*i,z-q*L*.42*sin(a)),(.022,.02,.022))
    S.done('bds',G['board'],.006,idx); N.done('nl',G['tin'],0,idx)
def tarp(pts,m,idx=0,seed=0,nx=26,ny=14):
    """sheet over four corners: a b along the top, d c along the bottom"""
    a,b,c,d=[Vector(p) for p in pts]; v=[];f=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx;t=j/ny; p=a.lerp(b,u).lerp(d.lerp(c,u),t); s=sin(pi*u)*sin(pi*t); p=p+Vector((0,-.03*sin(u*19+seed+t*3),-.16*s+.05*nb(u*4+seed,t*4,1)))
            if j==ny: p.z+=.10*nb(u*9+seed,3,2)
            v.append(p)
    for j in range(ny):
        for i in range(nx): q=j*(nx+1)+i; f.append((q,q+1,q+nx+2,q+nx+1))
    return obj('tarp',v,f,m,True,0,idx)
def bucket(c,G,idx=0): lathe('bk2',[(0,.02),(.13,0),(.17,.28),(.185,.28),(.185,.3),(.16,.3),(.12,.05),(0,.05)],c,G['tin'],14,idx=idx); lathe('bw',[(0,.23),(.15,.23)],c,G['sludge'],14,idx=idx)
def soak(x,y,z0,z1,w,G,seed=0,idx=0):
    '''a leak that has been running down the wall for years'''
    n=16; v=[];f=[]
    for j in range(n+1):
        t=j/n; q=w*(.5+.5*t)*(1+.5*nb(t*4+seed,1,seed)); c=x+.07*nb(t*3+seed,5,2); v+=[(c-q,y,z1+(z0-z1)*t),(c+q*.9,y,z1+(z0-z1)*t+.03)]
    f=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(n)]; o=obj('soak',v,f,mat('g_soak','#1f2618','#0f110b',.12,scale=4,bump=.35,bscale=8,island=0),True,0,idx); o.modifiers.new('s','SOLIDIFY').thickness=.02
def bedding(c,G,idx=0,seed=0,w=1.25): rag((c[0],c[1],c[2]),(w,.62),G['rag2'],.13,seed,idx); rag((c[0]-.1,c[1]-.05,c[2]+.09),(w*.7,.5),G['rag'],.17,seed+7,idx,.1); rag((c[0]-w*.42,c[1],c[2]+.03),(.36,.36),G['scrap'],.16,seed+3,idx)
