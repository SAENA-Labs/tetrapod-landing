"""Create the downtown tower, packed Blender file, and binary glTF.

Run with the Blender 4.5 Python module:
    python tools/campus/exterior/make_tower.py --out work/campus

One unit is one metre. All dimensions in the model description use Three.js
coordinates (+Y up and +Z facing the street). The mesh writer converts to
Blender's Z up, then glTF export restores the original frame of reference.

The elevation is built from real setbacks, slab edges, mullions, railings,
soffits, lighting, and bridges. Variations in office occupancy live in a
single deterministic texture atlas packed into both output files.
"""
from __future__ import annotations

import argparse
from collections import defaultdict
from math import cos, sin, pi, tau
from pathlib import Path
import random
import struct
import tempfile
import zlib

import bpy
from mathutils import Vector


def destination():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=Path("work/campus"))
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    return args.out.resolve()


def channel(value):
    return min(255, max(0, round(value)))


def fade(a, b, ratio):
    return tuple(channel(u + ratio*(v-u)) for u, v in zip(a, b))


def window_texture():
    """64 occupied, dark, or shaded office bays under one sheet of glass.

    Vertically arranged zones reserve palettes for the curtain wall, lamps
    behind cold glass, bronze breezeway, and a warmly lit lobby.
    """
    tile = 128
    width = tile*8
    rows = [bytearray(width*3) for _ in range(width)]
    rng = random.Random(4173)
    palettes = [
        ((53, 74, 105), (105, 135, 167), (209, 224, 253)),
        ((61, 84, 114), (114, 145, 178), (214, 239, 255)),
        ((48, 67, 91), (99, 124, 147), (248, 237, 195)),
        ((42, 57, 82), (81, 104, 136), (166, 198, 252)),
        ((63, 69, 83), (149, 148, 153), (255, 228, 192)),
        ((52, 43, 52), (111, 83, 75), (252, 182, 119)),
        ((74, 54, 51), (173, 119, 84), (255, 222, 170)),
        ((91, 64, 51), (187, 121, 75), (255, 229, 181)),
    ]
    for r, (dark, mid, light) in enumerate(palettes):
        for c in range(8):
            def rect(x, y, w, h, rgb):
                x0, x1 = max(0, int(x)), min(tile, int(x+w))
                if x1 <= x0:
                    return
                start = (tile*c+x0)*3
                fill = bytes(rgb)*(x1-x0)
                for v in range(max(0, int(y)), min(tile, int(y+h))):
                    rows[r*tile+v][start:start+len(fill)] = fill

            tint = rng.uniform(.16, .6)
            room = fade(dark, mid, tint)
            for i in range(tile):
                intensity = max(0, 1 - abs(i-64)/64)
                color = fade(room, mid, intensity**.4)
                if i < 29:
                    color = fade(room, mid, i/29*.52)
                elif i > 92:
                    color = fade(room, dark, .24)
                rect(0, i, 128, 1, color)
            # Views into a second space, partially occluded columns.
            if c != 7:
                for _ in range(3):
                    x, w = rng.randrange(-15, 120), rng.randrange(13, 52)
                    gloss = fade(room, light, rng.uniform(.07, .38))
                    rect(x, 30, w, 63, gloss)
                    rect(x, 30, w, 3, fade(room, dark, .4))
                    rect(x+w, 29, 3, 65, room)
            rect(0, 88, 128, 4, fade(dark, mid, .25))
            if c in (0, 1, 6):
                rect((9, 35, 0, 0, 0, 0, 94)[c], 0, 14, 117, fade(room, dark, .61))
            # Recessed luminous ceiling strips and their reflected edge.
            for y in [16, 27] if c not in (4, 5) else [24]:
                start = rng.randrange(-14, 38)
                w = rng.randrange(25, 126)
                rect(start, y-4, w, 9, fade(room, light, .26))
                rect(start, y-1, w, 3, fade(mid, light, .56 if r < 4 else .97))
            # Worktops, monitors, and raised task chairs at varied depths.
            for j in range(rng.randint(1, 3)):
                x, y = rng.randrange(-14, 119), rng.randrange(67, 85)
                rect(x-4, y, 48, 3, dark)
                rect(x+1, y, 2, 20, dark)
                rect(x+13, y-10, 3, 12, room)
                rect(x+5, y-14, 17, 9, fade(dark, (16, 18, 25), .3))
                rect(x+25, y-4, 12, 16, fade(mid, dark, .77))
            if c in (2, 3, 5):
                # Roller glare control and the narrow bottom weight.
                drop = rng.choice([30, 47, 80, 108])
                rect(0, 0, 128, drop, fade(mid, light, .11))
                for y in range(2, drop-2, 4):
                    rect(0, y, 128, 1, fade(mid, dark, .06))
                rect(0, drop, 128, 2, dark)
            # Perimeter seals and slight blue edge tint.
            seam = fade(dark, (21, 24, 31), .34)
            rect(0, 0, 2, 128, seam)
            rect(125, 0, 3, 128, seam)
            rect(0, 0, 128, 3, seam)
            rect(0, 123, 128, 5, seam)

    def chunk(tag, data):
        return struct.pack('>I', len(data))+tag+data+struct.pack('>I', zlib.crc32(tag+data))

    bits = b''.join(bytes([0])+row for row in rows)
    payload = (bytes.fromhex('89504e470d0a1a0a')
               +chunk(b'IHDR', struct.pack('>IIBBBBB', width, width, 8, 2, 0, 0, 0))
               +chunk(b'IDAT', zlib.compress(bits, 8))+chunk(b'IEND', b''))
    with tempfile.TemporaryDirectory() as directory:
        source = Path(directory)/'InteriorBays.png'
        source.write_bytes(payload)
        image = bpy.data.images.load(str(source))
        image.pack()
        image.filepath = '//InteriorBays.png'
    return image


