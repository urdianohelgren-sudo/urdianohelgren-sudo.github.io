// Units in centimetres; the eyes face +Z, the spine runs along +Y.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export {T}
export const {PI,sin,cos,sqrt,pow,abs,max,min,exp,atan2,hypot}=Math,tau=2*PI,clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,t)=>a+(b-a)*t
export const sq=x=>x*x,gauss=(x,y=0)=>exp(-x*x-y*y)
export const smooth=(a,b,x)=>{let k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
export const V=(x,y,z)=>new T.Vector3(x,y,z), C=c=>new T.Color(c),inter=(a,b,t)=>C(a).lerp(C(b),clamp(t))
export const tint=(c,k)=>C(c).multiplyScalar(k)
export function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent?.add(g);return g
}
const mats=new Map()
export function material(kind='matte'){
 if(typeof kind==='object')return kind
 if(mats.has(kind))return mats.get(kind)
 const [roughness,metalness]=({skin:[.64,0],eye:[.89,.0],silk:[.49,.04],hair:[.43,.035],steel:[.36,.56],brass:[.38,.43],leather:[.53,.05],velvet:[.95,0],matte:[.82,0],ink:[.96,0],glass:[.24,.18]})[kind]
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:T.DoubleSide})
 m.name=kind
 if(kind==='ink')m.roughness=1
 mats.set(kind,m);return m
}
export function mesh(parent,g,col,kind='matte',name=''){
 if(!g.attributes.normal)g.computeVertexNormals()
 if(!g.attributes.color){
 const p=g.attributes.position,c=new Float32Array(p.count*3),color=typeof col==='function'?null:C(col)
 for(let i=0;i<p.count;i++){
 let cc=color||col(p.getX(i),p.getY(i),p.getZ(i),i)
 cc.toArray(c,i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 }
 g.deleteAttribute('uv')
 const m=new T.Mesh(g,material(kind));m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
export function sph(parent,center,scale,col,kind='matte',rot,segments=24){
 const g=new T.SphereGeometry(1,segments,Math.max(8,segments*2/3|0))
 g.scale(...scale)
 if(rot)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
 g.translate(...center)
 return mesh(parent,g,col,kind)
}
export function box(parent,center,dims,col,kind,rad=.08,rot,seg=2){
 const g=rad>0?new RoundedBoxGeometry(...dims,seg,rad):new T.BoxGeometry(...dims)
 if(rot)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
 g.translate(...center)
 return mesh(parent,g,col,kind)
}
export function grid(parent,nu,nv,point,col,kind='matte',wrap=false,reverse=false){
 const len=wrap?nu:nu+1,total=(nv+1)*len
 const xyz=new Float32Array(total*3),rgb=new Float32Array(total*3),idx=[]
 const color=typeof col==='function'?null:C(col)
 for(let j=0;j<=nv;j++)for(let i=0;i<len;i++){
 const u=i/nu,v=j/nv,o=j*len+i,p=point(u,v)
 xyz.set(p,o*3)
 ;(color||col(u,v,p)).toArray(rgb,o*3)
 if(j<nv&&i<nu){
 let a=o,b=j*len+(i+1)%len,c=o+len,d=b+len
 if(reverse)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setAttribute('color',new T.BufferAttribute(rgb,3))
 g.setIndex(idx)
 return mesh(parent,g,null,kind)
}
// Monotone cubic interpolation for non-uniform sculpture profiles.
export function profile(rows){
 const n=rows.length
 const m=rows.map((r,i)=>r.map((x,k)=>{
 const a=rows[max(i-1,0)],b=rows[min(i+1,n-1)]
 const l=(x-a[k])/(r[0]-a[0]),h=(b[k]-x)/(b[0]-r[0])
 return i===0?h:i===n-1?l:l*h<=0?0:2*l*h/(l+h)
 }))
 return y=>{
 let j=0
 while(j<n-2&&rows[j+1][0]<y)j++
 const a=rows[j],b=rows[j+1],d=b[0]-a[0],t=clamp((y-a[0])/d),f=t*t*(3-2*t)
 const out=[]
 for(let i=1;i<a.length;i++)out.push(mix(a[i],b[i],f)+d*t*(1-t)*((1-t)*m[j][i]-t*m[j+1][i]))
 return out
 }
}
export function path(rows,t){
 const n=rows.length-1,s=clamp(t)*n,j=min(n-1,Math.floor(s)),f=s-j
 const a=rows[max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[min(n,j+2)]
 return b.map((x,k)=>x+f*.5*(c[k]-a[k]+f*(2*a[k]-5*x+4*c[k]-d[k]+f*(3*(x-c[k])+d[k]-a[k]))))
}
export const line=(parent,rows,r,col,kind='matte',options={})=>{
 const {steps=max(6,(rows.length-1)*4),sides=7,axis,flat=1,roll=0}=options
 let last,frames=[]
 for(let i=0;i<=steps;i++){
 const t=i/steps,p=path(rows,t),a=path(rows,t-.0005),b=path(rows,t+.0005)
 const tangent=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
 let n=axis?V(...axis):last?last.clone():(abs(tangent.z)<.8?V(0,0,1):V(0,1,0))
 n.addScaledVector(tangent,-n.dot(tangent)).normalize()
 if(n.lengthSq()<.5)n=V(1,0,0).cross(tangent).normalize()
 if(roll)n.applyAxisAngle(tangent,typeof roll==='function'?roll(t):roll)
 let u=V().crossVectors(n,tangent).normalize()
 frames.push([p,n,u]);last=n
 }
 return grid(parent,sides,steps,(u,v)=>{
 const [p,n,b]=frames[Math.round(v*steps)],a=tau*u
 const radius=max(.0004,(typeof r==='function'?r(v):r)*(p[3]??1))
 const w=cos(a)*radius,h=sin(a)*radius*flat
 return [p[0]+b.x*w+n.x*h,p[1]+b.y*w+n.y*h,p[2]+b.z*w+n.z*h]
 },col,kind,true)
}
export function loft(parent,rows,col,kind,opt={}){
 const {u=48,v=rows.length*3,shape,reverse=false}=opt,sample=profile(rows)
 return grid(parent,u,v,(t,k)=>{
 let y=mix(rows[0][0],rows.at(-1)[0],k),[w,d,cx=0,cz=0]=sample(y),a=tau*t
 let x=cx+w*sin(a),z=cz+d*cos(a)
 return shape?shape(x,y,z,a,k,w,d,cx,cz):[x,y,z]
 },col,kind,true,reverse)
}
export function seam(parent,fn,r,col,kind='matte',steps=36,side=6){
 return line(parent,Array.from({length:steps+1},(_,i)=>fn(i/steps)),r,col,kind,{steps,sides:side})
}
export function batch(root){
 for(const g of [...root.children])if(g.isGroup)batch(g)
 if(root.userData.dynamic)return
 const byMat=new Map()
 for(const m of [...root.children])if(m.isMesh&&!m.isSkinnedMesh&&!m.userData.dynamic){
 if(!byMat.has(m.material))byMat.set(m.material,[])
 const arr=byMat.get(m.material)
 m.updateMatrix(); const geo=m.geometry.applyMatrix4(m.matrix)
 if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
 arr.push(geo);root.remove(m)
 }
 for(const [mat,list] of byMat){
 const geo=list.length===1?list[0]:mergeGeometries(list)
 mesh(root,geo,null,mat,root.name+'_'+mat.name)
 if(list.length>1)for(const g of list)g.dispose()
 }
}
export function stats(root){
 let meshes=0,tris=0,verts=0
 root.traverse(o=>{if(o.isMesh){meshes++;let g=o.geometry;verts+=g.attributes.position.count;tris+=(g.index?.count||g.attributes.position.count)/3}})
 return {meshes,tris,verts}
}
