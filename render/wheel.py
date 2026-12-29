import bpy, sys, math, os, time
from math import sin, cos, pi, radians as R
from mathutils import Vector
A=sys.argv[sys.argv.index("--")+1:]; O=dict(zip(A[::2],A[1::2]))
W,H=map(int,O.get("--res","720x900").split("x")); S=int(O.get("--s","24")); N=int(O.get("--n","72")); out=O.get("--out","o"); tall=H>W
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; C=bpy.data.collections; col=sc.collection
def mat(n,c,m=0,r=.4,**k):
    x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=(*c,1); b.inputs["Metallic"].default_value=m; b.inputs["Roughness"].default_value=r
    for a,v in k.items(): b.inputs[a.replace("_"," ")].default_value=v
    return x,x.node_tree,b
def bump(t,b,scale,strength,kind="noise",stretch=None,dist=.002):
    n=t.nodes; tc=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=stretch or (1,1,1); z=n.new("ShaderNodeTexNoise"); z.inputs["Scale"].default_value=scale; z.inputs["Detail"].default_value=6; bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=strength; bp.inputs["Distance"].default_value=dist
    t.links.new(tc.outputs["Object"],mp.inputs[0]); t.links.new(mp.outputs[0],z.inputs["Vector"]); t.links.new(z.outputs[0],bp.inputs["Height"]); t.links.new(bp.outputs[0],b.inputs["Normal"]); return z
rub,t,b=mat("rubber",(.012,.012,.013),0,.62); bump(t,b,90,.25)
alloy,t,b=mat("alloy",(.60,.61,.62),1,.24,Coat_Weight=.6,Coat_Roughness=.08)
dark,t,b=mat("dark",(.045,.047,.05),.9,.42)
iron,t,b=mat("iron",(.17,.165,.16),1,.45); bump(t,b,40,.3)
disc,t,b=mat("disc",(.40,.40,.415),1,.30)
n=t.nodes; tc=n.new("ShaderNodeTexCoord"); sp=n.new("ShaderNodeSeparateXYZ"); t.links.new(tc.outputs["Object"],sp.inputs[0]); L=n.new("ShaderNodeVectorMath"); L.operation="LENGTH"; cb=n.new("ShaderNodeCombineXYZ"); t.links.new(sp.outputs[0],cb.inputs[0]); t.links.new(sp.outputs[1],cb.inputs[1]); t.links.new(cb.outputs[0],L.inputs[0])
nz=n.new("ShaderNodeTexNoise"); nz.noise_dimensions="1D"; nz.inputs["Scale"].default_value=260; nz.inputs["Detail"].default_value=4; t.links.new(L.outputs["Value"],nz.inputs["W"]); bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=.22; bp.inputs["Distance"].default_value=.002; t.links.new(nz.outputs[0],bp.inputs["Height"]); t.links.new(bp.outputs[0],b.inputs["Normal"])
rp=n.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].position=.33; rp.color_ramp.elements[0].color=(.02,0,0,1); rp.color_ramp.elements[1].position=.56; rp.color_ramp.elements[1].color=(1,.17,.004,1); q_=rp.color_ramp.elements.new(.46); q_.color=(.62,.022,.0,1); t.links.new(L.outputs["Value"],rp.inputs[0]); t.links.new(rp.outputs[0],b.inputs["Emission Color"]); HEAT=b.inputs["Emission Strength"]; BASE=b.inputs["Base Color"]; HEAT.default_value=0
red,t,b=mat("caliper",(.56,.010,.003),0,.42,Coat_Weight=.35,Coat_Roughness=.12)
spring,t,b=mat("spring",(.90,.30,.0),0,.40,Coat_Weight=.8,Coat_Roughness=.08)
steel,t,b=mat("steel",(.7,.7,.7),1,.18)
def ob(me,m,par,sm=True,ang=35):
    o=bpy.data.objects.new(me.name,me); col.objects.link(o); me.materials.append(m); o.parent=par
    if sm:
        for p in me.polygons: p.use_smooth=True
        me.set_sharp_from_angle(angle=R(ang))
    return o
