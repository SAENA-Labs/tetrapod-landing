"""Room-scale Blender mesh authoring in the glTF camera's right-handed Y-up frame."""
import math as m
import random
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy
import numpy as np
from mathutils import Vector as V, Matrix
from mathutils.bvhtree import BVHTree

from surfaces import texture


pi = m.pi
sin, cos, sqrt = m.sin, m.cos, m.sqrt
X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
I = Matrix.Identity(3)
T = V((0, 0, 0))
R = I
moving = ""
pivots = {}
batches = {}
surfaces = {}
occupants = []
textures = {}
rng = random.Random(107)


def fresh(scene_name):
    global R, T, moving
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.name = scene_name
    bpy.context.scene.unit_settings.system = 'METRIC'
    bpy.context.scene.unit_settings.scale_length = 1.0
    batches.clear()
    surfaces.clear()
    textures.clear()
    pivots.clear()
    occupants.clear()
    rng.seed(107)
    R, T, moving = I, V((0, 0, 0)), ""


def at(local):
    return T + R @ V(local)


def rotation(yaw=0., pitch=0., roll=0.):
    return (Matrix.Rotation(yaw, 3, 'Y') @ Matrix.Rotation(pitch, 3, 'X')
            @ Matrix.Rotation(roll, 3, 'Z'))


@contextmanager
def frame(origin, yaw=0., pitch=0., roll=0., basis=None):
    global T, R
    previous = T, R
    T = at(origin)
    R = R @ (basis if basis is not None else rotation(yaw, pitch, roll))
    try:
        yield
    finally:
        T, R = previous


@contextmanager
def pivot(tag, location):
    global moving
    parent = moving
    moving = tag
    pivots[tag] = at(location)
    try:
        yield
    finally:
        moving = parent


@lru_cache(maxsize=512)
def rgb(code):
    if isinstance(code, tuple):
        return code
    return tuple(i / 255. for i in bytes.fromhex(code.lstrip("#")))


def tint(code, weight):
    return tuple(min(1., max(0., c*weight)) for c in rgb(code))


# Base color always comes from a local surface palette and the baked occlusion.
# Material slots describe the physical response, independent of pigment.
finishes = {
    "Paint": (.61, .035, "paint"), "Chrome": (.25, .89), "Blackened": (.34, .49),
    "Polymer": (.46, .025, "plastic"), "Ceramic": (.23, .08), "Paper": (.78, 0.),
    "Walnut": (.43, .015, "oak"), "Acoustic": (.88, 0., "felt"),
    "Linen": (.79, 0., "weave"), "Carpet": (.86, 0., "carpet"),
    "Terrazzo": (.32, .04, "terrazzo"), "Plant": (.47, 0.),
    "Skin": (.61, 0.), "Textile": (.82, 0., "weave"), "Glass": (.13, .06),
    "Aqua": (.115, .14), "Frost": (.48, .055), "Broadloom": (.85, 0., "broadloom"),
    "Shirting": (.75, 0., "cotton"), "Hair": (.49, .015), "Leather": (.48, .025, "leather"),
    "Silver": (.35, .65, "silver"), "Keyboard": (.58, .025, "keys"),
    "Rack": (.38, .38, "servers"), "Gasket": (.67, .08, "grate"),
    "LCD": (.24, .1, "displays", .54), "Book": (.62, .01, "page"),
    "Blueprint": (.69, 0., "blueprint"), "Bay": (.51, .06, "bay"),
    "Panel": (.48, .36, "floor"), "Numbers": (.44, .2, "numbers"),
    "Code": (.38, .14, "readout", .8), "Marker": (.42, .05, "labels"),
    "Warm": (.34, .05, None, 2.2, "ffd29a"),
    "Daylight": (.27, .06, None, 2.4, "dbedff"),
    "Arctic": (.24, .07, None, 2.1, "86beff"),
    "Pulse": (.29, .05, None, 2.5, "bc86ff"),
    "Signal": (.29, .05, None, 1.7, "88ffc4"),
    "Amber": (.27, .15, None, 1.7, "ffad48"),
}


