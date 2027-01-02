// 쓰지 않는 동작 채널(크기, 이동, 손가락)을 뺀다: node trim.mjs in.glb out.glb
import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{prune,weld,resample,dedup}from'@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(process.argv[2]);
for(const a of d.getRoot().listAnimations())for(const c of a.listChannels()){const n=c.getTargetNode()?.getName()||'',p=c.getTargetPath();if(!(p==='rotation'||p==='translation'&&/hips/.test(n))||/f_|thumb|finger|IK|CTRL/i.test(n)){const s=c.getSampler();c.dispose();if(s&&!s.listParents().some(x=>x.propertyType==='AnimationChannel'))s.dispose()}}
await d.transform(weld(),resample(),dedup(),prune({keepAttributes:true,keepLeaves:true}));await io.write(process.argv[3],d);