def rgb(hex_color):
    def linear(i):
        a = i/255
        return a/12.92 if a <= .04045 else ((a+.055)/1.055)**2.4
    return tuple(map(linear, bytes.fromhex(hex_color)))+(1.,)


def material(name, color, metal, rough, intensity=0., texture=None, halo=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shade = nodes.get("Principled BSDF")
    mat.diffuse_color = rgb(color)
    shade.inputs['Base Color'].default_value = rgb(color)
    shade.inputs['Metallic'].default_value = metal
    shade.inputs['Roughness'].default_value = rough
    if intensity:
        shade.inputs['Emission Color'].default_value = rgb(halo or color)
        shade.inputs['Emission Strength'].default_value = intensity
    if texture:
        source = nodes.new('ShaderNodeTexImage')
        source.image = texture
        source.location = (-500, 250)
        links.new(source.outputs['Color'], shade.inputs['Base Color'])
        if intensity:
            links.new(source.outputs['Color'], shade.inputs['Emission Color'])
    return mat


def materials(image):
    return {
        'glaze': material('CampusGlass', '89A4BE', .54, .18, .36, image),
        'office': material('CampusGlassLit', 'A49C90', .38, .22, .74, image),
        'hall': material('AtriumGlass', 'B78155', .34, .25, .54, image),
        'foyer': material('LobbyGlass', 'CA9763', .27, .21, .62, image),
        'black': material('SatinBlack', '20232B', .42, .37),
        'shade': material('ShadowGap', '131623', .15, .76),
        'plinth': material('Bluestone', '4A4D58', .12, .66),
        'stone': material('SilverTravertine', 'B6ADA1', .04, .68),
        'soffit': material('AshSoffit', 'A16340', .15, .54),
        'bronze': material('DarkBronze', '81503A', .62, .31),
        'gold': material('SatinChampagne', 'D49964', .68, .285),
        'trim': material('AnodisedSteel', '858988', .7, .21),
        'grille': material('Spandrel', '2C4254', .53, .23),
        'line': material('AccentRibbon', 'FFBA78', .14, .28, 1.55),
        'low': material('AccentWash', 'EFA365', .04, .47, .64),
        'core': material('OfficeGlow', 'FFE8C5', .04, .39, 1.85),
        'tree': material('StreetBark', '403B39', .05, .88),
        'leaf': material('Broadleaf', '3D5948', .04, .74),
        'tip': material('BroadleafTip', '67734A', .04, .7),
        'bush': material('BroadleafDark', '233D37', .05, .78),
    }


class Batch:
    """One render mesh per material to avoid thousands of runtime objects."""
    def __init__(self):
        self.vertices, self.faces, self.uv = [], [], []

    def add(self, points, polygons, tex=None):
        offset = len(self.vertices)
        self.vertices.extend((x, -z, y) for x, y, z in points)
        self.faces.extend(tuple(k+offset for k in p) for p in polygons)
        if tex:
            self.uv.extend(tex)


batches = defaultdict(Batch)
rng = random.Random(16715)
sides = {
    'b': (0, 3, 2, 1), 'f': (4, 5, 6, 7),
    'd': (0, 1, 5, 4), 'u': (3, 7, 6, 2),
    'r': (1, 2, 6, 5), 'l': (0, 4, 7, 3),
}


def box(mat, x, y, z, w, h, d, visible='bfudrl'):
    """Centre coordinates, dimensions and optional site-visible surfaces."""
    a, b = x-w/2, x+w/2
    c, e = y-h/2, y+h/2
    f, g = z-d/2, z+d/2
    batches[mat].add(((a,c,f), (b,c,f), (b,e,f), (a,e,f),
                      (a,c,g), (b,c,g), (b,e,g), (a,e,g)), [sides[i] for i in visible])


def glass(mat, row, x, y, z, w, h, direction='f', column=None):
    """Render the open face of one curtain-wall unit with an inset UV."""
    i = rng.randrange(8) if column is None else column
    left, right = (i+.017)/8, (i+.983)/8
    bottom, top = 1-(row+.983)/8, 1-(row+.017)/8
    dx, dz = {'f':(1,0), 'b':(-1,0), 'r':(0,-1), 'l':(0,1)}[direction]
    points = [(x+sx*w*dx/2, y+sy*h/2, z+sx*w*dz/2) for sx, sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    batches[mat].add(points, [(0,1,2,3)], [(left,bottom), (right,bottom), (right,top), (left,top)])


def column(mat, x, y, z, radius, height, sections=8):
    ring = [(cos(i*tau/sections)*radius, sin(i*tau/sections)*radius) for i in range(sections)]
    points = [(x+a, y+level, z+b) for level in (0, height) for a, b in ring]
    faces = [(j,j+sections,sections+(j+1)%sections,(j+1)%sections) for j in range(sections)]
    faces.append(tuple(reversed(range(sections, sections*2))))
    batches[mat].add(points, faces)


def foliage(mat, x, y, z, w, h, d):
    n = 7
    points = [(x, y-h, z), (x, y+h, z)]
    for k, band in enumerate((-.36, .37)):
        for j in range(n):
            ang = (j+k*.5)*tau/n
            a, b = rng.uniform(.72, 1.12), rng.uniform(-.16, .16)
            points.append((x+w*cos(ang)*a, y+h*(band+b), z+d*sin(ang)*a))
    faces = []
    for j in range(n):
        a, b = j+2, (j+1)%n+2
        faces.extend(((0,a,b), (a,a+n,b), (b,a+n,b+n), (1,b+n,a+n)))
    batches[mat].add(points, faces)


def planting(x, y, z, height=2.1):
    column('tree', x, y, z, height*.024, height*.71, 6)
    for i in range(6):
        angle = i*tau/5
        r = height*.177 if i < 5 else 0
        foliage(('bush','leaf','leaf','bush','leaf','tip')[i], x+r*cos(angle),
                y+height*(.78 if i==5 else rng.uniform(.47, .69)), z+r*sin(angle),
                height*.19, height*.24, height*.19)


BASE, DELTA, LEVELS = 11.2, 4.1, 27
ROOF = BASE+DELTA*LEVELS
ENTRY = 13    # 11.2 + 13 * 4.1 = 64.5 m, interior floor 15
BRIDGES = {1, 7, 13, 19, 24}


def curtain_wall(x, z, length, bays, direction='f'):
    """Continuous, load-bearing mullions with individually textured bays."""
    front = direction == 'f'
    broad = direction in ('f','b')
    sign = 1 if direction in ('f','r') else -1
    grid = length/bays

    def strip(mat, u, y, raise_, w, h, depth):
        center = (x+u, y, z+sign*raise_) if broad else (x+sign*raise_, y, z+u)
        size = (w,h,depth) if broad else (depth,h,w)
        masks = {'f': 'frl', 'b': 'brl', 'r':'rbf','l':'lbf'}
        box(mat, *center, *size, masks[direction] if h > 10 else direction+'du')

    for i in range(bays+1):
        u = -length/2+i*grid
        strip('black', u, (ROOF+BASE)/2, .055, .135, ROOF-BASE, .18)
        if front:
            strip('trim', u, (ROOF+BASE)/2, .15, .038, ROOF-BASE, .022)

    for level in range(LEVELS):
        y = BASE+level*DELTA
        # Room occupancy changes by suite, not independently per pane.
        lit = rng.random() < .16
        for j in range(bays):
            if j and j%3 == 0 and rng.random() < .42:
                lit = not lit if rng.random() < .28 else False
            row = 4 if lit else rng.randrange(4)
            p = (j+.5)*grid-length/2
            glass('office' if lit else 'glaze', row, x+p if broad else x,
                  y+DELTA/2, z if broad else z+p, grid, DELTA, direction)
        strip('grille', 0, y+.003, .012, length, .59, .032)
        strip('black', 0, y+.27, .062, length, .13, .12)
        strip('black', 0, y+2.9, .047, length, .081, .09)
        if front:
            strip('trim', 0, y-.266, .045, length, .035, .07)
            if level in (2, 9, 14, 22, 25):
                strip('gold', 0, y-.014, .16, length, .19, .19)

def seat(x, deck, z):
    """Low cedar terrace benches with a two-tone, slatted seat."""
    for shift in (-.83, .83):
        box('black',x+shift,deck+.205,z,.105,.41,.45)
    for shift in (-.245,-.08,.08,.245):
        box('soffit',x,deck+.446,z+shift,2.25,.08,.147)


def bridge_garden(level, deck):
    """Offset planters leave a view through to the office at mid-height."""
    for side in (-1, 1):
        x = side*7.12
        box('bronze',x,deck+.36,11.93,2.89,.72,1.68)
        box('black',x,deck+.727,11.93,2.81,.02,1.62,'u')
        box('gold',x,deck+.67,12.795,2.87,.024,.03,'f')
        planting(x+.2*side,deck+.69,11.85,2.37 if level!=24 else 3.62)
        for j in range(7):
            foliage('tip' if j%3==1 else 'leaf',x-1.2+.4*j,deck+.77,12.36,.42,.27,.4)
        box('core',x+.8*side,deck+.74,12.6,.18,.014,.13,'u')
        if level == ENTRY:
            seat(side*4.46,deck,11.04)


def atrium():
    # Central glass wall. The camera arrives at the north edge of F15.
    for p in (-1,1):
        box('bronze',9.53*p,(BASE+ROOF)/2,11.54,.19,ROOF-BASE,4.8)
        box('gold',9.57*p,(BASE+ROOF)/2,14.16,.23,ROOF-BASE,.34)
        box('low',9.394*p,(BASE+ROOF)/2,13.69,.054,ROOF-BASE,.066,'frl')
        box('shade',9.44*p,(BASE+ROOF)/2,9.76,.054,ROOF-BASE,.63)
        for i in range(7):
            box('soffit',9.404*p,(BASE+ROOF)/2,10.25+.435*i,.064,ROOF-BASE,.126,'frl')
    for level in range(LEVELS):
        y = BASE+level*DELTA
        special = level == ENTRY
        if level in (20,25,26):
            # Height extends across the roof gardens.
            for j in range(6):
                glass('hall', 5, (j-2.5)*3.2, y+DELTA/2, 9.3, 3.2, DELTA)
                box('black',(j-2)*3.2,y+DELTA/2,9.36,.102,DELTA,.12,'frl')
            continue

        if special:
            # 4.7 m clear centre for the live Three.js office portal.
            spans = (-9.6,-7.15,-4.75,-2.4,2.4,4.75,7.15,9.6)
        else:
            spans = tuple(-9.6+2.4*j for j in range(9))
        for i, (a,b) in enumerate(zip(spans,spans[1:])):
            row = 6 if special or level%3 else 5
            glass('hall', row, (a+b)/2, y+DELTA/2, 9.3, b-a, DELTA, column=0 if special else None)
            if i:
                box('black',a,y+DELTA/2,9.36,.076,DELTA,.15,'frl')
                box('trim',a,y+DELTA/2,9.44,.032,DELTA,.021,'f')
        # High-level transom. A narrow chase sits behind the light.
        box('black',0,y+3.604,9.39,19.12,.117,.15)
        box('shade',0,y+.105,9.37,19.02,.21,.15)
        box('bronze',0,y+3.749,9.42,19.14,.135,.2)
        box('low' if level % 5 else 'line',0,y+3.634,9.47,18.88,.028,.053,'fd')

        terrace = level in BRIDGES
        depth = 4.44 if terrace else 3.78 if level%2 else 3.4
        edge = 9.26+depth
        z = 9.26+depth*.5
        box('soffit',0,y-.234,z,19.06,.428,depth,'ufd')
        box('stone',0,y-.04,z,19.07,.08,depth+.006,'uf')
        box('bronze',0,y-.214,edge+.04,19.13,.42,.088)
        box('gold',0,y-.071,edge+.094,19.07,.084,.025,'fu')
        box('shade',0,y-.341,edge+.091,19.07,.079,.02,'fd')
        box('low' if level%4 else 'line',0,y-.417,edge+.072,19.03,.028,.058,'fd')
        # Parallel downlights reveal the depth of each cut in the elevation.
        box('line',0,y-.457,edge-.68,18.74,.021,.087,'df')
        for p in (-1,1):
            box('core',p*8.68,y-.456,z,.066,.016,depth-.53,'df')
        if level > 0:
            # The narrow dark posts of the near-invisible glass rails.
            height = .68 if special else 1.01
            box('black',0,y+height,edge-.19,18.93,.053,.086)
            box('trim',0,y+height+.03,edge-.19,18.93,.011,.097,'uf')
            box('bronze',0,y+.127,edge-.19,18.91,.135,.155)
            for i in range(-6,7):
                if special and abs(i)<2:
                    continue
                box('black',i*1.55,y+height/2,edge-.19,.041,height,.057,'frl')
        if terrace:
            bridge_garden(level,y)
        if special:
            # Warm ash slatted underside on the approach floor.
            for beam in range(-27,28):
                box('bronze',beam*.342,y+3.602,10.965,.026,.079,3.29,'drlf')
            for side in (-1,1):
                box('gold',side*2.48,y+1.79,9.47,.044,3.58,.044)
                box('line',side*2.58,y+1.8,9.44,.027,3.59,.044)
                # Side wall wash lighting and two door pulls each side.
                for dx in (.18, -.18):
                    box('gold',side*4.75+dx,y+1.18,9.53,.044,.61,.046)
    # Full-height terrace at the crown. Dedicated lamellas read from below.
    box('soffit',0,ROOF-.092,11.57,19.17,.24,4.79)
    box('line',0,ROOF-.24,13.32,18.26,.051,.11,'df')
    for i in range(-18,19):
        box('bronze',.51*i,ROOF-.232,11.22,.055,.086,3.46,'frdl')


def crown():
    box('black', 0,ROOF+.14,0,44.38,.64,28.42)
    box('trim', 0,ROOF+.515,0,44.63,.11,28.7)
    box('bronze', 0,ROOF-.694,13.91,19.41,1.31,.51)
    box('gold', 0,ROOF-1.322,14.11,19.36,.11,.22)
    box('line', 0,ROOF-1.5,14.08,18.65,.057,.084)
    for side in (-1,1):
        box('gold',side*9.294,ROOF-3.56,14.08,.116,4.2,.17)
        box('low',side*9.137,ROOF-3.6,14.08,.061,4.24,.081)
    box('grille', 0,123.64,-2,17.4,2.68,13.23)
    box('black', 0,124.974,-2,17.59,.052,13.37)
    for j in range(10):
        box('black', 0,122.67+.23*j,4.648,17.21,.077,.11,'fdu')
    for i in (-1,1):
        for j in range(3):
            box('plinth', i*13.67,122.98,-8+3*j,4.39,.98,2.5)
            column('black', i*13.67,123.47,-8+3*j,1,.024,14)


def podium():
    box('plinth', 0,.146,0,47.1,.292,28.8)
    box('stone', 0,.331,0,47.28,.077,28.92)
    box('black', 0,10.765,0,47.53,.67,30.57)
    box('stone', 0,11.088,0,47.76,.143,30.69)
    box('gold', 0,10.558,0,47.72,.078,30.64)
    box('soffit', 0,10.416,0,47.51,.085,30.53)
    box('core', 0,10.357,14.82,46.99,.026,.094,'df')
    for j in range(18):
        x = -22.5+(j+.5)*2.5
        glass('foyer', 7, x,5.34,12.9,2.5,10.26)
        glass('glaze', 0, x,5.34,-12.9,2.5,10.26,'b')
        if j != 9:
            box('bronze',x-1.25,5.33,12.94,.131,10.25,.224,'frl')
        box('black',x-1.25,5.33,-12.94,.17,10.25,.26,'brl')
    for side in (-1,1):
        for i in range(10):
            z = -12.9+(i+.5)*2.58
            glass('foyer', 4, 22.5*side,5.34,z,2.58,10.26,'l' if side < 0 else 'r')
            box('bronze',22.55*side,5.33,z-1.29,.16,10.26,.13)
        for x in (7.5, 17.5, 22.5):
            column('bronze', x*side,.3,13.32,.44,10.12,12)
            box('low',x*side-.26,5.32,13.686,.051,9.99,.08,'f')
        for i in range(5):
            x = (8.01+i*.375)*side
            box('gold',x,5.33,13.17,.111,10.06,.37,'frl')
    box('black',0,5.67,13.03,45.04,.175,.25)
    box('bronze',0,4.12,14.92,13.57,.34,4.24)
    box('stone',0,4.294,14.92,13.73,.083,4.34)
    box('line',0,4.058,17.068,13.49,.072,.057,'f')
    box('soffit',0,3.903,14.92,13.35,.13,4.19)
    for j in range(-7,8):
        box('core', j*.88,3.82,14.86,.049,.029,3.33,'df')
    for side in (-1,1):
        column('black',side*5.62,.29,15.72,.102,3.67)
        for j in range(3):
            box('bronze',side*(1.25+1.25*j),2.13,13.26,.083,3.45,.33)
            box('gold',side*(.155+1.25*j),1.57,13.49,.046,.83,.073)
        box('black',side*2.52,3.34,13.26,5.04,.096,.27)

    # Street edge lies exactly at z=20. Keep the central pavement clear.
    box('plinth',0,-.077,0,58,.234,40)
    box('stone',0,.061,0,57.9,.043,39.93)
    for j in range(-14,15):
        box('plinth',j*2,.083,17.23,.025,.006,5.44,'u')
    for z in (15.27, 17.62,19.89):
        box('plinth',0,.085,z,57.9,.007,.041,'u')
    for i in range(3):
        z = 16.31-i*.63
        box('stone',0,.13+i*.093,z,18.64,.111,.7)
        box('low',0,.144+i*.093,z+.358,18.56,.023,.024,'f')

    for side in (-1,1):
        box('plinth',side*25.19,.463,9.57,3.61,.787,12.9)
        box('black',side*25.19,.867,9.57,3.37,.025,12.65,'u')
        for i in range(3):
            planting(side*25.19,.875,5.77+i*4.34,4.65+i*.38)
        for i in range(12):
            foliage('leaf' if i%2 else 'bush', side*25.19,1.081,3.81+i,.99,.43,1.19)
        box('low',side*25.19,.822,16.04,3.56,.059,.082,'f')
        for i in range(3):
            seat(side*(13.34+i*3.28),.093,16.56)
        for i in range(4):
            x = side*(5.88+2.38*i)
            column('black',x,.073,18.47,.117,.72)
            column('core',x,.7,18.47,.124,.055)


def realize():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    mats = materials(window_texture())
    for key, batch in batches.items():
        name = mats[key].name
        geo = bpy.data.meshes.new(name)
        geo.from_pydata(batch.vertices, [], batch.faces)
        geo.materials.append(mats[key])
        if batch.uv:
            tex = geo.uv_layers.new(name="Facade atlas")
            for loop, uv in zip(tex.data, batch.uv):
                loop.uv = uv
        geo.update()
        obj = bpy.data.objects.new(name, geo)
        scene.collection.objects.link(obj)
    return scene


def presentation(scene):
    """Source-file studio rig. The web camera, sun, and city live in Three."""
    rig = bpy.data.collections.new("Dusk studio — Blender only")
    scene.collection.children.link(rig)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 96
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100

    def place(data, origin, target):
        obj = bpy.data.objects.new(data.name, data)
        rig.objects.link(obj)
        obj.location = origin
        obj.rotation_euler = (Vector(target)-Vector(origin)).to_track_quat('-Z','Y').to_euler()
        return obj

    # Parallel optical axes keep the architectural verticals straight.
    def camera(name, distance, height, focal):
        data = bpy.data.cameras.new(name)
        data.lens = focal
        data.clip_start, data.clip_end = .04, 2100
        data.passepartout_alpha = .94
        return place(data, (0, -distance, height), (0, 0, height))

    scene.camera = camera("01 · Street elevation", 354, 62.5, 46)
    camera("02 · Atrium approach", 52.5, 66.25, 38)
    camera("03 · Upper terrace", 28, 66.25, 26)

    # A warm rim from screen left, broad sky reflection and lobby bounce.
    sun = bpy.data.lights.new("Warm rim", 'SUN')
    sun.color = (1., .61, .36)
    sun.energy, sun.angle = 3.6, .123
    place(sun, (-81, 69, 86), (0, 0, 62))

    def softbox(name, color, watts, size, origin, target):
        light = bpy.data.lights.new(name, 'AREA')
        light.shape = 'RECTANGLE'
        light.size, light.size_y = size
        light.color = color
        light.energy = watts
        place(light, origin, target)

    softbox("City sky", (.59,.72,1.), 244000, (82,149), (59,-113,121), (0,0,74))
    softbox("Bronze bounce", (1.,.61,.35), 93000, (43,85), (-67,-74,49), (0,0,54))
    softbox("Forecourt", (1.,.69,.45), 8700, (30,16), (0,-43,9), (0,-14,5))

    # A procedural dusk environment travels with the source, without HDRI files.
    world = bpy.data.worlds.new("Dusk • graduated horizon")
    scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    sky = nodes.get("Background")
    sky.inputs["Strength"].default_value = 1.07
    sky.location = (100,0)
    coordinates = nodes.new("ShaderNodeTexCoord")
    coordinates.location = (-1060,0)
    axes = nodes.new("ShaderNodeSeparateXYZ")
    axes.location = (-850,0)
    remap = nodes.new("ShaderNodeMapRange")
    remap.location = (-630,0)
    remap.inputs['From Min'].default_value = -.265
    remap.inputs['From Max'].default_value = .265
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.location = (-360,0)
    colors = ramp.color_ramp
    colors.interpolation = 'EASE'
    colors.elements[0].color = rgb('323342')
    colors.elements[1].color = rgb('566489')
    for at, color in [(.20,'55546A'),(.30,'C68468'),(.38,'FCD5A8'),(.55,'E4BDC7'),(.76,'A4ADD2')]:
        colors.elements.new(at).color = rgb(color)
    links.new(coordinates.outputs["Generated"], axes.inputs["Vector"])
    links.new(axes.outputs["Z"], remap.inputs["Value"])
    links.new(remap.outputs["Result"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], sky.inputs["Color"])


def export(out):
    curtain_wall(-15.8,14,12.4,6)
    curtain_wall( 15.8,14,12.4,6)
    curtain_wall(-22,0,28,12,'l')
    curtain_wall( 22,0,28,12,'r')
    curtain_wall( 0,-14,44,18,'b')
    atrium()
    crown()
    podium()
    scene = realize()
    bpy.ops.export_scene.gltf(
        filepath=str(out/'tower.glb'), export_format="GLB", export_yup=True,
        export_materials='EXPORT', export_normals=True, export_texcoords=True,
        export_animations=False, export_cameras=False, export_lights=False,
    )
    presentation(scene)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'tower.blend'), compress=True)


if __name__ == '__main__':
    export(destination())
