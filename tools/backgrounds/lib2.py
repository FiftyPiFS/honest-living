from lib import *
from mathutils import noise
import lib
def mats():
    M={}
    M['stone']=mat('stone','#8f8794','#4d4860',.85,scale=2.2,bump=.55,bscale=7,island=.28,grime='#40503f')
    M['pale']=mat('pale','#d3c8bd','#8d86a0',.6,scale=1.2,bump=.35,bscale=5,island=.1,stretch=(3,3,.35))
    M['rock']=mat('rock','#7f7484','#3b3650',.9,scale=1.2,bump=.9,bscale=3,island=.1,grime='#40503f')
    M['flr']=mat('flr','#857f86','#4a4558',.75,scale=2,bump=.35,bscale=9,island=.26,wet=1)
    M['wood']=mat('wood','#8c5a34','#4a2c1c',.75,scale=5,bump=.4,bscale=14,island=.3,stretch=(6,6,.7))
    M['deck']=mat('deck','#a87a4c','#63422a',.65,scale=5,bump=.35,bscale=14,island=.22,stretch=(.7,6,6))
    M['woodp']=mat('woodp','#3f6f6a','#20403f',.7,scale=4,bump=.4,bscale=14,island=.2,grime='#5a3c26',stretch=(5,5,.8))
    M['woodr']=mat('woodr','#a8432f','#6a2520',.7,scale=4,bump=.4,bscale=14,island=.2,grime='#5a3c26',stretch=(5,5,.8))
    M['woodb']=mat('woodb','#34567c','#1f3350',.7,scale=4,bump=.4,bscale=14,island=.2,grime='#5a3c26',stretch=(5,5,.8))
    M['iron']=mat('iron','#474650','#6b3d26',.5,.7,scale=3,bump=.35,bscale=20,island=.1)
    M['rust']=mat('rust','#5f6a68','#8a4a28',.55,.5,scale=2.4,bump=.45,bscale=16,island=.1)
    M['brass']=mat('brass','#c9973f','#7d5a22',.32,1,scale=5,bump=.1,island=.1)
    M['copper']=mat('copper','#5fa38c','#b06a42',.45,.6,scale=2.2,bump=.2,island=.15)
    M['cream']=mat('cream','#ecd9a8','#c9ad72',.8,bump=.05); M['ink']=mat('ink','#1c1520',rough=.9,bump=0); M['paper']=mat('paper','#efe0b8','#cdb788',.95,scale=6,bump=.08,island=.08)
    M['rope']=mat('rope','#a98b5a','#6b5432',.9,scale=30,bump=.6,bscale=40); M['dark']=mat('dark','#07060a',bump=0)
    M['snow']=mat('snow','#f4f6ff','#c9d3ee',.75,scale=1.5,bump=.35,bscale=6,island=.05); M['straw']=mat('straw','#c9a75a','#8a6b30',.9,scale=20,bump=.6)
    M['red']=mat('red','#b5483a','#7d2b2c',.95,scale=14,bump=.2); M['cloth']=mat('cloth','#d8c9a0','#a8946c',.95,scale=14,bump=.2); M['canvas']=mat('canvas','#e3d3b0','#b89d78',.95,scale=3,bump=.25,bscale=9)
    M['leaf']=mat('leaf','#5f8a3a','#2f5230',.7,scale=9,bump=.1,island=.4); M['stem']=mat('stem','#40502c')
    M['lamp']=emis('lamp','#ffb04a',12); M['win']=emis('win','#ffb257',5); M['bulb']=emis('bulb','#c4e85a',2.6); M['blue']=emis('blue','#7fd8ff',7); M['glass']=mat('glass','#b9b7a0','#77756a',.15,bump=.02)
    lib._m.setdefault('dark',M['dark'])
    m=D.materials.new('ice'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=[x for x in n if x.type=='BSDF_PRINCIPLED'][0]
    p.inputs['Base Color'].default_value=(*hexc('#a9e0f2'),1); p.inputs['Roughness'].default_value=.12; p.inputs['Transmission Weight'].default_value=.55; p.inputs['IOR'].default_value=1.2
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.4; nz.inputs['Detail'].default_value=7; cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.36; cr.color_ramp.elements[1].position=.68; cr.color_ramp.elements[0].color=(*hexc('#4f9fc6'),1); cr.color_ramp.elements[1].color=(*hexc('#e6fbff'),1); l.new(nz.outputs[0],cr.inputs[0]); l.new(cr.outputs[0],p.inputs['Base Color']); l.new(cr.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.12
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.08; l.new(nz.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); M['ice']=m
    return M
def sky(stops,st=1.1,y=300,z0=-95,z1=120,w=260):
    m=D.materials.new('sky'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'],sp.inputs[0]); cr=n.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements
    e[0].position=0; e[0].color=(*hexc(stops[0][1]),1); e[1].position=1; e[1].color=(*hexc(stops[-1][1]),1)
    for p,c in stops[1:-1]: q=e.new(p); q.color=(*hexc(c),1)
    l.new(sp.outputs[1],cr.inputs[0]); em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=st; l.new(cr.outputs[0],em.inputs[0]); o=n.new('ShaderNodeOutputMaterial'); l.new(em.outputs[0],o.inputs[0])
    sk=obj('sky',[(-w,y,z0),(w,y,z0),(w,y,z1),(-w,y,z1)],[(0,1,2,3)],m); uv=sk.data.uv_layers.new(); [setattr(uv.data[i],'uv',v) for i,v in enumerate(((0,0),(1,0),(1,1),(0,1)))]
def cloud(y,z,col,col2,sc,seed,th,w,h,st=1.1):
    m=D.materials.new('cl'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(seed*7.3,seed*3.1,seed); mp.inputs['Scale'].default_value=(sc,1,sc*1.9); l.new(tc.outputs['Object'],mp.inputs[0])
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1; nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.55; l.new(mp.outputs[0],nz.inputs['Vector'])
    sp=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'],sp.inputs[0]); ma=n.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=-1.0; ma.inputs[2].default_value=.62+th; l.new(sp.outputs[1],ma.inputs[0]); ad=n.new('ShaderNodeMath'); ad.operation='ADD'; l.new(ma.outputs[0],ad.inputs[0]); l.new(nz.outputs[0],ad.inputs[1])
    al=n.new('ShaderNodeMapRange'); al.inputs[1].default_value=.60; al.inputs[2].default_value=.70; l.new(ad.outputs[0],al.inputs[0]); cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.62; cr.color_ramp.elements[1].position=1.0; cr.color_ramp.elements[0].color=(*hexc(col2),1); cr.color_ramp.elements[1].color=(*hexc(col),1); l.new(ad.outputs[0],cr.inputs[0])
    em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=st; l.new(cr.outputs[0],em.inputs[0]); tr=n.new('ShaderNodeBsdfTransparent'); mx=n.new('ShaderNodeMixShader'); l.new(al.outputs[0],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(em.outputs[0],mx.inputs[2]); o=n.new('ShaderNodeOutputMaterial'); l.new(mx.outputs[0],o.inputs[0])
    q=obj('cl',[(-w,y,z),(w,y,z),(w,y,z+h),(-w,y,z+h)],[(0,1,2,3)],m); uv=q.data.uv_layers.new(); [setattr(uv.data[i],'uv',v) for i,v in enumerate(((0,0),(1,0),(1,1),(0,1)))]; return q
def surf(name,f,nx,ny,m,idx=0,smooth=True):
    """f(u,v)->xyz over the unit square"""
    v=[f(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)]; F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]; return obj(name,v,F,m,smooth,0,idx)
fb=lambda x,y,z=0,o=6: noise.fractal(Vector((x,y,z)),1,2,o)
def rail(x0,x1,y,m,z=0,h=1.05,step=.42,idx=0,curly=False):
    S=Soup(); k=x0
    while k<=x1+.01:
        S.box((k,y,z+h/2),(.05,.05,h),(R.uniform(-.02,.02),R.uniform(-.03,.03),0))
        if curly: tube('cu',[(k+.05,y,z+.3),(k+.2,y,z+.5),(k+.32,y,z+.35),(k+.21,y,z+.2),(k+.13,y,z+.32)],.014,m,idx,res=1)
        k+=step
    S.done('rl',m,.006,idx); tube('rt',[(x0-.05,y,z+h),((x0+x1)/2,y,z+h-.02),(x1+.05,y,z+h)],.04,m,idx); tube('rb',[(x0-.05,y,z+.12),(x1+.05,y,z+.12)],.022,m,idx)
def sign(txt,c,w,h,m,tm,sz,tilt=0,idx=0,font='fonts/chelsea.ttf',lead=.9):
    x,y,z=c; box('sg',c,(w,.06,h),m,(0,tilt,0),idx=idx); t=text(txt,(x,y-.045,z),sz,tm,(pi/2,tilt,0),font=font,lead=lead); t.pass_index=idx
def aux2(path,pct):
    s=bpy.context.scene; m=D.materials.new('aux'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); l=m.node_tree.links
    cd=n.new('ShaderNodeCameraData'); mr=n.new('ShaderNodeMapRange'); mr.inputs[2].default_value=45; l.new(cd.outputs['View Distance'],mr.inputs[0]); oi=n.new('ShaderNodeObjectInfo'); cc=n.new('ShaderNodeCombineColor'); l.new(mr.outputs[0],cc.inputs[0])
    for k,ch in ((1,1),(2,2)):
        q=n.new('ShaderNodeMath'); q.operation='COMPARE'; q.inputs[1].default_value=k; q.inputs[2].default_value=.1; l.new(oi.outputs['Object Index'],q.inputs[0]); l.new(q.outputs[0],cc.inputs[ch])
    e=n.new('ShaderNodeEmission'); l.new(cc.outputs[0],e.inputs[0]); o=n.new('ShaderNodeOutputMaterial'); l.new(e.outputs[0],o.inputs[0]); vl=bpy.context.view_layer; vl.material_override=m; s.view_settings.view_transform='Raw'; s.view_settings.look='None'; s.cycles.use_denoising=False; w=s.world; s.world=None; ft=s.render.film_transparent; s.render.film_transparent=False
    shoot(path,12,pct); s.world=w; s.render.film_transparent=ft; vl.material_override=None; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.cycles.use_denoising=True
def dump(name,pts): json.dump(project(pts),open(f'out/{name}.json','w')); print(name,open(f'out/{name}.json').read())
def hidden(objs,v):
    for o in objs: o.hide_render=v
# ---- pictures of one corner of a room, for things that change or move during the story. See "Things that change" in README.md
def at(p,r=.05):
    """everything whose middle is within r of p"""
    bpy.context.view_layer.update(); o=[]
    for q in D.objects:
        if q.type not in ('MESH','CURVE','FONT'): continue
        c=sum((q.matrix_world@Vector(b) for b in q.bound_box),Vector())/8
        if (c-Vector(p)).length<=r: o.append(q)
    return o
def named(*ns): return [o for o in D.objects if o.name.split('.')[0] in ns]
def turn(objs,p,axis,a):
    """turn things about the point p"""
    X=Matrix.Translation(p)@Matrix.Rotation(a,4,axis)@Matrix.Translation(-Vector(p)); bpy.context.view_layer.update()
    for o in objs: o.matrix_world=X@o.matrix_world
def shot(room,name,box,spp,pct,kind,on=None):
    s=bpy.context.scene; W,H=s.render.resolution_x,s.render.resolution_y; x0,y0,x1,y1=box; r=s.render
    r.use_border=r.use_crop_to_border=True; r.border_min_x=x0/W; r.border_max_x=x1/W; r.border_min_y=1-y1/H; r.border_max_y=1-y0/H
    shoot(f'{ROOT}/out/{room}_{name}.png',spp,pct); r.use_border=r.use_crop_to_border=False
    json.dump({'name':name,'box':box,'kind':kind,'on':on},open(f'out/{room}_{name}.state.json','w'))
def state(room,name,box,spp,pct,on=None):
    """the room as it is now, but only the box. What differs from the main picture (or from the state called `on`) becomes a see-through picture"""
    shot(room,name,box,spp,pct,'state',on)
def layer(room,name,box,objs,spp,pct,kind='layer'):
    """only these things, on nothing, so that the game can move them"""
    s=bpy.context.scene; was=[o for o in D.objects if o.type in ('MESH','CURVE','FONT') and not o.hide_render and o not in objs]; hidden(was,True); hidden(objs,False)
    s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; shot(room,name,box,spp,pct,kind); s.render.film_transparent=False; s.render.image_settings.color_mode='RGB'; hidden(was,False)
def cover(room,name,box,objs,spp,pct):
    """these things cut out of the main picture, for the game to put back in front of something that moves behind them"""
    layer(room,name,box,objs,spp,pct,'cover')
