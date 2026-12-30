"""Build the editable prototype asset with Blender 4.5 in background mode.

blender --background --factory-startup --python tools/build-nhat-v2.py -- assets/nhat-v2.glb
"""

import math
from pathlib import Path
import sys

import bmesh
import bpy
from mathutils import Vector


def coordinates(v):
    """Author in Three.js coordinates and let the glTF exporter restore them."""
    x, y, z = v
    return Vector((x, -z, y))


def linear_rgb(hex_color):
    rgb = (int(hex_color[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return tuple(c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb)


def material(name, color, roughness=.72, metalness=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*linear_rgb(color), 1)
    m.use_nodes = True
    surface = m.node_tree.nodes.get('Principled BSDF')
    surface.inputs['Base Color'].default_value = m.diffuse_color
    surface.inputs['Roughness'].default_value = roughness
    surface.inputs['Metallic'].default_value = metalness
    return m


def empty(name, parent=None, point=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = coordinates(point)
    return obj


def mesh(name, parent, vertices, faces, finish):
    data = bpy.data.meshes.new(name)
    data.from_pydata([coordinates(vertex) for vertex in vertices], [], faces)
    data.materials.append(finish)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    for face in data.polygons:
        face.use_smooth = True
    return obj


def section_at(near, t):
    before, start, end, after = near
    height = end[0] - start[0]
    result = [start[0] + height*t]
    for i in range(1, len(start)):
        tangent_in = height*(end[i]-before[i])/(end[0]-before[0])
        tangent_out = height*(after[i]-start[i])/(after[0]-start[0])
        a, b = start[i], end[i]
        result.append((1+2*t)*(1-t)**2*a+t*(1-t)**2*tangent_in+(3-2*t)*t*t*b+t*t*(t-1)*tangent_out)
    return result


def loft(name, parent, finish, rows, deform=None, omit=None, segments=64, divisions=4):
    # Rows are height, half width, front, back, lateral offset.
    rings = []
    for i in range(len(rows) - 1):
        near = [rows[j] for j in (max(0, i - 1), i, i + 1, min(len(rows) - 1, i + 2))]
        rings += [section_at(near,k/divisions) for k in range(divisions)]
    rings.append(rows[-1])
    vertices = []
    faces = []
    for i, (y, width, front, back, x_offset) in enumerate(rings):
        for j in range(segments):
            a = j * math.tau / segments
            x = width * math.sin(a) + x_offset
            z = (front + back + (front - back) * math.cos(a)) / 2
            vertices.append(deform(x, y, z, a) if deform else (x, y, z))
            if i < len(rings) - 1 and not (omit and omit(i, a)):
                k = i*segments + j
                n = i*segments + (j + 1) % segments
                faces.append((k, n, n + segments, k + segments))
    faces += [tuple(reversed(range(segments))), tuple(range(len(vertices) - segments, len(vertices)))]
    return mesh(name, parent, vertices, faces, finish), vertices


def sphere(name, parent, finish, center, radii, segments=42, layers=24):
    rows = []
    for i in range(layers + 1):
        angle = -.5*math.pi + math.pi*i/layers
        width = max(.001, math.cos(angle))
        rows.append((center[1]+radii[1]*math.sin(angle), radii[0]*width,
                     center[2]+radii[2]*width, center[2]-radii[2]*width, center[0]))
    obj, _ = loft(name, parent, finish, rows, segments=segments, divisions=1)
    return obj


def bevel_curve(name, parent, finish, points, width, cyclic=False):
    if cyclic:
        points = points + [points[0]]
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 6
    curve.bevel_depth = width
    curve.bevel_resolution = 3
    curve.use_fill_caps = True
    spline = curve.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for bp, point in zip(spline.points, points):
        bp.co = (*coordinates(point), 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    curve.materials.append(finish)
    return obj


def gaussian(a, b):
    return math.exp(-a*a-b*b)


def smooth(a, b, value):
    t = min(1, max(0, (value-a)/(b-a)))
    return t*t*(3-2*t)


def morph(obj, basis, name, move):
    if not obj.data.shape_keys:
        obj.shape_key_add(name='Basis')
    key = obj.shape_key_add(name=name)
    key.slider_min = -1
    for i, vertex in enumerate(basis):
        key.data[i].co = coordinates(move(*vertex))


def make_head(root, finishes):
    skin, lips, inside, hair, frame, iris, ink, sclera, white, metal = finishes
    anchor = empty('HeadAnchor', root, (0, 2.881, .063))
    rows = [
        (-.252,.008,.06,.048,0), (-.239,.066,.136,.003,0), (-.211,.115,.168,-.049,0),
        (-.180,.148,.185,-.088,0), (-.154,.170,.195,-.12,0), (-.134,.182,.200,-.145,0),
        (-.129,.185,.201,-.152,0), (-.126,.187,.201,-.157,0), (-.114,.193,.199,-.167,0),
        (-.086,.201,.197,-.181,0), (-.049,.213,.202,-.196,0), (-.009,.220,.204,-.205,0),
        (.040,.223,.205,-.211,0), (.096,.222,.207,-.215,0), (.154,.210,.194,-.207,0),
        (.206,.185,.171,-.184,0), (.248,.148,.140,-.153,0), (.281,.096,.089,-.116,0),
        (.303,.029,.013,-.058,0), (.306,.002,-.01,-.017,0),
    ]

    def face_deform(x, y, z, a):
        if math.cos(a) <= 0:
            return x, y, z
        side = abs(x)
        z += .016*gaussian((side-.116)/.087, (y+.056)/.069)
        z -= .005*gaussian((side-.093)/.048, (y-.025)/.037)
        z += .043*gaussian(x/.032, (y+.047)/.065)
        z += .010*gaussian((side-.031)/.020, (y+.064)/.021)
        z += .009*gaussian(x/.070, (y+.126)/.037)
        return x, y, z

    def mouth_opening(row, a):
        # The split runs through the actual facial surface, with its ends bonded to the cheeks.
        return 24 <= row < 28 and math.cos(a + math.pi/96) > .948

    face_skin = skin.copy()
    face_skin.name = 'Warm skin with cheek and lip shading'
    tone = face_skin.node_tree.nodes.new('ShaderNodeVertexColor')
    tone.layer_name = 'FaceColor'
    base_color = face_skin.node_tree.nodes.get('Principled BSDF').inputs['Base Color']
    face_skin.node_tree.links.new(tone.outputs['Color'], base_color)
    face, points = loft('Face', anchor, face_skin, rows, face_deform, mouth_opening, segments=96)
    colors = face.data.color_attributes.new(name='FaceColor', type='FLOAT_COLOR', domain='POINT')
    base, cheek, lip = map(linear_rgb, ['df9e7e','db8b75','b8796c'])
    for i, (x,y,z) in enumerate(points):
        weight = .46 * gaussian((abs(x)-.127)/.062,(y+.068)/.050)*smooth(.085,.175,z)
        rim = .44 * gaussian(x/.056,(y+.127)/.012)*smooth(.15,.203,z)
        color = tuple(((1-weight)*b+weight*c)*(1-rim)+rim*d for b,c,d in zip(base,cheek,lip))
        colors.data[i].color = (*color, 1)

    def jaw(x, y, z):
        front = smooth(.06, .171, z)
        lower = 1-smooth(-.140, -.127, y)
        chin = gaussian(x/.137, (y+.183)/.123)
        return x, y-.063*front*lower*chin, z-.017*front*lower*chin

    def smile(x, y, z):
        weight = smooth(.11, .19, z)*gaussian((y+.129)/.052, (abs(x)-.071)/.048)
        return x* (1+.07*weight), y+.022*weight, z+.004*weight

    def round_mouth(x, y, z):
        weight = smooth(.14, .207, z)*gaussian((y+.130)/.049, x/.095)
        return x*(1-.30*weight), y, z+.018*weight

    morph(face, points, 'JawOpen', jaw)
    morph(face, points, 'Smile', smile)
    morph(face, points, 'Round', round_mouth)
    cavity = empty('MouthWell', anchor, (0,-.130,.198))
    sphere('MouthInterior', cavity, inside, (0,0,0), (.066,.013,.015))
    # Fine tint around the seam follows the sculpted lip. The skin retains a continuous silhouette.
    lip_points = []
    for i in range(-20,21):
        x = i*.060/20
        y = -.128+.0025*(x/.060)**2
        a = math.asin(x/.186)
        z = .024+.177*math.cos(a)
        vertex = face_deform(x,y,z,a)
        lip_points.append((x,y,vertex[2]+.003))
    bevel_curve('LipSeam', anchor, lips, lip_points, .0026)

    for side, tag in [(-1, 'L'), (1, 'R')]:
        sphere('Ear'+tag, anchor, skin, (.215*side,-.032,-.004), (.027,.048,.027))
        sphere('Concha'+tag, anchor, lips, (.222*side,-.033,.015), (.012,.024,.009))
        eye = empty('Eye'+tag, anchor, (.091*side,.025,.185))
        eye.rotation_euler.y = .09*side
        sphere('EyeWhite'+tag, eye, sclera, (0, 0, .007), (.058,.028,.019))
        look = empty('Look'+tag, eye)
        sphere('Iris'+tag, look, iris, (0, .002, .024), (.020,.022,.007))
        sphere('Pupil'+tag, look, ink, (0, .002, .029), (.011,.014,.004))
        sphere('Catchlight'+tag, look, white, (-.006, .009, .033), (.0047,.0047,.0016), 18, 12)
        lash = [(x, .026*(max(0, 1-(x/.057)**2)**.65) + .002, .016+.008*(1-(x/.057)**2))
                for x in (i*.057/20 for i in range(-20, 21))]
        bevel_curve('UpperLid'+tag, eye, lips, lash, .0033)
        brow_anchor = empty('Brow'+tag, anchor, (.099*side,.088,.191))
        brow = [(side*x, y, z) for x, y, z in [(-.053,-.003,.010),(-.037,.005,.017),(-.017,.011,.018),
                (.011,.012,.016),(.033,.007,.012),(.052,.001,.001)]]
        bevel_curve('BrowShape'+tag, brow_anchor, ink, brow, .007)
        rim_center = .093*side
        rim = []
        for i in range(100):
            a = i*math.tau/100
            x = math.copysign(abs(math.cos(a))**.73, math.cos(a))
            y = math.copysign(abs(math.sin(a))**.73, math.sin(a))
            rim.append((rim_center+.075*x, .023+.047*y+.006*side*x, .232-.019*side*x))
        bevel_curve('GlassesRim'+tag, anchor, frame, rim, .0051, True)
        bevel_curve('GlassesTemple'+tag, anchor, frame, [(side*.166,.027,.217),
                    (side*.190,.029,.174), (side*.216,.008,.019), (side*.216,-.002,-.001)], .0042)
        sphere('GlassesHinge'+tag, anchor, metal, (.164*side,.031,.216), (.007,.0037,.0034), 18, 12)
    bevel_curve('GlassesBridge', anchor, frame, [(-.024,.035,.243),(-.013,.046,.243),
                (0,.05,.244),(.013,.046,.243),(.024,.035,.243)], .005)

    # One cap with a continuous swept edge and broad sculpted ridges.
    cap_vertices, cap_faces = [], []
    spokes, levels = 144, 42
    for i in range(levels + 1):
        u = max(.003, i / levels)
        for j in range(spokes):
            a = j*math.tau/spokes
            front = math.cos(a)
            line = -.077 + .210*smooth(-.01,.96,front)
            line += .033*math.exp(-((math.sin(a)+.37)/.255)**2)*smooth(.5,.95,front)
            line -= .033*math.exp(-((math.sin(a)-.39)/.33)**2)*smooth(.5,.95,front)
            line += .008*math.sin(7*a+.7)*smooth(.5,.93,front)
            phi = u*math.acos((line-.057)/.286)
            swept = a + .078*math.sin(phi)*smooth(.32,1,u)
            groove = math.sin(11*(a+.71*phi)+.29*math.sin(3*a))
            relief = (.0048*groove + .009*math.cos(5*(a+.65*phi)))*math.sin(phi)*smooth(.08,.36,u)
            root_taper = 1-.022*smooth(.85,1,u)
            x = (.249+relief)*root_taper*math.sin(phi)*math.sin(swept) - .014*(math.cos(phi)**2)
            z = (.253+relief)*root_taper*math.sin(phi)*math.cos(swept)-.016
            y = .057 + (.288+relief)*math.cos(phi) + .026*math.exp(-((math.sin(a)+.47)/.58)**2)*math.sin(phi)*smooth(.32,.73,front)
            cap_vertices.append((x,y,z))
            if i < levels:
                k = i*spokes + j
                n = i*spokes + (j+1)%spokes
                cap_faces.append((n,k,k+spokes,n+spokes))
    top = tuple(range(spokes))
    cap_faces.append(top)
    scalp = mesh('HairCap', anchor, cap_vertices, cap_faces, hair)
    solid = scalp.modifiers.new('Hairline thickness', 'SOLIDIFY')
    solid.thickness = .008


def join_and_remesh(parts, name, parent, finish):
    bpy.ops.object.select_all(action='DESELECT')
    for part in parts:
        part.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    obj.parent = parent
    obj.data.remesh_voxel_size = .0026
    bpy.ops.object.voxel_remesh()
    obj.data.materials.clear()
    obj.data.materials.append(finish)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    polish = obj.modifiers.new('Soften finger webs', 'SMOOTH')
    polish.factor = .62
    polish.iterations = 3
    bpy.ops.object.modifier_apply(modifier=polish.name)
    return obj


def taper_thumb(name, parent, finish, points, spans):
    vertices, faces = [], []
    count = 20
    for i, point in enumerate(points):
        axis = (Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
        x = axis.cross(Vector((0,0,1))).normalized()
        z = x.cross(axis).normalized()
        for j in range(count):
            a = j*math.tau/count
            vertices.append(tuple(Vector(point)+spans[i]*(x*math.cos(a)+z*.82*math.sin(a))))
            if i+1 < len(points):
                left = i*count+j
                right = i*count+(j+1)%count
                faces.append((left,right,right+count,left+count))
    faces.append(tuple(reversed(range(count))))
    faces.append(tuple(range(len(vertices)-count,len(vertices))))
    obj = mesh(name,parent,vertices,faces,finish)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(obj.data)
    bm.free()
    return obj


def make_hand(root, side, tag, skin):
    anchor = empty('HandAnchor'+tag, root, (.377*side, 1.356, 0))
    palm_rows = [(-.139,.057,.018,-.019,0),(-.117,.065,.028,-.026,0),(-.087,.067,.035,-.040,0),
                 (-.052,.062,.036,-.039,0),(-.021,.052,.031,-.033,0),(.008,.045,.026,-.029,0),(.023,.041,.023,-.026,0)]
    main, _ = loft('Palm'+tag, anchor, skin, palm_rows, segments=40)
    digit_widths = (.0165,.0172,.0157,.0141)
    digit_lengths = (.104,.119,.109,.087)
    roots = [side*(i-1.5)*.032 for i in range(4)]
    names = ['index','middle','ring','little']
    finger_data = []
    for i, (x,length,width) in enumerate(zip(roots,digit_lengths,digit_widths)):
        r = -.117 + (.011 if i==3 else 0)
        spread = side*(i-1.7)*.006
        rows = []
        for u,rad in [(1.03,.004),(1,.009),(.91,width*.74),(.68,width*.79),(.49,width*.85),(.27,width*.92),(0,width),(-.15,width*1.04)]:
            rows.append((r-u*length,rad,.012-u*.013+rad*.77,.012-u*.013-rad*.79,x+spread*u))
        digit, _ = loft('Digit', anchor, skin, rows, segments=26)
        finger_data.append((names[i],x,r,spread,length,digit))
    thumb_points = [(-side*.041,-.039,-.014),(-side*.057,-.055,-.021),(-side*.072,-.080,-.030),
                    (-side*.083,-.104,-.038),(-side*.085,-.123,-.044),(-side*.083,-.133,-.047)]
    thumb = taper_thumb('Thumb'+tag, anchor, skin, thumb_points, [.019,.024,.022,.018,.014,.006])
    hand = join_and_remesh([main,*[f[-1] for f in finger_data],thumb], 'HandMesh'+tag, anchor, skin)

    armature = bpy.data.armatures.new('HandSkeleton'+tag)
    arm = bpy.data.objects.new('HandSkeleton'+tag, armature)
    bpy.context.collection.objects.link(arm)
    arm.parent = anchor
    hand.parent = arm
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')

    def bone(name, a, b, parent=None):
        item = armature.edit_bones.new(tag + '_' + name)
        item.head, item.tail = coordinates(a), coordinates(b)
        item.parent = parent
        return item

    palm = bone('palm', (0,.025,0), (0,-.112,.004))
    for name,x,r,spread,length,_ in finger_data:
        joints = [(x+spread*u,r-length*u,.012-u*.013) for u in (0,.43,.73,1.01)]
        parent = palm
        for i in range(3):
            parent = bone(name+str(i), joints[i], joints[i+1], parent)
    thumb_base = bone('thumb0', thumb_points[1], thumb_points[3], palm)
    bone('thumb1', thumb_points[3], thumb_points[-1], thumb_base)
    bpy.ops.object.mode_set(mode='OBJECT')
    groups = {b.name[len(tag)+1:]: hand.vertex_groups.new(name=b.name) for b in armature.bones}
    for vertex in hand.data.vertices:
        x, z, y = vertex.co
        z = -z
        side_x = x*side
        rthumb = smooth(.051,.079,-side_x)*(1-smooth(.129,.152,-y))*smooth(.024,.063,-y)
        rthumb *= 1-smooth(-.019,.018,z)
        palm_mix = 1-smooth(.106,.142,-y)
        finger = min(finger_data, key=lambda item: abs(x-item[1]-item[3]*smooth(.11,.21,-y)))
        name, _, start, _, length, _ = finger
        u = (start-y)/length
        beyond_pip = smooth(.34,.54,u)
        beyond_dip = smooth(.65,.81,u)
        weights = {'palm': (1-rthumb)*palm_mix,
                   name+'0': (1-rthumb)*(1-palm_mix)*(1-beyond_pip),
                   name+'1': (1-rthumb)*(1-palm_mix)*beyond_pip*(1-beyond_dip),
                   name+'2': (1-rthumb)*(1-palm_mix)*beyond_pip*beyond_dip,
                   'thumb0': rthumb*(1-smooth(.093,.115,-y)),
                   'thumb1': rthumb*smooth(.093,.115,-y)}
        total = sum(weights.values())
        for name, weight in weights.items():
            if weight > .0001:
                groups[name].add([vertex.index], weight/total, 'REPLACE')
    skinning = hand.modifiers.new('Finger deformation', 'ARMATURE')
    skinning.object = arm


def make_outfit(root, skin, cloth, rib):
    torso = empty('BodyAnchor', root, (0,1.565,0))
    loft('Neck', torso, skin, [(.79,.105,.119,-.098,0),(.95,.101,.137,-.079,0),
         (1.116,.105,.142,-.066,0),(1.281,.110,.157,-.061,0),(1.302,.116,.153,-.055,0)])
    loft('Shirt', torso, cloth, [(-.126,.371,.265,-.254,0),(-.104,.383,.263,-.254,0),
         (.031,.369,.249,-.247,0),(.304,.337,.223,-.226,0),(.537,.348,.224,-.230,0),
         (.712,.382,.210,-.200,0),(.786,.387,.177,-.183,0),(.850,.338,.158,-.162,0),
         (.892,.226,.150,-.133,0),(.932,.153,.139,-.104,0),(.947,.137,.135,-.097,0)])
    loft('CrewNeck', torso, rib, [(.906,.162,.145,-.123,0),(.930,.155,.141,-.110,0),
                                (.948,.141,.135,-.096,0),(.956,.130,.132,-.091,0)])
    for side, tag in [(-1, 'L'), (1, 'R')]:
        arm = empty('ArmAnchor'+tag, root, (.377*side,2.321,0))
        loft('ArmSkin'+tag, arm, skin, [(-.995,.039,.029,-.030,0),(-.952,.045,.036,-.038,0),(-.928,.05,.045,-.047,0),
             (-.808,.061,.055,-.053,0),(-.664,.068,.065,-.067,0),(-.529,.075,.069,-.071,0),
             (-.436,.081,.073,-.077,0),(-.267,.098,.102,-.105,0),(-.091,.092,.099,-.104,0)])
        loft('Sleeve'+tag, arm, cloth, [(-.393,.118,.140,-.143,0),(-.376,.126,.145,-.147,0),
             (-.315,.135,.153,-.151,0),(-.185,.144,.155,-.160,-.012*side),(-.051,.136,.162,-.158,-.029*side),
             (.039,.099,.130,-.128,-.044*side),(.078,.037,.071,-.070,-.058*side),(.089,.014,.042,-.040,-.063*side)])
        loft('SleeveEdge'+tag, arm, rib, [(-.392,.119,.140,-.144,0),(-.383,.123,.144,-.146,0),
             (-.373,.129,.149,-.150,0)])


def main():
    path = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    skin = material('Warm matte skin', 'df9e7e', .82)
    lips = material('Lids and lips', 'a96156', .77)
    inside = material('Mouth interior', '522e36', .86)
    hair = material('Dark swept hair', '272333', .71)
    frame = material('Dark olive acetate', '253133', .46)
    iris = material('Warm brown eyes', '693d2d', .57)
    ink = material('Dark detail', '211a22', .64)
    sclera = material('Ivory eye whites', 'f6e9da', .77)
    white = material('Eye catchlight', 'fff7de', .46)
    metal = material('Bronze hinge', 'b99564', .39, .25)
    cloth = material('Ink blue cotton', '283c53', .86)
    rib = material('Ink blue ribbing', '233044', .81)
    root = empty('NhatV2')
    make_head(root,(skin,lips,inside,hair,frame,iris,ink,sclera,white,metal))
    make_outfit(root,skin,cloth,rib)
    make_hand(root,-1,'L',skin)
    make_hand(root,1,'R',skin)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', export_skins=True,
                             export_morph=True, export_animations=False)


if __name__ == '__main__':
    main()