def lathe(name,prof,m,par,seg=160,closed=True,ang=35):
    k=len(prof); v=[(r*cos(2*pi*i/seg),r*sin(2*pi*i/seg),z) for i in range(seg) for r,z in prof]; f=[]
    for i in range(seg):
        for j in range(k if closed else k-1): a=i*k+j; b_=i*k+(j+1)%k; c=((i+1)%seg)*k; f.append((a,c+j,c+(j+1)%k,b_))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); import bmesh; q=bmesh.new(); q.from_mesh(me); bmesh.ops.recalc_face_normals(q,faces=q.faces); q.to_mesh(me); q.free(); return ob(me,m,par,ang=ang)
def poly(name,pts,z0,z1,m,par,bev=.01,taper=None):
    k=len(pts); v=[(x,y,z0) for x,y in pts]+[(x,y,z1) for x,y in (taper or pts)]; f=[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); o=ob(me,m,par)
    if bev: d=o.modifiers.new("b","BEVEL"); d.width=bev; d.segments=4; d.limit_method="ANGLE"; d.angle_limit=R(30); d.harden_normals=True
    return o
def cylo(r,z0,z1,m,par,x=0,y=0,seg=48,bev=.006):
    o=poly("c",[(r*cos(2*pi*i/seg),r*sin(2*pi*i/seg)) for i in range(seg)],z0,z1,m,par,bev); o.location=(x,y,0); return o
def cut(o,c): d=o.modifiers.new("cut","BOOLEAN"); d.object=c; d.solver="EXACT"; c.hide_render=True; c.hide_viewport=True
root=bpy.data.objects.new("root",None); col.objects.link(root)
G={k:bpy.data.objects.new(k,None) for k in ("tire","rim","nuts","disc","cal","hub","strut","low")}
for g in G.values(): col.objects.link(g); g.parent=root
# tire: axis z, outside face +z
T=G["tire"]
pr=[(.70,.20),(.715,.255),(.76,.285),(.83,.30),(.90,.292),(.95,.272),(.985,.235),(.998,.20)]
pr+=[(1.0,.19),(1.0,.135),(.972,.13),(.972,.112),(1.004,.107),(1.004,.018),(.972,.012)]
pr+=[(r,-z) for r,z in pr[::-1]]+[(.685,-.17),(.685,.17)]
lathe("tire",pr,rub,T,220,True,28)
me=bpy.data.meshes.new("blk"); v=[];f=[]
for i in range(75):
    for s in (1,-1):
        for z0,z1,sk in ((.142,.262,.05),(.022,.104,.03)):
            a0=2*pi*(i+(.5 if s<0 else 0))/75; w=2*pi/75*.72; b0=len(v)
            for r in (.96,1.024):
                for zz,aa in ((z0,a0),(z1,a0+sk),(z1,a0+sk+w),(z0,a0+w)):
                    rr=r-(.052 if zz>.25 else 0); v.append((rr*cos(aa),rr*sin(aa),s*zz))
            q=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]; f+=[tuple(b0+x for x in y) for y in q]
me.from_pydata(v,[],f); me.update(); import bmesh; q=bmesh.new(); q.from_mesh(me); bmesh.ops.recalc_face_normals(q,faces=q.faces); q.to_mesh(me); q.free(); o=ob(me,rub,T,False); d=o.modifiers.new("b","BEVEL"); d.width=.005; d.segments=2
for r0 in (.80,.865,.925): lathe("rib",[(r0,.294),(r0+.004,.302),(r0+.008,.294)],rub,T,200)
# rim
M=G["rim"]
lathe("barrel",[(.70,.265),(.722,.262),(.725,.245),(.695,.225),(.665,.205),(.655,.06),(.63,.0),(.63,-.18),(.70,-.215),(.725,-.23),(.722,-.25),(.69,-.245),(.612,-.19),(.608,-.0),(.628,.07),(.64,.19),(.672,.225),(.688,.255)],alloy,M,200)
for i in range(5):
    for s in (-1,1):
        a=2*pi*i/5+pi/2; pts=[]; 
        def P(r,t,a=a): return (r*cos(a)-t*sin(a),r*sin(a)+t*cos(a))
        p1=[P(.12,s*.012),P(.12,s*.085),P(.40,s*.105),P(.628,s*.206),P(.636,s*.130),P(.42,s*.045)]
        p2=[P(.12,s*.020),P(.12,s*.076),P(.40,s*.095),P(.628,s*.192),P(.636,s*.144),P(.42,s*.055)]
        if s<0: p1=p1[::-1]; p2=p2[::-1]
        o=poly("spoke",p1,.06,.165,alloy,M,.012,p2)
        for vx in o.data.vertices:
            r=math.hypot(vx.co.x,vx.co.y); vx.co.z+=.055*max(0,(r-.2)/.45)-.01
