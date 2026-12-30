import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'
import {palette as P,stud} from './costume.js'
const skin=0xe1a77e
const upper=26.8,lower=23.94
function sleeves(arm,fore,s){
 const top=[[-28.6,.15,.18],[-27.89,3.7,3.81],[-25.2,4.32,4.54],[-22.13,4.61,4.73],[-18.77,4.97,5.18],[-12.98,5.27,5.54],[-7.08,5.43,5.72],[-2.14,5.37,5.76],[.54,5.01,5.62],[3.05,3.62,4.19],[4.82,.1,.2]]
 const fold=(x,y,z,a,k,w,d,cx,cz)=>{
 const r=(.08*sin(6*a+y*.73)+.19*cos(2*a+y*1.76)+.15*sin(1.73*y-2*a))*smooth(.48,.21,k)*smooth(.061,.18,k)
 return [x+sin(a)*r,y,z+cos(a)*r]
 }
 loft(arm,top,(u,v)=>tint(P.coat,.56+.34*sin(v*PI)+.065*sin(6*tau*u+4.8*v)),'leather',{u:36,v:43,shape:fold})
 const bottom=[[-24.41,2.91,2.93],[-23.55,3.61,3.63],[-20,3.61,3.61],[-18.54,3.72,3.61],[-16.11,3.89,3.96],[-11.92,4.22,4.37],[-6.21,4.76,4.88],[-2.74,4.34,4.57],[-.43,4.21,4.49],[1.63,3.54,3.71],[2.72,.18,.19]]
 loft(fore,bottom,(u,v)=>tint(P.coat,.74+.18*sin(v*PI)+.08*cos(5*tau*u+3*v)),'leather',{u:36,v:41,shape:(x,y,z,a,k)=>fold(x,y,z,a,1-k)})
 // Point of elbow and gusset keep the sleeves joined throughout flexion.
 sph(fore,[0,0,0],[4.39,4.18,4.48],0x71402d,'leather')
 loft(fore,[[-24.48,3.1,3.22],[-24.24,3.71,3.69],[-23.96,3.82,3.83],[-19.48,3.97,3.94],[-19.19,3.77,3.79]],0x573124,'leather',{u:36})
 loft(fore,[[-24.96,2.51,2.28],[-24.72,3.15,2.99],[-24.14,3.29,3.21],[-23.78,2.91,2.83]],0xdfceb7,'silk',{u:30,v:9})
 for(let y of [-23.82,-19.73])seam(fore,u=>[3.9*sin(tau*u),y,3.9*cos(tau*u)],.088,P.trim,'leather',34)
 for(let j=0;j<2;j++){
 const a=group(fore,'Cuff_'+s+'_'+j,3.84*s,-22.7+j*1.84,0)
 a.rotation.y=s*PI/2
 stud(a,0,0,0,.51)
 }
 for(const [pivot,rows,from,to] of [[arm,top,-20,-2],[fore,bottom,-19,-9]]){
 const prof=profile(rows)
 for(let z of [-1,1])seam(pivot,t=>{
 const y=mix(from,to,t),[w,d]=prof(y)
 return [w*.67*s,y,d*.746*z]
 },.082,0x502c1d,'leather',12,5)
 }
 // Humeral harness with brass rivets
 loft(arm,[[-19.76,5.02,5.23],[-19.43,5.38,5.61],[-16.4,5.54,5.81],[-16.11,5.23,5.5]],P.belt,'leather',{u:32})
 for(let j of [-1,1])seam(arm,t=>[5.5*sin(t*tau),-17.94+j*1.36,5.77*cos(t*tau)],.067,P.stitch,'matte',30,4)
 for(let j of [-1,1])stud(arm,s*1.61,-17.98+j*.63,5.47,.32)
}
// The dorsal surface of the hand faces +Z, the thumb is lateral.
function handModel(wrist,s){
 const shapes=[[-3.69,2.31,1.94],[-.77,2.59,1.98],[.83,2.71,1.87],[2.23,3.21,1.75],[4.03,3.66,1.53],[6.47,3.77,1.37],[7.35,3.44,1.01],[7.96,2.51,.75],[8.21,1.17,.61],[8.26,.21,.21]]
 loft(wrist,shapes,(u,v)=>inter(0xbb7452,skin,.73+.18*cos(u*tau)+.14*sin(v*4.31)),'skin',{u:40,v:26,shape:(x,y,z,a,v,w,d)=>{
 const veins=.121*cos(x*3.58*(1+.23*cos(PI*v)))*gauss((y-5)/2.74)
 return [x-.14*s*smooth(5,8.3,y),y+.16*x*s*smooth(2,7,y),z+(z>0?veins:0)-.51*sq(x/w)]
 }})
 sph(wrist,[s*2.48,3.38,-.79],[1.63,3.23,1.24],0xd79a73,'skin',[.04,0,-s*.41])
 const joints=[]
 // finger centre, base, length, radius, spread
 const sizes=[[2.58,7.28,7.67,.93,.047],[.85,7.67,8.1,.95,.017],[-.91,7.28,7.53,.87,-.043],[-2.52,6.56,6.15,.737,-.056],[3.13,3.61,6.36,1.04,.51]]
 for(let n=0;n<5;n++){
 const [x,y,L,r,spread]=sizes[n],thumb=n===4
 let pivot=wrist
 const fingers=[]
 for(let j=0;j<(thumb?2:3);j++){
 const len=L*(thumb?[.55,.45]:[.45,.31,.24])[j]
 const R=r*[1,.91,.827][j],last=thumb?j===1:j===2
 const bone=group(pivot,['Index','Middle','Ring','Little','Thumb'][n]+j+(s>0?'L':'R'),j?0:s*x,j?pivot.userData.length:y,j?0:thumb?-1.24:-.29*sq(x/2.57))
 bone.userData.length=len
 const rows=[[-R*.87,.18*R,.19*R],[-.39*R,.91*R,.89*R],[.14*R,R,R],[len*.56,R*.89,R*.866],[len*.83,R*.866,R*.88],[len*.969,R*.89,R*.86]]
 if(last){
 rows.splice(4,2,[len*.76,.837*R,.76*R],[len*.972,.61*R,.6*R],[len+.207*R,.035,.056])
 }else rows.push([len+.41*R,R*.83,R*.74],[len+.82*R,R*.052,R*.055])
 loft(bone,rows,(u,v)=>inter(0xc07757,0xe6ad84,clamp(.74+.22*cos(u*tau)-.24*gauss((v-.19)/.14))),'skin',{u:14,v:11})
 if(last){
 sph(bone,[0,.62*len,.787*R],[R*.63,.323*len,.095*R],0xeab193,'skin',[-.18,0,0],14)
 }else{
 for(let t of [.84,.916]){
 line(bone,[[-R*.55,len*t,.68*R,.04],[0,len*t-.044,.882*R,.41],[R*.54,len*t,.68*R,.04]],.044,0xb77155,'matte',{steps:5,sides:4})
 }
 }
 fingers.push(bone);pivot=bone
 }
 joints.push(k=>{
 fingers.forEach((b,j)=>{
 const curl=thumb?[.32,.36]:[.26+n*.045,.49+n*.058,.26+n*.021]
 b.rotation.order='ZXY'
 b.rotation.z=j?0:-s*(thumb?mix(spread,.199,k):spread*(1-.16*k))
 b.rotation.x=-mix(curl[j],thumb?[.22,.19][j]:[.018,.139,.221][j],k)
 b.rotation.y=j?0:thumb?s*1.24:s*x*.063
 })
 })
 }
 return k=>joints.forEach(fn=>fn(k))
}
function frame(start,end){
 const y=start.clone().sub(end).normalize(),z=V(1,0,0).cross(y).normalize(),x=V().crossVectors(y,z).normalize()
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
export function arms(parent){
 const sides=[-1,1].map(s=>{
 const suffix=s>0?'L':'R',upperArm=group(parent,'UpperArm'+suffix)
 const fore=group(upperArm,'Forearm'+suffix,0,-upper,0),wrist=group(fore,'Wrist'+suffix,0,-lower,0)
 sleeves(upperArm,fore,s)
 const curl=handModel(wrist,s)
 return (k,breath=0)=>{
 // Two-link arm solve. The wrist arcs past the broadest part of the chest.
 const shoulder=V(s*(18.17+.64*k),-20.66+1.74*k+breath,-.24+2*k)
 const [X,Y,Z]=path([[20.48,-70.14,4.94],[22.37,-61.01,21.4],[20.55,-44.2,33.25],[15.03,-25.7,32.01],[8.23,-12.21,21.12],[4.68,-6.31,12.42]],k)
 const target=V(s*X,Y-.22*s*k,Z+.096*s*k),dir=target.clone().sub(shoulder),d=dir.length()
 dir.normalize()
 const along=(upper*upper-lower*lower+d*d)/(2*d)
 const pole=V(s*mix(.63,.59,k),-1,-.89+.98*k)
 pole.addScaledVector(dir,-dir.dot(pole)).normalize()
 const elbow=shoulder.clone().addScaledVector(dir,along).addScaledVector(pole,sqrt(max(0,upper*upper-along*along)))
 const a=frame(shoulder,elbow),b=frame(elbow,target)
 upperArm.position.set(shoulder.x,shoulder.y+50,shoulder.z)
 upperArm.quaternion.copy(a)
 fore.quaternion.copy(a.clone().invert().multiply(b))
 const orientation=new T.Quaternion().setFromEuler(new T.Euler(mix(PI+.12,-.027,k),-s*mix(1.32,.16,k),s*mix(-.107,.07+s*.011,k),'YXZ'))
 wrist.quaternion.copy(b.clone().invert().multiply(orientation))
 curl(smooth(.15,.89,k))
 }
 })
 return (k,b)=>sides.forEach(solve=>solve(k,b))
}