def packed_image(name):
    if name in textures:
        return textures[name]
    with TemporaryDirectory(prefix="campus_") as temp:
        p = Path(temp) / (name + ".png")
        texture(name).save(p, compress_level=7)
        image = bpy.data.images.load(str(p))
        image.pack()
        image.filepath_raw = "//" + p.name
        textures[name] = image
    return image


def material(code):
    if code in surfaces:
        return surfaces[code]
    spec = finishes[code]
    mat = bpy.data.materials.new(code)
    mat.use_nodes = True
    mat.use_backface_culling = code not in {"Plant", "Paper", "Glass", "Aqua", "Frost", "Blueprint"}
    graph = mat.node_tree
    pbr = graph.nodes.get("Principled BSDF")
    pbr.inputs["Roughness"].default_value = spec[0]
    pbr.inputs["Metallic"].default_value = spec[1]
    alpha = {"Glass": .102, "Aqua": .29, "Frost": .68}
    if code in alpha:
        pbr.inputs["Alpha"].default_value = alpha[code]
        mat.surface_render_method = 'BLENDED'
    vc = graph.nodes.new('ShaderNodeVertexColor')
    vc.layer_name = "Pigment"
    vc.location = (-790, 270)
    colour = vc.outputs['Color']
    if len(spec) > 2 and spec[2]:
        sampler = graph.nodes.new('ShaderNodeTexImage')
        sampler.image = packed_image(spec[2])
        sampler.location = (-800, 0)
        blend = graph.nodes.new('ShaderNodeMixRGB')
        blend.blend_type = 'MULTIPLY'
        blend.location = (-405, 300)
        blend.inputs[0].default_value = 1
        graph.links.new(sampler.outputs[0], blend.inputs[1])
        graph.links.new(colour, blend.inputs[2])
        colour = blend.outputs[0]
        if len(spec) > 3:
            graph.links.new(sampler.outputs[0], pbr.inputs['Emission Color'])
    graph.links.new(colour, pbr.inputs['Base Color'])
    if len(spec) > 3:
        if len(spec) > 4:
            pbr.inputs['Emission Color'].default_value = tuple(v**2.2 for v in rgb(spec[4])) + (1.,)
        pbr.inputs['Emission Strength'].default_value = spec[3]
    surfaces[code] = mat
    return mat


class Batch:
    def __init__(self):
        self.pts, self.poly, self.inks, self.smooth, self.uv = [], [], [], [], []


def mesh(vertices, faces, colour, finish="Paint", smooth=False, uv=None, occludes=True):
    # Keep distant moving heads and sleeves at one draw call per pivot.
    # Separate the close figures' skin, cloth, hair, leather and hardware.
    close=moving.startswith(("Visitor","Staff01_"))
    group = "Skin" if moving and not close else finish
    if group=="Textile" and (moving.startswith("Staff01_") or moving.startswith("VisitorArm")):
        group="Shirting"
    key = (moving, group)
    if key not in batches:
        batches[key] = Batch()
    b = batches[key]
    first = len(b.pts)
    world = [at(v) for v in vertices]
    b.pts.extend(world)
    if isinstance(colour, list):
        b.inks.extend(rgb(c) for c in colour)
    else:
        b.inks.extend([rgb(colour)] * len(world))
    b.poly.extend(tuple(first+i for i in f) for f in faces)
    if isinstance(smooth, list):
        b.smooth.extend(smooth)
    else:
        b.smooth.extend([smooth]*len(faces))
    if len(finishes[group]) > 2 and finishes[group][2]:
        if uv is not None:
            b.uv.extend(uv)
        else:
            for f in faces:
                a, d, e = (V(vertices[i]) for i in f[:3])
                axis = max(enumerate(map(abs, (d-a).cross(e-a))), key=lambda item: item[1])[0]
                u, v = ((2, 1), (0, 2), (0, 1))[axis]
                repeat=5. if group=='Shirting' else 1.
                b.uv.append([(vertices[i][u]*repeat+.5, vertices[i][v]*repeat+.5) for i in f])
    if occludes and group not in {"Glass", "Aqua", "Frost", "Pulse", "Signal", "Warm", "Daylight", "Arctic", "Amber"}:
        occupants.append((world, faces))