lathe("center",[(.0,.05),(.19,.05),(.19,.135),(.175,.155),(.10,.158),(.095,.145),(0,.145)],alloy,M,100,False)
lathe("cap",[(0,.168),(.066,.166),(.076,.158),(.078,.14)],dark,M,80,False)
Q=G["nuts"]
for i in range(5):
    a=2*pi*(i+.5)/5+pi/2; x,y=.135*cos(a),.135*sin(a)
    o=poly("nut",[(.021*cos(k*pi/3),.021*sin(k*pi/3)) for k in range(6)],.13,.195,steel,Q,.004); o.location=(x,y,0); cylo(.012,.02,.15,steel,Q,x,y,24,.002)
# disc
D=G["disc"]
rot=[lathe("d%d"%s,[(.255,z0),(.555,z0),(.56,z0+.004),(.56,z1-.004),(.555,z1),(.255,z1)],disc,D,200) for s,z0,z1 in ((0,-.075,-.05),(1,-.115,-.09))]
me=bpy.data.meshes.new("h"); v=[];f=[]
for i in range(10):
    for j,r in enumerate((.31,.37,.43,.49)):
        a=2*pi*i/10+j*.115; b0=len(v); K=20
        v+=[(r*cos(a)+.0125*cos(2*pi*k/K),r*sin(a)+.0125*sin(2*pi*k/K),z) for z in (-.2,.1) for k in range(K)]; f+=[tuple(b0+k for k in range(K))[::-1],tuple(b0+K+k for k in range(K))]+[(b0+k,b0+(k+1)%K,b0+(k+1)%K+K,b0+k+K) for k in range(K)]
me.from_pydata(v,[],f); h=ob(me,iron,D,False)
for o in rot: cut(o,h)
for i in range(40):
    a=2*pi*i/40; o=poly("vane",[(.27,-.006),(.545,-.004),(.545,.004),(.27,.006)],-.092,-.073,iron,D,0); o.rotation_euler[2]=a
lathe("hat",[(.09,.045),(.215,.045),(.23,.03),(.235,-.05),(.262,-.052),(.262,-.076),(.215,-.076),(.21,.02),(.09,.02)],dark,D,120)
# caliper
K_=G["cal"]
def arc(r0,r1,a0,a1,z0,z1,m,bev): 
    n=22; p=[(r1*cos(a0+(a1-a0)*i/n),r1*sin(a0+(a1-a0)*i/n)) for i in range(n+1)]+[(r0*cos(a1+(a0-a1)*i/n),r0*sin(a1+(a0-a1)*i/n)) for i in range(n+1)]; return poly("arc",p,z0,z1,m,K_,bev)
