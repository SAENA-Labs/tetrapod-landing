"""Camera and lighting for the editable .blend handoff.

Run after GLB export. Everything in this module is isolated in named Blender
collections. The runtime supplies its own lighting, display, cameras and server.
"""
from pathlib import Path
import math as m

import bpy
from mathutils import Vector

from geometry import native, rgb


def linear(code):
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb(code))


def point(p):
    return Vector(native(p))


def collection(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def add(group,name,data,location=(0,0,0),target=None):
    obj=bpy.data.objects.new(name,data)
    group.objects.link(obj)
    obj.location=point(location)
    if target is not None:
        obj.rotation_euler=(point(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj


def camera(group,name,location,target,focal,aperture):
    cam=bpy.data.cameras.new(name)
    cam.lens=focal
    cam.sensor_width=36.
    cam.clip_start=.01
    cam.clip_end=180.
    cam.dof.use_dof=True
    cam.dof.aperture_fstop=aperture
    cam.dof.aperture_blades=9
    cam.dof.focus_distance=(point(target)-point(location)).length
    return add(group,name,cam,location,target)


def light(group,name,location,target,watts,color,size,kind='AREA'):
    source=bpy.data.lights.new(name,kind)
    source.color=linear(color)
    source.energy=watts
    if kind=='SUN':
        source.angle=size
    elif kind=='AREA':
        source.shape='RECTANGLE'
        source.size,source.size_y=size
    elif kind=='POINT':
        source.shadow_soft_size=size
    return add(group,name,source,location,target)


def environment(scene,room,sky):
    world=bpy.data.worlds.new('Downtown sunset' if room!='hall' else 'Cold aisle')
    world.use_nodes=True
    scene.world=world
    nodes=world.node_tree.nodes
    links=world.node_tree.links
    bg=nodes['Background']
    bg.inputs['Color'].default_value=(*linear('bac7dc'),1.)
    bg.inputs['Strength'].default_value=.075 if room=='hall' else 1.13
    if room=='hall' or not sky.is_file():
        return
    texture=nodes.new('ShaderNodeTexEnvironment')
    texture.location=(-496,192)
    image=bpy.data.images.load(str(sky.resolve()))
    image.pack()
    image.filepath_raw='//sky.webp'
    texture.image=image
    adjust=nodes.new('ShaderNodeMapping')
    adjust.location=(-759,192)
    adjust.inputs['Rotation'].default_value=(.14,0.,m.pi*.5+.275)
    coords=nodes.new('ShaderNodeTexCoord')
    coords.location=(-974,192)
    links.new(coords.outputs['Generated'],adjust.inputs['Vector'])
    links.new(adjust.outputs['Vector'],texture.inputs['Vector'])
    links.new(texture.outputs['Color'],bg.inputs['Color'])


def surface(name,color,glow=0.,metal=0.,roughness=.55):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*linear(color),1.)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=mat.diffuse_color
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=roughness
    if glow:
        shader.inputs['Emission Color'].default_value=mat.diffuse_color
        shader.inputs['Emission Strength'].default_value=glow
    return mat


def polygon(group,name,vertices,faces,mat,bevel=0.,smooth=False):
    geo=bpy.data.meshes.new(name)
    geo.from_pydata([native(p) for p in vertices],[],faces)
    if smooth:
        for poly in geo.polygons:
            poly.use_smooth=True
    geo.materials.append(mat)
    obj=add(group,name,geo)
    if bevel:
        edge=obj.modifiers.new('Machined radius','BEVEL')
        edge.width=bevel
        edge.segments=4
        edge.harden_normals=True
    return obj


def block(group,name,center,size,mat,bevel):
    x,y,z=center
    a,h,b=(v*.5 for v in size)
    corners=[(x+u,y+v,z+w) for v in (-h,h)
             for u,w in ((-a,-b),(a,-b),(a,b),(-a,b))]
    return polygon(group,name,corners,
                   [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],
                   mat,bevel)


def display():
    group=collection('Studio only • AX screen • editable text')
    scale=.68/1600
    white=surface('AX canvas','f6f6f8',.92)
    card=surface('AX card','ffffff',1.17)
    ink=surface('AX navy','171a30',.11)
    subtle=surface('AX gray','4d556e',.36)
    rule=surface('AX separator','dedde6',.72)
    tint=surface('AX difference','fff0d5',1.)
    amber=surface('AX amber','de862c',.88)
    violet=surface('AX violet','6d28d9',.91)

    def xyz(u,v,layer):
        return ((u-800)*scale,1.29+(450-v)*scale,layer*.00006)

    def rect(name,x,y,w,h,mat,layer=1):
        polygon(group,name,[xyz(x,y,layer),xyz(x,y+h,layer),xyz(x+w,y+h,layer),
                            xyz(x+w,y,layer)],[(0,1,2,3)],mat)

    def label(name,x,y,size,mat,align='LEFT'):
        font=bpy.data.curves.new(name,'FONT')
        font.body=name
        font.align_x=align
        font.align_y='CENTER'
        font.size=size*scale
        font.resolution_u=10
        font.materials.append(mat)
        obj=add(group,name,font,xyz(x,y,5))
        obj.rotation_euler.x=m.pi/2

    rect('Screen',0,0,1600,900,white,0)
    rect('Sidebar',0,0,286,900,ink)
    label('AX Software',36,82,44,card)
    for i,name in enumerate(('Overview','Purchases','Documents','History')):
        v=230+i*87
        if i==1:
            rect('Selection',19,v-35,247,70,violet,2)
        label(name,50,v,34,white)
    label('P-017',369,96,39,subtle)
    label('Purchase review',366,202,84,ink)
    rect('Header baseline',368,286,1146,3,rule)
    for i,(key,value) in enumerate((('Ordered',24),('Ledger',22),('Difference',2))):
        x=366+i*388
        rect(key,x,344,359,337,card if i!=2 else tint)
        label(key,x+34,419,44,subtle if i!=2 else ink)
        label(str(value),x+28,531,113,ink)
        rect('Track',x+34,619,289,12,rule,2)
        rect('Measured',x+34,619,289*value/27,12,violet if i!=2 else amber,3)
    rect('Status',1178,746,324,80,violet)
    label('Pending review',1340,786,37,card,'CENTER')


def rack_insert():
    """An optional static front plate, replaceable by the web assembly."""
    group=collection('Studio only • 4U silver stand-in')
    silver=surface('Blasted alloy','d9dce4',metal=.66,roughness=.31)
    bright=surface('Machined edge','e6ebf3',metal=.87,roughness=.19)
    hole=surface('Perforation','121723',metal=.23)
    light=surface('Standby','c4aeff',3.)
    block(group,'Chassis',(0,1.20,-.337),(.475,.173,.658),silver,.0044)
    block(group,'Radiator surround',(0,1.20,-.004),(.465,.162,.018),silver,.005)
    for sign in (-1,1):
        block(group,'Handle',(sign*.227,1.2,.012),(.008,.127,.016),bright,.003)
    block(group,'Power',( .227,1.269,.014),(.003,.002,.004),light,.001)
    vents=[]
    walls=[]
    cavities=[]
    disks=[]
    for row in range(6):
        for col in range(15):
            x=(col-7)*.0277+(-1 if row%2 else 1)*.0069
            y=1.2+(row-2.5)*.0237
            for k in range(3):
                a=m.tau*k/3 + (row%2)*m.pi
                cx=x+.0058*m.sin(a)
                cy=y+.0058*m.cos(a)
                first=len(vents)
                for r,z in ((.0028,.0053),(.0044,.0058),(.0054,.0071)):
                    for i in range(13):
                        angle=m.tau*i/13
                        vents.append((cx+r*m.cos(angle),cy+r*m.sin(angle),z))
                for j in range(2):
                    for i in range(13):
                        lo=first+j*13+i
                        hi=first+j*13+(i+1)%13
                        walls.append((lo,lo+13,hi+13,hi))
                start=len(cavities)
                cavities.extend(vents[first:first+13])
                disks.append(tuple(range(start,start+13)))
    polygon(group,'Three-aperture cups',vents,walls,bright,smooth=True)
    polygon(group,'Intake shadows',cavities,disks,hole)


def office_setup(scene,group):
    scene.camera=camera(group,'01 Atrium',(-1.35,2.65,8.95),(.17,3.06,-1.55),20.8,7.1)
    camera(group,'02 Over shoulder',(.206,1.42,1.977),(.017,1.29,0),60.,4.)
    camera(group,'03 Desk detail',(-.835,1.084,1.176),(-.296,.914,.026),47.,3.5)
    display()
    light(group,'Morning sun',(-9.18,3.1,-2.6),(0,0,0),3.4,'ffefd8',.037,'SUN')
    light(group,'West glazing',(-9.034,3.864,.62),(-1,1.4,1),1720,'e0edff',(14.5,5.8))
    light(group,'North glazing',(0,3.564,-8.801),(0,1.,1.),1260,'d7e8fe',(14.7,5.57))
    light(group,'Courtyard glazing',(9.052,3.43,1.),(3.15,1.7,-1.),1100,'e7f5ff',(12.8,5.29))
    light(group,'Entry bounce',(-.51,4.02,8.966),(0,1.34,-.78),768,'fff8ef',(8.25,4.2))
    light(group,'Atrium bounce',(0,6.861,2.42),(-.25,.77,1.48),688,'fbeedb',(4.35,6.42))
    light(group,'Well',(-4.48,6.592,-2.17),(-4.48,3.5,-2.08),306,'ffdeb6',(3.48,3.48))
    light(group,'Rotunda',(-4.48,3.104,-2.17),(-4.48,.05,-2.08),178,'ffe0bf',(3.31,3.28))
    light(group,'Pantry',(-4.58,3.137,-6.198),(-4.58,.35,-6.567),168,'ffdcac',(3.89,1.93))
    light(group,'Conference pendant',(5.075,2.495,-1.675),(5.075,.74,-1.668),131,'fff0d7',(2.89,.974))
    light(group,'Gallery skylight',(5.118,6.955,-.781),(5.118,3.54,-.711),364,'f1f8ff',(4.28,3.96))
    light(group,'Task lamp',(.672,1.106,.092),(.434,.743,.356),3.2,'ffce90',(.106,.106))
    light(group,'Desk lamp',(-.506,.829,.123),None,1.12,'ffc581',.055,'POINT')
    light(group,'Screen bounce',(0,1.29,.004),(.452,1.241,.855),4.9,'d5d9ff',(.68,.38))


def hall_setup(scene,group):
    scene.camera=camera(group,'01 Cold aisle',(0,1.33,7.809),(0,1.20,0),26.,8.)
    camera(group,'02 Rack access',(-.604,1.487,2.31),(0,1.2,0),46.,5.6)
    camera(group,'03 Intake detail',(.225,1.287,.757),(.024,1.202,0),65.,4.)
    rack_insert()
    for sign in (-1,1):
        x=.891*sign
        for i in range(5):
            z=.93+i*2.053
            light(group,'Linear downlight',(x,2.948,z),(.56*sign,0,z-.031),31.,
                  'd9eaff',(.095,1.866))
    light(group,'Cabinet spill',(0,2.075,1.731),(0,1.156,-.059),32,'dce8ff',(1.55,.174))
    light(group,'Alloy edge',(-.909,1.36,.445),(0,1.201,0),9.,'d5e4ff',(.27,1.04))
    light(group,'Glass bounce',(.846,1.411,1.11),(0,1.181,0),5.,'dccbff',(.45,.92))


def visitor_setup(scene,group):
    scene.camera=camera(group,'01 Walk to work',(-1.978,1.349,4.52),(0,.951,0),51.,5.6)
    camera(group,'02 Portrait',(-2.281,1.663,-3.24),(0,1.221,0),63.,4.)
    base=surface('Paving','999a9a',roughness=.69)
    group_floor=collection('Studio only • paving')
    block(group_floor,'Walkway',(0,-.061,0),(26.,.12,26.),base,.02)
    light(group,'Sun rim',(-8.,2.91,-3.51),(0,0,0),3.4,'ffcca1',.028,'SUN')
    light(group,'Pavement fill',(1.51,2.91,2.98),(0,1.024,0),197,'dee7ff',(3.56,3.))
    light(group,'Key',(-1.822,3.007,-2.08),(0,1.2,0),165,'ffddbc',(2.,3.))


def prepare(room,sky=None):
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.render.resolution_x,scene.render.resolution_y=1920,1080
    scene.render.resolution_percentage=100
    scene.render.film_transparent=False
    scene.render.filepath='//'+room+'.png'
    scene.cycles.samples=96
    scene.cycles.use_denoising=True
    scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.015
    scene.cycles.max_bounces=6
    scene.cycles.transparent_max_bounces=8
    scene.view_settings.view_transform='AgX'
    scene.view_settings.exposure=.12
    if sky is None:
        sky=Path(__file__).resolve().parents[3]/'public/campus/sky.webp'
    environment(scene,room,Path(sky))
    group=collection('Studio only • cameras and lighting')
    {'office':office_setup,'hall':hall_setup,'visitor':visitor_setup}[room](scene,group)
    for workspace in bpy.data.screens:
        for area in workspace.areas:
            if area.type=='VIEW_3D':
                viewport=area.spaces.active
                viewport.region_3d.view_perspective='CAMERA'
                viewport.overlay.show_overlays=False
                viewport.shading.color_type='VERTEX'
    bpy.context.view_layer.update()

