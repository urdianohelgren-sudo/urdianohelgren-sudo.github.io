import {T,clamp,rng,sin,cos,PI,tau,mix,smooth,repeatCm} from './lib.js'

// Tileable low-frequency variations, twill, leather grain and directional hair fibres.
// The same deterministic pixels are embedded in the glTF material at export.
function field(n,m,rand){
 const a=Float32Array.from({length:n*m},()=>rand()*2-1)
 return (x,y)=>{
 x=(x%1+1)%1*n;y=(y%1+1)%1*m
 const i=x|0,j=y|0,h=(i+1)%n,k=(j+1)%m
 const u=smooth(0,1,x-i),v=smooth(0,1,y-j)
 return mix(mix(a[j*n+i],a[j*n+h],u),mix(a[k*n+i],a[k*n+h],u),v)
 }
}
export function pixels(kind){
 const size=kind==='hair'?256:128
 const rand=rng(3845),coarse=field(8,8,rand),grain=field(44,44,rand)
 const thread=field(132,4,rand),secondary=field(58,3,rand),fold=field(31,2,rand)
 const data=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 const u=i/size,v=j/size,n=rand()*2-1,g=grain(u,v),c=coarse(u,v)
 let val
 if(kind==='hair'){
 const x=u+.009*fold(u,v)+.005*sin(tau*(v+u*3))
 val=162+95*thread(x,v)+52*secondary(x,v)+31*fold(u,v)+8*n
 }else if(kind==='skin'){
 val=237+11*n+6*g+3*c
 }else if(kind==='leather'){
 val=224+13*n+25*g+11*c-10*Math.abs(cos(tau*(u*5+v*7)+c*3.3))
 }else{
 const ox=(u+.15*g/size)*tau,oy=(v+.17*c/size)*tau
 const twill=sin(26*ox+26*oy)*.52+cos(38*ox+2*sin(22*oy))*.33+cos(46*oy+sin(25*ox))*.28
 val=kind==='velvet'?203+39*n+43*twill+24*g+12*c:225+18*n+32*twill+10*g+6*c
 }
 const k=(i+j*size)*4
 data[k]=data[k+1]=data[k+2]=clamp(Math.round(val),42,255)
 data[k+3]=255
 }
 return {size,data}
}
export function surfaces(root){
 root.traverse(o=>{
 if(!o.isMesh||!repeatCm[o.material.name]||o.material.map)return
 const m=o.material,kind=m.name,{data,size}=pixels(kind)
 const map=new T.DataTexture(data,size,size,T.RGBAFormat)
 map.name=kind+'_grain';map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=kind==='hair'?4:2
 map.needsUpdate=true
 m.map=m.bumpMap=map
 m.bumpScale=({hair:.679,skin:.212,silk:.424,matte:.262,velvet:.697,leather:.464})[kind]
 if(kind==='hair'){
 const details=new Uint8Array(data.length)
 for(let i=0;i<data.length;i+=4){
 const rough=clamp(318-data[i]*.717,107,251)
 details[i]=details[i+1]=details[i+2]=rough;details[i+3]=255
 }
 const grain=new T.DataTexture(details,size,size,T.RGBAFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.anisotropy=4
 grain.needsUpdate=true
 m.roughnessMap=grain
 }
 m.needsUpdate=true
 })
}