c=R(18); w=R(27)
arc(.345,.605,c-w,c+w,-.045,.025,red,.02); arc(.345,.605,c-w,c+w,-.20,-.12,red,.02); arc(.565,.618,c-w*.96,c-w*.35,-.17,.0,red,.012); arc(.565,.618,c+w*.35,c+w*.96,-.17,.0,red,.012)
for s in (-.5,.5): cylo(.062,.0,.036,red,K_,.475*cos(c+s*w),.475*sin(c+s*w),48,.01); cylo(.02,.03,.044,steel,K_,.475*cos(c+s*w),.475*sin(c+s*w),6,.002)
arc(.38,.55,c-w*.7,c+w*.7,-.052,-.046,iron,.001)
white,t,b=mat("white",(.85,.84,.8),0,.4)
raised,t,b=mat("raised",(.032,.032,.034),0,.5)
def letters(txt,rad,a0,size,z,m,par,step,flip=False):
    for i,ch in enumerate(txt):
        if ch==" ": continue
        cu=bpy.data.curves.new("t","FONT"); cu.body=ch; cu.size=size; cu.extrude=.0025; cu.bevel_depth=.0008; cu.align_x="CENTER"; cu.align_y="CENTER"; cu.offset=.0022
        o=bpy.data.objects.new("t",cu); col.objects.link(o); cu.materials.append(m); o.parent=par; a=a0-i*step; o.location=(rad*cos(a),rad*sin(a),z); o.rotation_euler=(0,0,a-pi/2)
for k in range(5):
    b0=pi/2+2*pi*k/5; letters("NORTHGATE",.835,b0+.30,.088,.3005,raised,T,.074); letters("225/45 R17",.835,b0-.46,.052,.3005,raised,T,.044)
letters("NORTHGATE",.545,c+.26,.062,.0262,white,K_,.065)
# hub and strut
U=G["hub"]
lathe("hub",[(0,.10),(.07,.10),(.078,.09),(.08,.018),(.19,.016),(.196,.008),(.196,-.02),(.12,-.03),(.11,-.12),(.15,-.13),(.15,-.24),(.08,-.26),(.045,-.27),(.045,-.62),(0,-.62)],iron,U,100,False)
poly("arm",[(-.09,-.16),(.09,-.16),(.06,.42),(.02,.52),(-.09,.50)],-.27,-.17,dark,U,.02)
poly("low",[(-.09,.1),(-.11,-.42),(-.05,-.50),(.06,-.50),(.12,-.42),(.09,.1)],-.26,-.18,dark,U,.02)
X=G["strut"]
def vc(r,y0,y1,m,z=-.32,seg=64,bev=.006,x=0): o=cylo(r,y0,y1,m,X,0,0,seg,bev); o.rotation_euler[0]=-pi/2; o.location=(x,0,z); return o
vc(.075,.38,.98,dark).parent=G["low"]; vc(.028,.9,1.52,steel); vc(.17,.80,.825,dark).parent=G["low"]; vc(.165,1.47,1.50,dark); vc(.10,1.50,1.56,rub); vc(.05,1.56,1.60,steel); vc(.055,1.36,1.47,rub)
cu=bpy.data.curves.new("coil","CURVE"); cu.dimensions="3D"; cu.bevel_depth=.021; cu.bevel_resolution=8; s=cu.splines.new("POLY"); n=460; s.points.add(n-1)
for i in range(n):
    q=i/(n-1); a=q*6.2*2*pi; e=min(1,q*8,(1-q)*8); s.points[i].co=(.137*cos(a),.845+.605*(q),-.32+.137*sin(a),1)
s.use_smooth=True; cu.use_fill_caps=True; o=bpy.data.objects.new("coil",cu); col.objects.link(o); o.data.materials.append(spring); o.parent=X; COIL=o
# stage
root.rotation_euler=(pi/2,0,pi/2)  # wheel axis -> +x world, up -> +z
back=(.62,.60,.56)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-1.026)); fl=bpy.context.object; fl.is_shadow_catcher=True
wd=bpy.data.worlds.new("w"); sc.world=wd; wd.use_nodes=True; g=wd.node_tree; bg=g.nodes["Background"]; bg.inputs[0].default_value=(.62,.62,.62,1); bg.inputs[1].default_value=.42
def area(loc,tgt,sz,p,c=(1,1,1),sy=None):
    l=bpy.data.lights.new("a","AREA"); l.energy=p; l.color=c; l.shape="RECTANGLE"; l.size=sz; l.size_y=sy or sz; o=bpy.data.objects.new("a",l); col.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); o.visible_camera=False; return o
