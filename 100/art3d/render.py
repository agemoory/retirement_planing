import bpy,sys,time
a=sys.argv;bpy.ops.wm.open_mainfile(filepath=a[1]);s=bpy.context.scene;out=a[2];spp=int(a[3]);w=int(a[4]);L=eval(a[5]);s.render.engine='CYCLES';c=s.cycles;c.samples=spp;c.use_denoising=True;c.adaptive_threshold=.04;c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=2;c.transparent_max_bounces=6;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=3
s.render.use_persistent_data=True;s.render.resolution_x=w;s.render.resolution_y=w*16//9;s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=.5;s.render.use_motion_blur=len(a)>6;s.render.motion_blur_shutter=.35
import os
for f in L:
    p=f'{out}{f:04d}.png'
    if os.path.exists(p):continue
    t=time.time();s.frame_set(f);s.render.filepath=p;bpy.ops.render.render(write_still=True);print('T',f,round(time.time()-t,1),flush=True)
