# Run: blender -b -t 4 --python tools/wall_xray.py
import bpy, math
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(name,color,rough=.7):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
    return m
wood=mat('Timber',(.55,.32,.15));clad=mat('Graphite',(.045,.05,.05));wool=mat('Mineral wool',(.65,.55,.24));osb=mat('OSB',(.58,.36,.16));mem=mat('Wind barrier',(.08,.13,.16));vap=mat('Vapor barrier',(.35,.48,.56));finish=mat('Gypsum',(.85,.83,.78))
# X is depth, Y is width, Z is height. Exterior to interior.
# OSB 12 mm is a provisional visualization assumption, not a specification.
layers=[('01 Facade',.020),('02 Vent cavity',.040),('03 Wind membrane',.001),('04 OSB provisional',.012),('05 Frame insulation',.150),('06 Vapor barrier',.001),('07 Insulated service zone',.050),('08 Interior finish',.0125)]
def box(name,x,y,z,dx,dy,dz,material):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=bpy.context.object;o.name=name;o.dimensions=(dx,dy,dz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material)
    return o
W,H=1.8,2.4
x=0
for i,(name,t) in enumerate(layers):
    c=x+t/2
    # Each layer is a separate collection for interactive visibility.
    col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
    before=set(bpy.data.objects)
    if i==0:
        for j in range(12):box(name,c,-W/2+.075+j*.15,H/2,t,.147,H,clad)
    elif i==1:
        for y in [-.875,-.3,.3,.875]:box(name,c,y,H/2,t,.045,H,wood)
    elif i==4:
        for y in [-.8775,-.2875,.3025,.8775]:box('Stud',c,y,H/2,t,.045,H,wood)
        for a,b in [(-.855,-.31),(-.265,.28),(.325,.855)]:box('150 mm wool',c,(a+b)/2,H/2,t,b-a,H-.09,wool)
        for z in [.0225,H-.0225]:box('Plate',c,0,z,t,W,.045,wood)
    elif i==6:
        for z in [.0225,.6,1.2,1.8,H-.0225]:box('Horizontal service batten',c,0,z,t,W,.045,wood)
        for a,b in [(.045,.5775),(.6225,1.1775),(1.2225,1.7775),(1.8225,H-.045)]:box('50 mm wool',c,0,(a+b)/2,t,W,b-a,wool)
    else:box(name,c,0,H/2,t,W,H,{2:mem,3:osb,5:vap,7:finish}[i])
    for o in set(bpy.data.objects)-before:
        for old in list(o.users_collection):old.objects.unlink(o)
        col.objects.link(o)
        o['layer_index']=i
    x+=t
bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath('//wall_xray.blend'))
bpy.ops.export_scene.gltf(filepath=bpy.path.abspath('//wall_xray.glb'),export_format='GLB',export_extras=True)
