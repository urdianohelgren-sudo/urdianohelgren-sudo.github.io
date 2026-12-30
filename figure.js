import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'
import {buildHead} from './head.js'
import {buildHair} from "./hair.js"
import {chestWear} from "./costume.js"
import {mantle} from "./cloak.js"
import {arms} from "./arms.js"
import {lowerBody} from "./legs.js"
import {equipment} from "./gear.js"
export function make(){
 const root=group(null,'Levi')
 const chest=group(root,'Spine',0,-50,0)
 const neck=group(chest,'Neck',0,42,0)
 const {head,eyes}=buildHead(neck);head.position.y=8
 buildHair(head)
 chestWear(chest)
 const {drape}=mantle(chest)
 const reach=arms(chest)
 const hips=lowerBody(root);equipment(hips)
 batch(root)
 let lastCover=NaN
 const pose=(yaw=0,pitch=0,k=0,blink=0,breath=0,wind=0)=>{
 chest.rotation.y=yaw*.12
 chest.position.y=-50+.19*breath
 drape.rotation.set(wind*.019,wind*.023,wind*.011)
 drape.position.set(-.16*wind,0,.29*wind)
 if(k!==lastCover){reach(k);lastCover=k}
 neck.rotation.order='YXZ';neck.rotation.set(pitch,yaw,-yaw*.065)
 const close=max(blink,smooth(.735,.91,k))
 for(const {track,g} of eyes){
 track(yaw*.83,-pitch*.64)
 g.scale.y=1-.962*close
 g.position.z=-.61*smooth(.59,.974,close)
 }
 }
 pose()
 return {root,head,eyes,chest,neck,pose}
}
