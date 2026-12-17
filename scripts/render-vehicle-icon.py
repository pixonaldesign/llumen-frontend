"""Render the Vehicles picker image (`public/asset-builder/map-types/vehicles.png`).

Puts a vehicle from llumen3Viz's model kit into the "Pillars" scene of the Llumen map
icons file, in that set's glass materials, camera and light, so it matches the others.

    blender --factory-startup -b "<Llumen Map Icons>.blend" -P scripts/render-vehicle-icon.py -- \
        --kit <llumen3viz>/scripts/vehicles --out public/asset-builder/map-types/vehicles.png

The .blend is only read.
"""
import argparse
import math
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

parser = argparse.ArgumentParser()
parser.add_argument("--kit", required=True)
parser.add_argument("--out", required=True)
parser.add_argument("--model", default="sedan")
parser.add_argument("--yaw", type=float, default=90)
parser.add_argument("--samples", type=int, default=512)
parser.add_argument("--body", default="Llumen • satin blue glass")
parser.add_argument("--glass", default="Llumen • ink blue glass")
parser.add_argument("--wheel", default="Llumen • ink blue glass")
parser.add_argument("--ortho", type=float, default=3.05)
parser.add_argument("--length", type=float, default=2.3)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])

sys.path.insert(0, args.kit)
import fleet  # noqa: E402
import vehicle_kit as kit  # noqa: E402

scene = next(s for s in bpy.data.scenes if "Pillars" in s.name)
bpy.context.window.scene = scene
for column in [o for o in scene.objects if o.name.startswith("Hex column")]:
    bpy.data.objects.remove(column, do_unlink=True)
body, glass, wheel = (bpy.data.materials[name] for name in (args.body, args.glass, args.wheel))

# The kit only knows which faces are windows while it insets them, so they are tagged there.
inset = bmesh.ops.inset_region


def inset_window(bm, **options):
    result = inset(bm, **options)
    for face in options["faces"]:
        face.material_index = 1
    return result


class Ops:
    def __getattr__(self, name):
        return inset_window if name == "inset_region" else getattr(bmesh.ops, name)


class Bmesh:
    ops = Ops()

    def __getattr__(self, name):
        return getattr(bmesh, name)


kit.bmesh = Bmesh()
spec = fleet.FLEET[args.model]()
parts = kit.build_vehicle_lod(spec, 0)
top = max((o.matrix_world @ Vector(corner)).z for o in parts for corner in o.bound_box)
for part in parts:
    for material in [wheel] if "_w" in part.name else [body, glass]:
        part.data.materials.append(material)
    part.matrix_world = (
        Matrix.Rotation(math.radians(args.yaw), 4, "Z")
        @ Matrix.Scale(args.length / spec.length, 4)
        @ Matrix.Translation((0, 0, -top / 2))
        @ part.matrix_world
    )

camera = scene.camera
camera.data.ortho_scale = args.ortho
bpy.context.view_layer.update()
view = camera.matrix_world.inverted()
seen = [view @ (o.matrix_world @ v.co) for o in parts for v in o.data.vertices]
middle = [(min(p[axis] for p in seen) + max(p[axis] for p in seen)) / 2 for axis in (0, 1)]
camera.location += camera.matrix_world.to_3x3() @ Vector((*middle, 0))

scene.cycles.samples = args.samples
scene.render.filepath = args.out
bpy.ops.render.render(write_still=True, scene=scene.name)