def box(c, size, color, finish="Paint", occludes=True):
    x, y, z = c
    a, b, d = (s*.5 for s in size)
    v = [(x+dx, y+dy, z+dz) for dy in (-b, b)
         for dx, dz in ((-a,-d), (a,-d), (a,d), (-a,d))]
    mesh(v, [(0,1,2,3), (7,6,5,4), (0,4,5,1), (1,5,6,2),
             (2,6,7,3), (3,7,4,0)], color, finish, occludes=occludes)


def rounded(w, d, r, n=2):
    n = max(4, n)
    a, b = w/2, d/2
    r = min(a*.998, b*.998, max(0., r))
    if r == 0:
        return [(-a,-b),(a,-b),(a,b),(-a,b)]
    return [(x+r*cos((i+j/n)*pi/2), z+r*sin((i+j/n)*pi/2))
            for i, (x,z) in enumerate(((a-r,b-r),(-a+r,b-r),(-a+r,-b+r),(a-r,-b+r)))
            for j in range(n+1)]


def bridge(rows, colours, finish, capped=True, smooth=True, occludes=True):
    # Horizontal cross sections go counterclockwise in the XZ floor plan.
    n = len(rows[0])
    pts = [p for row in rows for p in row]
    faces = []
    for i in range(len(rows)-1):
        for j in range(n):
            k = (j+1) % n
            faces.append((i*n+j, (i+1)*n+j, (i+1)*n+k, i*n+k))
    shade = [smooth]*len(faces)
    if capped:
        faces += [tuple(range(n)), tuple(reversed(range(len(pts)-n, len(pts))))]
        shade += [False, False]
    mesh(pts, faces, colours, finish, shade, occludes=occludes)


def slab(c, size, r, color, finish="Paint", bevel=0., n=2):
    x,y,z = c
    w,h,d = size
    # Rounded edge rolls across multiple cross-sections rather than a single chamfer.
    # Keep the same outer dimensions and pivot, including shallow laminates.
    b = min(bevel if bevel > 0 else min(h*.12,r*.12), h*.42, r*.65)
    levels = [(-h/2,0), (h/2,0)]
    if b > 0:
        segments = 4
        levels = [(-h/2+b*(1-cos(j*pi/2/segments)), b*(1-sin(j*pi/2/segments)))
                  for j in range(segments+1)]
        levels += [(h/2-b*(1-cos(j*pi/2/segments)), b*(1-sin(j*pi/2/segments)))
                                         for j in reversed(range(segments+1))]
    rows = [[(x+u,y+j,z+v) for u,v in rounded(w-s*2,d-s*2,r-s,n)] for j,s in levels]
    bridge(rows, color, finish, smooth=True)


def circles(n):
    return [(cos(2*pi*i/n), sin(2*pi*i/n)) for i in range(n)]


def loft(rows, color, finish="Paint", n=12, twist=0., shape=None):
    # Each row is (center height, X radius, Z radius, X center, Z center).
    n = max(16,n)
    rings = []
    for level, item in enumerate(rows):
        y, a, b, x, z = item
        ring = []
        for j in range(n):
            t = 2*pi*j/n + twist
            p = (x+a*sin(t),y,z-b*cos(t))
            ring.append(shape(p,t,level) if shape else p)
        rings.append(ring)
    if isinstance(color,list) and len(color)==len(rows):
        color = [code for code in color for _ in range(n)]
    bridge(rings, color, finish)


