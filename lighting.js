import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'

export function rigLights(scene){
 const rig=group(scene,'Studio')
 const amb=new T.HemisphereLight(0xfff3e9,0xa9afdc,.97)
 rig.add(amb)
 function sun(color,strength,x,y,z){
 const d=new T.DirectionalLight(color,strength);d.position.set(x,y,z)
 rig.add(d);return d
 }
 const key=sun(0xffead7,2.27,-65,71,62)
 const rim=sun(0xffbf77,5.33,-85,60,-82)
 const fill=sun(0xb4dafa,1.61,76,36,-48)
 const near=sun(0xfff3de,.25,0,6,90)
 return {key,rim,fill,near,amb,rig}
}
export function renderer(opts={}){
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,...opts})
 r.outputColorSpace=T.SRGBColorSpace
 return r
}