area((3.2,-1.5,4.6),(0.4,0,0),3.4,330,(1,.97,.92),1.1); area((2.0,4.2,1.8),(0.4,0,0),.7,170,(.86,.93,1),3.2); area((4.6,-3.4,.6),(0.4,0,0),.45,95,(1,1,1),3); area((-3,-1,3),(0,0,.3),2.5,150,(1,.9,.8))
area((6.2,3.9,.5),(0,0,.1),2.4,115,(1,.98,.95),2.0)
cam=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",cam); col.objects.link(co); sc.camera=co; cam.lens=62; cam.sensor_fit="HORIZONTAL" if not tall else "VERTICAL"; cam.sensor_width=36; cam.sensor_height=36
E=lambda x:max(0,min(1,x))
ease=lambda x:(lambda t:t*t*t*(t*(6*t-15)+10))(E(x))
seg=lambda p,a,b:ease((p-a)/(b-a))
mix=lambda a,b,t:a+(b-a)*t
CAMS=dict(open=((0,0,.27),16,5,5.5),tire=((1.45,0,.0),50,12,6.5),brake=((.0,0,.10),32,8,3.1),strut=((-.27,0,.62),50,5,4.3),all=((1.22,0,.17),63,13,8.6))
SEG=[("open","tire",144),("tire","tire",78),("tire","brake",120),("brake","brake",96),("brake","strut",102),("strut","strut",96),("strut","all",120),("all","open",108)]
sm=lambda t:(lambda t:t*t*(3-2*t))(E(t))
herm=lambda t,m0,m1:(t**3-2*t*t+t)*m0+(3*t*t-2*t**3)+(t**3-t*t)*m1   # 0 to 1 with a chosen start and end speed
STOPS=[0]
for q in SEG: STOPS.append(STOPS[-1]+q[2])
NF=STOPS[-1]; SPIN=45
P0=dict(nut=0,tire=0,rim=0,cal=0,calr=0,disc=0,roll=0,up=0)
ST=dict(open=P0,tire=dict(P0,nut=1.95,tire=2.25,rim=1.25),brake=dict(P0,nut=1.95,tire=1.5,rim=1.5,roll=5.2,disc=.0),strut=dict(P0,nut=1.95,tire=1.5,rim=1.5,roll=5.2),all=dict(P0,nut=3.05,tire=2.25,rim=1.42,cal=.72,calr=.16,disc=.40,up=.06))
def state(a,b,t):
    A,B=ST[a],ST[b]; e=sm(t); w=lambda x,y:ease((t-x)/(y-x)); D={k:mix(A[k],B[k],e) for k in A}
    if (a,b)==("open","tire"): D["nut"]=1.95*herm(E(t/.55),.9,0); D["tire"]=2.25*w(.18,1); D["rim"]=1.25*w(.18,1)
    if (a,b)==("tire","brake"): D["roll"]=5.2*sm(t); D["nut"]=1.95
    if (a,b)==("strut","all"): D["roll"]=5.2*(1-w(0,.9)); D["cal"]=.72*w(.35,1); D["calr"]=.16*w(.35,1); D["disc"]=.40*w(.35,1)
    if (a,b)==("all","open"): D["disc"]=.40*(1-w(0,.5)); D["cal"]=.72*(1-w(.05,.55)); D["calr"]=.16*(1-w(.05,.55)); D["rim"]=1.42*(1-w(.1,.75)); D["tire"]=2.25*(1-w(.1,.75)); D["nut"]=3.05*(1-w(.25,1))
    return D