def oval(c, radii, color, finish="Paint", n=12, rings=8, occludes=True):
    x,y,z = c
    a,b,d = radii
    n, rings = max(18,n), max(10,rings)
    samples = circles(n)
    levels = []
    for j in range(rings+1):
        t = (j/rings-.5)*(pi-.035)
        levels.append([(x+u*a*cos(t), y+b*sin(t), z+v*d*cos(t)) for u,v in samples])
    bridge(levels,color,finish,occludes=occludes)


def basis_for(axis):
    y = V(axis).normalized()
    x = y.cross(Z if abs(y.z)<.91 else X).normalized()
    return Matrix((x,y,x.cross(y))).transposed()


def rod(a, b, radius, color, finish="Paint", n=8, end=None, occludes=True):
    a, b = V(a), V(b)
    if (b-a).length < .000001:
        return
    n = max(12,n) if radius >= .009 else max(8,n)
    e = radius if end is None else end
    mtx = basis_for(b-a)
    xy = [mtx @ V((x,0,z)) for x,z in circles(n)]
    bridge([[a+v*radius for v in xy],[b+v*e for v in xy]],color,finish,occludes=occludes)


def beam(a, b, w, d, col, mat="Paint"):
    a,b = V(a), V(b)
    with frame((a+b)*.5, basis=basis_for(b-a)):
        box((0,0,0),(w,(b-a).length,d),col,mat)


def curve(points, r, col, mat="Paint", steps=4, n=7, occludes=True):
    """Sweep a tube through Catmull–Rom knots with parallel-transport frames."""
    steps, n = max(3,steps), max(10,n) if r >= .009 else max(8,n)
    path = list(map(V,points))
    path = [path[0]] + path + [path[-1]]
    dense = []
    for i in range(len(points)-1):
        a,b,c,d = path[i:i+4]
        for j in range(steps):
            t = j / steps
            dense.append(.5*((2*b) + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3))
    dense.append(path[-1])
    rows = []
    axis = None
    for i, p in enumerate(dense):
        tangent = (dense[min(len(dense)-1,i+1)]-dense[max(i-1,0)]).normalized()
        if axis is None:
            axis = basis_for(tangent) @ X
        else:
            axis = (axis-tangent*axis.dot(tangent)).normalized()
        across = axis.cross(tangent)
        rows.append([p+r*(axis*u+across*v) for u,v in circles(n)])
    bridge(rows,col,mat,occludes=occludes)


def quad(c, w, h, color, material, uv=(0.,0.,1.,1.), grid=(1,1), floor=False):
    # UV rectangles are given in image coordinates, with v=0 at the top.
    cols, rows = grid
    x, y, z = c
    l, t, r, b = uv
    points, faces, coords = [], [], []
    for j in range(rows+1):
        for i in range(cols+1):
            s = (i/cols-.5)*w
            d = (j/rows-.5)*h
            points.append((x+s,y,z-d) if floor else (x+s,y+d,z))
    for j in range(rows):
        for i in range(cols):
            k = j*(cols+1)+i
            faces.append((k, k+1, k+cols+2, k+cols+1))
            x0,x1 = l+(r-l)*i/cols, l+(r-l)*(i+1)/cols
            y0,y1 = 1-b+(b-t)*j/rows, 1-b+(b-t)*(j+1)/rows
            coords.append([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])
    mesh(points, faces, color, material, uv=coords)


def ambient_tree():
    points, faces = [], []
    for verts, polygons in occupants:
        offset = len(points)
        points.extend(verts)
        faces.extend(tuple(k+offset for k in f) for f in polygons)
    return BVHTree.FromPolygons(points, faces, all_triangles=False)


# Deterministic cosine-weighted hemisphere samples. Distances are in metres.
SAMPLES = [(sqrt(u)*cos(i*2.39996), sqrt(1.-u), sqrt(u)*sin(i*2.39996))
           for i,u in enumerate((.065,.17,.29,.395,.505,.62,.73,.84,.94))]


