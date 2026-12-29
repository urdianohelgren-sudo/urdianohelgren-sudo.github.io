// A small orthographic CPU rasterizer for browsers without a WebGL2 context.
// Reuses the real articulated model and camera, including occlusion and depth.
import {T} from './lib.js'
export function software(canvas,model,cam){
 const ctx=canvas.getContext('2d',{alpha:true})
 const view=new T.Matrix4(),normal=new T.Matrix3()
 const list=[]
 let max=0,frame,zbuf
 model.traverse(m=>{if(m.isMesh){list.push(m);max=Math.max(max,m.geometry.attributes.position.count)}})
 const X=new Float32Array(max),Y=X.slice(),Z=X.slice(),R=X.slice(),G=X.slice(),B=X.slice()
 const byte=new Uint8Array(4097)
 for(let i=0;i<=4096;i++)byte[i]=Math.round(255*Math.min(1,1.055*(i/4096)**(1/2.4)-.055))
 function resize(w,h){
 canvas.width=w;canvas.height=h;frame=ctx.createImageData(w,h);zbuf=new Float32Array(w*h)
 }
 function draw(){
 const width=canvas.width,height=canvas.height,data=frame.data
 data.fill(0);zbuf.fill(-1e5)
 const ppu=width/(cam.right-cam.left),cx=-cam.left*ppu,cy=cam.top*ppu
 model.updateMatrixWorld(true);cam.updateMatrixWorld(true)
 for(const m of list){
 const geo=m.geometry,ids=geo.index.array,attr=geo.attributes
 const a=attr.position.array,c=attr.color.array,n=attr.normal.array
 const mat=view.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld).elements
 const norm=normal.getNormalMatrix(view).elements
 const shiny=m.material.metalness*.6+(1-m.material.roughness)*.32
 const sphere=geo.boundingSphere
 if(sphere){
 const pt=sphere.center,y=mat[1]*pt.x+mat[5]*pt.y+mat[9]*pt.z+mat[13]
 if(y+sphere.radius<cam.bottom||y-sphere.radius>cam.top)continue
 }else geo.computeBoundingSphere()
 for(let j=0,i=0;j<a.length;j+=3,i++){
 const x=a[j],y=a[j+1],z=a[j+2]
 X[i]=cx+ppu*(mat[0]*x+mat[4]*y+mat[8]*z+mat[12])
 Y[i]=cy-ppu*(mat[1]*x+mat[5]*y+mat[9]*z+mat[13])
 Z[i]=mat[2]*x+mat[6]*y+mat[10]*z+mat[14]
 const nx=n[j],ny=n[j+1],nz=n[j+2]
 let u=norm[0]*nx+norm[3]*ny+norm[6]*nz,v=norm[1]*nx+norm[4]*ny+norm[7]*nz,w=norm[2]*nx+norm[5]*ny+norm[8]*nz
 if(w<0){u=-u;v=-v;w=-w}
 const key=Math.max(0,.55*w-.53*u+.65*v)
 const rim=Math.max(0,-.64*u+.49*v-.59*w)
 const cool=Math.max(0,.83*u+.4*v-.39*w)
 let spec=Math.min(1,Math.max(0,-.31*u+.364*v+.87*w))
 spec*=spec;spec*=spec;spec*=spec;spec*=spec
 spec=spec*spec*shiny*.27
 R[i]=byte[Math.min(4096,(4096*(c[j]*(.369+key*.71+rim*1.47+cool*.27)+spec+rim**4*.38))|0)]
 G[i]=byte[Math.min(4096,(4096*(c[j+1]*(.348+key*.637+rim*.76+cool*.37)+spec+rim**4*.18))|0)]
 B[i]=byte[Math.min(4096,(4096*(c[j+2]*(.374+key*.548+rim*.34+cool*.51)+spec+rim**4*.064))|0)]
 }
 for(let t=0;t<ids.length;t+=3){
 const a=ids[t],b=ids[t+1],c=ids[t+2]
 const x0=X[a],x1=X[b],x2=X[c],y0=Y[a],y1=Y[b],y2=Y[c]
 const L=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),H=Math.min(width-1,Math.floor(Math.max(x0,x1,x2)))
 if(H<L)continue
 const T=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),F=Math.min(height-1,Math.floor(Math.max(y0,y1,y2)))
 if(F<T)continue
 const e=x1-x0,f=x2-x0,h=y1-y0,k=y2-y0,inv=1/(e*k-f*h)
 if(!Number.isFinite(inv))continue
 const A=k*inv,E=-f*inv,C=-h*inv,D=e*inv,z=Z[a],dz=Z[b]-z,dz2=Z[c]-z
 for(let iy=T;iy<=F;iy++){
 let u=(L-x0)*A+(iy-y0)*E,v=(L-x0)*C+(iy-y0)*D,p=iy*width+L
 for(let ix=L;ix<=H;ix++,u+=A,v+=C,p++){
 if(u<-.00002||v<-.00002||u+v>1.00002)continue
 const dep=z+u*dz+v*dz2
 if(dep<=zbuf[p])continue
 zbuf[p]=dep
 const w=1-u-v,o=p*4
 data[o]=w*R[a]+u*R[b]+v*R[c];data[o+1]=w*G[a]+u*G[b]+v*G[c];data[o+2]=w*B[a]+u*B[b]+v*B[c];data[o+3]=255
 }
 }
 }
 }
 ctx.putImageData(frame,0,0)
 }
 return {resize,draw}
}
