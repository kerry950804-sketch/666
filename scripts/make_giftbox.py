import bpy
import os

# 清空預設場景
bpy.ops.wm.read_factory_settings(use_empty=True)

# 材質輔助函式
def make_material(name, color, roughness=0.55, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat

mat_box = make_material("TeaGreenBox", (0.42, 0.52, 0.43), roughness=0.6)
mat_lid = make_material("TeaGreenLid", (0.31, 0.40, 0.32), roughness=0.52)
mat_ribbon = make_material("CreamRibbon", (0.96, 0.94, 0.89), roughness=0.35, metallic=0.08)

# 禮盒主體（尺寸約 2.0 x 2.0 x 0.48）
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.24))
box = bpy.context.active_object
box.name = "GiftBoxBody"
box.scale = (2.0, 2.0, 0.48)
box.data.materials.append(mat_box)

# 禮盒上蓋（略寬一點）
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.46))
lid = bpy.context.active_object
lid.name = "GiftBoxLid"
lid.scale = (2.06, 2.06, 0.12)
lid.data.materials.append(mat_lid)

# 十字緞帶 X
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.265))
rib_x = bpy.context.active_object
rib_x.name = "RibbonX"
rib_x.scale = (2.09, 0.24, 0.53)
rib_x.data.materials.append(mat_ribbon)

# 十字緞帶 Z
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.265))
rib_z = bpy.context.active_object
rib_z.name = "RibbonZ"
rib_z.scale = (0.24, 2.09, 0.53)
rib_z.data.materials.append(mat_ribbon)

# 頂部蝴蝶結（兩個小圓環）
for side in (-1, 1):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.14,
        minor_radius=0.045,
        location=(side * 0.14, 0, 0.56),
        rotation=(0.35, side * 0.55, 0),
    )
    bow = bpy.context.active_object
    bow.name = f"Bow_{'L' if side == -1 else 'R'}"
    bow.data.materials.append(mat_ribbon)

# 匯出成 glb
out_dir = r"c:\Users\user\Desktop\666\public\models"
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "giftbox.glb")

bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format="GLB",
    use_selection=False,
)
print(f"Exported giftbox.glb to {out_path}")