def occlusion(origin, normal, bvh):
    y = normal.normalized()
    if y.length_squared < .5:
        return .95
    x = y.cross(Z if abs(y.z)<.91 else X).normalized()
    z = x.cross(y)
    value = 0.
    ray_start = origin + y*.0021
    for u, v, w in SAMPLES:
        distance = bvh.ray_cast(ray_start, x*u+y*v+z*w, .63)[3]
        if distance is not None:
            value += .74/(1.+12.5*distance) + .26*max(0., 1.-distance/.63)
    return 1. - .54 * value / len(SAMPLES)


# Morning sun through the west curtain wall. A disk of BVH queries gives soft
# penumbrae. Vertex color carries only this diffuse term, leaving the moving
# camera and view-dependent highlights to the Three.js environment.
SUN = [V((-.918,.31+u*.023,-.26+w*.023)).normalized() for u,_,w in SAMPLES]


def daylight(origin, normal, bvh):
    cosine = max(0., normal.dot(SUN[0]))
    if cosine == 0.:
        return (.896,.926,.95)
    start = origin + .0032*normal
    visible = sum(bvh.ray_cast(start,ray,23.)[3] is None for ray in SUN)
    light = visible / len(SUN) * min(1., cosine*3.9)
    return (.896+.246*light,.926+.187*light,.95+.104*light)


def native(p):
    x,y,z = p
    return (x,-z,y)


def commit(bvh, slot, b):
    tag, key = slot
    name = tag or "Built_" + key
    pivot = pivots.get(tag,V((0,0,0)))
    geo = bpy.data.meshes.new(name)
    geo.from_pydata([native(p-pivot) for p in b.pts],[],b.poly)
    geo.polygons.foreach_set("use_smooth",np.asarray(b.smooth,dtype=np.bool_))
    geo.update()
    if b.uv:
        layer = geo.uv_layers.new(name="Surface")
        uv = np.asarray([p for row in b.uv for p in row],dtype=np.float32)
        layer.data.foreach_set("uv",uv.ravel())
    attrs = geo.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
    geo.color_attributes.render_color_index = 0
    colors = np.ones((len(b.pts),4),dtype=np.float32)
    colors[:,:3] = np.asarray(b.inks,dtype=np.float32)
    if key not in {"Glass", "Aqua", "Frost", "LCD", "Code", "Pulse", "Signal", "Warm", "Daylight", "Arctic", "Amber"}:
        # The BVH, room and staff share one coordinate frame before pivots move.
        normals = np.empty(len(b.pts)*3,dtype=np.float32)
        geo.vertices.foreach_get("normal",normals)
        sun = bpy.context.scene.name == 'office'
        for i,(u,v,w) in enumerate(normals.reshape((-1,3))):
            normal = V((u,w,-v))
            colors[i,:3] *= occlusion(b.pts[i],normal,bvh)
            if sun:
                colors[i,:3] *= daylight(b.pts[i],normal,bvh)
    np.clip(colors,0.,1.,out=colors)
    attrs.data.foreach_set("color_srgb",colors.ravel())
    geo.materials.append(material(key))
    obj = bpy.data.objects.new(name,geo)
    obj.location = native(pivot)
    bpy.context.scene.collection.objects.link(obj)


def save(room, out):
    dst = Path(out)
    dst.mkdir(parents=True,exist_ok=True)
    bvh = ambient_tree()
    for slot,batch in batches.items():
        commit(bvh,slot,batch)
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(
        filepath=str(dst / (room + ".glb")), export_format='GLB',
        export_yup=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False,
        export_animations=False, export_lights=False, export_cameras=False,
        export_normals=True, export_texcoords=True,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
        export_draco_position_quantization=18, export_draco_normal_quantization=12,
        export_draco_texcoord_quantization=16, export_draco_color_quantization=10,
        export_draco_generic_quantization=12, export_tangents=False,
        export_materials="EXPORT", export_extras=False)
    from studio import prepare
    prepare(room)
    bpy.ops.wm.save_as_mainfile(filepath=str(dst / (room + ".blend")),
                                compress=True, relative_remap=False)