def pose(i):
    spin=0; 
    if i>=1000: D=dict(P0); ca=cb="open"; t=0; spin=-R(72/SPIN)*(i-1000)
    else:
        j=max(k for k in range(len(SEG)) if STOPS[k]<=i) if i<NF else len(SEG)-1; ca,cb,n=SEG[j]; t=(i-STOPS[j])/n; D=state(ca,cb,t)
    turn=dt=heat=dl=0
    if i<1000:
        k=STOPS[j]; T0=2*pi/5; turn=T0*(1 if j==0 else 1+herm(t,0,1) if j==1 else 2+herm(t,1,0) if j==2 else 3 if j<7 else 3+sm(t))
        U0=R(234.7); C0=2*pi-U0; dt=C0*max(0,(t-.4)/.6)**2 if j==2 else C0+U0*(1-(1-t)**2.2) if j==3 else 2*pi if j>3 else 0
        heat=(ease(t/.7) if j==3 else 1-ease(t/.8) if j==4 else 0)
        if j==5: dl=.17*(sin(pi*E(t/.42))**1.3)+.075*(sin(pi*E((t-.42)/.33))**1.3)+.03*(sin(pi*E((t-.75)/.25))**1.3)
    HEAT.default_value=1.5*heat; bc=.40*(1-heat)+.035*heat; BASE.default_value=(bc,bc,bc*1.03,1)
    G["nuts"].location=(D["roll"],0,D["nut"]); G["tire"].location=(D["roll"],0,D["tire"]); G["rim"].location=(D["roll"],0,D["rim"]); G["disc"].location=(0,dl,D["disc"]); G["hub"].location=(0,dl,0); G["low"].location=(0,D["up"]+dl,0); COIL.scale=(1,(.605-dl)/.605,1); COIL.location=(0,1.45*(1-(.605-dl)/.605),0); G["cal"].location=(D["calr"]*cos(c),D["calr"]*sin(c)+dl-(.0),D["cal"]); G["strut"].location=(0,D["up"],0)
    for k in ("tire","rim","nuts"): G[k].rotation_euler[2]=spin-turn-(D["roll"] if k!="nuts" else 0)
    G["disc"].rotation_euler[2]=spin-dt
    a,b=CAMS[ca],CAMS[cb]; e=herm(t,.8,0) if i<STOPS[1] else sm(t); tg=Vector([mix(u,v,e) for u,v in zip(a[0],b[0])]); az,el,d=[mix(u,v,e) for u,v in zip(a[1:],b[1:])]; az=R(az); el=R(el)
    co.location=tg+Vector((cos(az)*cos(el)*d,-sin(az)*cos(el)*d,sin(el)*d)); co.rotation_euler=(tg-co.location).to_track_quat("-Z","Y").to_euler()
sc.render.engine="CYCLES"; cy=sc.cycles; cy.device="CPU"; cy.samples=S; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser="OPENIMAGEDENOISE"; cy.max_bounces=6; cy.diffuse_bounces=2; cy.glossy_bounces=4; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=4
sc.render.threads_mode="FIXED"; sc.render.threads=int(O.get("--t","5")); sc.render.use_persistent_data=True
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - High Contrast"; sc.view_settings.exposure=-.12
sc.render.image_settings.file_format="PNG"; sc.render.image_settings.color_mode="RGBA"; sc.render.film_transparent=True; os.makedirs(out,exist_ok=True)
fr=[int(x) for x in O["--f"].split(",")]
if "--pts" in O:
    from bpy_extras.object_utils import world_to_camera_view as wv; import json
    pose(STOPS[7]); bpy.context.view_layer.update(); J={}
    for n,g,l in (("bolts","nuts",(0,.135,.19)),("tire","tire",(0,1.0,.1)),("rim","rim",(0,-.70,.0)),("caliper","cal",(.5*cos(c),.5*sin(c),.03)),("disc","disc",(0,-.52,-.05)),("spring","strut",(0,1.2,-.18))):
        q=wv(sc,co,G[g].matrix_world@Vector(l)); J[n]=[round(q.x,4),round(1-q.y,4)]
    print("PTS",json.dumps(J),"STOPS",STOPS)
for i in fr:
    fp=f"{out}/{i:04d}.png"
    if os.path.exists(fp): continue
    t=time.time(); pose(i); sc.render.filepath=fp; bpy.ops.render.render(write_still=True); print("FRAME",i,round(time.time()-t,1),flush=True)
