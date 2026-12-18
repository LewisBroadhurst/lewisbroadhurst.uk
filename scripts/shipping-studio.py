"""Run blender -b -P scripts/shipping-studio.py from the project root."""
import bpy
# Orthographic material capture for Three.js
import os
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples = 12
s.render.resolution_x = s.render.resolution_y = 512
s.render.resolution_percentage = 100
s.world = bpy.data.worlds.new('Graphite')
s.world.color = (.024, .035, .06)
bpy.ops.object.camera_add(location=(0, 0, 6))
s.camera = bpy.context.object
s.camera.data.type = 'ORTHO'
s.camera.data.ortho_scale = 2
bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=128)
bpy.ops.object.shade_smooth()
metal = bpy.data.materials.new('Satin titanium')
metal.use_nodes = True
shader = metal.node_tree.nodes.get('Principled BSDF')
shader.inputs['Metallic'].default_value = .93
shader.inputs['Roughness'].default_value = .28
bpy.context.object.data.materials.append(metal)
for x,y,z,width,height,power in [
    (-3,1,4,1,8,520),(1,4,0,7,2,850),(4,0,-2,1,7,380),
    (-4,-2,-1,.5,6,450),(2,-3,4,4,.6,170),(0,0,5,2,6,95)
]:
    bpy.ops.object.light_add(type='AREA',location=(x,y,z))
    light = bpy.context.object
    light.rotation_euler = Vector((-x,-y,-z)).to_track_quat('-Z','Y').to_euler()
    light.data.shape = 'RECTANGLE'
    light.data.size, light.data.size_y = width,height
    light.data.energy = power
    light.data.color = (.78,.87,1)
s.render.image_settings.file_format = "JPEG"
s.render.image_settings.quality = 94
s.render.filepath = os.path.abspath('public/titanium.jpg')
bpy.ops.render.render(write_still=True)
