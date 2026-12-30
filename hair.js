import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'
import {sections,equator} from './head.js'
export function buildHair(head){
 const hair=group(head,'Undercut'),rand=rng(55467)
 // Scalp, closely cut nape and an off-centre, feathered hairline.
 const fringe=profile([[0,5.83],[.39,6.12],[.73,5.93],[.93,4.43],[1.046,1.51],[1.129,-1.82],[1.31,.86],[1.57,1.12],[1.83,.03],[2.08,-3.09],[2.67,-4.53],[3.15,-4.84]])
 function under(a,t){
 let b=fringe(abs(a))[0]-.205*gauss((a+.211)/.086)+.12*sin(13*a+.27)
 let y=mix(b,12.55,t),[w,f,r]=sections(y),m=equator(y)[0],k=cos(a)
 let dz=k>0?(f-m)*pow(k,.81):(m-r)*k
 const e=.074+.28*t+.017*sin(83*a+.19*y)
 return [(w+e)*sin(a),y+.157*t,m+dz+k*e]
 }
 grid(hair,140,23,(u,v)=>under((u-.5)*tau,v),(u,v)=>inter(0x3f3029,0x120f10,.18+.82*smooth(-.07,.165,v)),'hair',true)
 // Tiny roots start inside the fringe rather than as isolated spikes.
 for(let i=0;i<74;i++){
 const a=mix(-.674,.657,i/73)+rand()*.013
 const rows=[.43,.27,.123,.024,-.021-rand()*.014].map((t,j)=>{
 const A=a+t*(.64*Math.tanh((a+.21)*9)+.065),p=under(A,t)
 const z=.03+.27*smooth(-.017,.17,t)
 return [p[0]+.54*z*sin(A),p[1],p[2]+z*cos(A),[.5,.78,1,.59,.003][j]]
 })
 line(hair,rows,.087+rand()*.082,i%3?0x181415:0x281c18,'hair',{steps:8,sides:5,flat:.41,axis:[0,0,1]})
 }
 for(let i=0;i<136;i++){
 const a=mix(-3.107,3.115,i/135)+rand()*.041
 if(abs(a)<.71)continue
 const rows=[.152,.078,0].map((t,j)=>[...under(a+sin(a+.22)*t*.361,t),[.155,1,0][j]])
 rows[2][1]-=.064+rand()*.15
 line(hair,rows,.049+rand()*.063,rand()<.62?0x362822:0x4a352e,'hair',{steps:4,sides:4})
 }
 // Each guide has a wide, flat radial cross section. A swept UV follows its
 // tangent, with thinner locks and free strands following the changing frame.
 function lock(rows,fac,ratio=.304,detail=1,light=.05){
 const seg=detail===2?38:detail?23:23,ns=detail===2?14:detail?10:6,frames=[]
 const phase=rand()*tau,src=inter(0x322726,0x161419,rand()*.43+light)
 for(let i=0;i<=seg;i++){
 const f=i/seg
 const sample=t=>{
 const p=path(rows,t),a=path(rows,t-.066),b=path(rows,t+.066)
 const k=.266*smooth(0,.061,t)*smooth(1,.936,t)
 return p.map((x,j)=>x+k*(a[j]+b[j]-2*x))
 }
 const p=sample(f),a=sample(f-.001),b=sample(f+.001)
 const t=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
 const out=V(p[0]*.123,(p[1]-4.58)*.13,(p[2]+.51)*.091).normalize()
 out.lerp(V(0,.11,1),fac)
 let l=V().crossVectors(t,out).normalize(),n=V().crossVectors(l,t).normalize()
 if(frames.length&&l.dot(frames[i-1][1])<0){l.negate();n.negate()}
 const r=max(.003,p[3])
 frames.push([p,l,n,r])
 }
 const get=(i,x,h)=>{
 const [p,l,n,r]=frames[i],w=r*x
 return [p[0]+l.x*w+n.x*h,p[1]+l.y*w+n.y*h,p[2]+l.z*w+n.z*h]
 }
 grid(hair,ns,seg,(u,v)=>{
 const i=Math.round(v*seg),a=tau*u,r=frames[i][3]
 const fluting=.026*sin(9*a+v*2+phase)+.018*sin(5*a+phase+v*3)
 return get(i,cos(a),r*(ratio+fluting)*sin(a))
 },(u,v)=>{
 const a=tau*u
 const b=.689+.31*sin(a)+.094*cos(7*a+phase)+.075*cos(5*a+phase)
 return tint(src,b*(.6+.54*sin(PI*v)))
 },'hair',true,true)
 const n=detail===2?6:detail?2:0
 for(let j=0;j<n;j++){
 const side=(j%2?1:-1),start=side*(.29+rand()*.634)
 const size=j===0?.066+rand()*.048:.014+rand()*.026
 const off=rand()*tau,loose=rand()*.39+.034,stretch=.134+rand()*.651
 const path2=frames.map(([p,l,N,r],i)=>{
 const t=i/seg,x=clamp(start+.107*sin(t*4.1+off),-.991,.99)
 const h=r*(ratio+.007)*sqrt(1-x*x)+loose*pow(sin(t*PI),2.66)*(.72+.55*sin(6*t+off))
 const q=get(i,x,h)
 q[1]-=stretch*pow(t,7);q[0]+=side*t**3*(.28+.134*sin(t*3+off))
 return [...q,.006+pow(sin(PI*t),.59)]
 })
 line(hair,path2,size,rand()<.48?0x594133:0x271f1d,'hair',{steps:seg,sides:j===0?5:3,axis:fac>.6?[0,0,1]:undefined,flat:.61})
 }
 }
 // Fill the crown behind the part. The profiles turn progressively toward
 // the occiput, leaving a band of short hair below the long back layers.
 const R=[
 [[-1.53,8.24,6.74,.55],[2,10.66,7.05,1.18],[5.85,9.88,5.93,1.67],[7.98,6.73,4.51,1.85],[8.27,2.93,3.93,1.12],[7.23,-1.19,4.05,0]],
 [[-1.53,10.87,4.95,1.04],[2.91,12.62,4.77,1.69],[6.28,10.62,3.78,2.34],[8.57,7.02,2.46,2.35],[9.01,3.24,1.78,1.47],[8.1,-.45,2.05,0]],
 [[-1.39,12.12,2.41,.96],[2.98,13.17,1.72,1.83],[6.87,11.12,.94,2.17],[9.03,7.27,.21,2.41],[9.46,3.11,-.11,1.68],[8.66,.32,.53,0]],
 [[-1.1,12.32,-1.44,1.09],[3.14,13.2,-1.78,2.27],[7.19,10.86,-2.29,2.46],[9.31,6.84,-2.48,2.42],[9.42,3.44,-2.26,1.69],[8.44,-.34,-2.37,0]],
 [[-.78,11.67,-4.24,1.21],[3.22,12.26,-5.13,2.25],[6.74,9.82,-5.72,2.47],[8.81,6.08,-5.94,2.34],[8.83,2.63,-5.67,1.42],[7.39,-.86,-5.22,0]],
 [[-.64,11.16,-5.82,1.21],[2.74,11.05,-7.31,1.97],[5.83,8.88,-8.25,2.39],[7.12,5.41,-8.89,2.52],[7.27,1.87,-8.65,1.65],[5.79,-1.3,-7.83,0]],
 [[-.43,10.91,-6.04,1.09],[2.27,10.71,-8.41,2.23],[4.76,7.83,-10.18,2.16],[5.45,4.13,-10.87,2.13],[5.19,1.01,-10.66,1.67],[3.79,-2.42,-9.3,0]],
 [[-.37,10.87,-6.39,1.13],[1.14,10.34,-8.81,1.86],[2.71,6.84,-11.36,2.06],[3.02,3.38,-11.92,2.01],[2.66,.2,-11.41,1.18],[1.43,-2.44,-9.84,0]],
 [[-.16,10.72,-6.54,1.16],[.29,10.28,-8.77,1.81],[.59,7.13,-11.34,2.13],[.17,3.43,-12.24,2.02],[.22,.12,-11.57,1.46],[.03,-2.42,-9.53,0]]
 ]
 for(const s of [-1,1]){
 const lift=s>0?.31:-.21
 for(let i=0;i<R.length-1;i++){
 const a=R[i],b=R[i+1],n=i<6?3:2
 for(let j=0;j<n;j++){
 const k=(j+.4*rand())/n
 const vol=.82+rand()*.22,dy=rand()*1.62-.61,dx=rand()*1.21-.44
 const row=a.map((p,l)=>{
 let [x,y,z,r]=p.map((q,h)=>mix(q,b[l][h],k))
 const start=smooth(2,0,l)
 x=l===0?x+s*.024:x*s-(i<5?1.16:.42)*start
 x+=s*(dx*smooth(3,5,l)+.43*sin(l*1.54+dy)*sin(l/5*PI)-.64*gauss((l-4)/1.07)*smooth(.91,3,i))
 y+=lift*gauss((l-1.07)/1.19)+dy*smooth(3,5,l)-.58*gauss(l/.52)+.16*sin(l+j*2.75)
 z+=.31*cos(l*1.45+i*2.23+j*1.13)+1.17*smooth(3,6,i)*smooth(2,4,l)
 return [x,y,z,r*vol]
 })
 lock(row,i<1?.33:0,.321+rand()*.072,1,rand()*.24)
 if(j===0||j===2){
 const upper=row.map(([x,y,z,r],l)=>[x+s*(.54+.24*sin(l))*smooth(0,3,l)*smooth(8,5,i),y+.52*sin(l*1.05),z+.52*cos(i*.45),r*(.36+rand()*.11)])
 lock(upper,i<1?.27:0,.39,0,.041)
 }
 }
 }
 }
 // The longer fringe on the right of the part turns across the eyebrow.
 const front=[
 [[-1.79,9.12,5.2,1],[-.32,12.21,5.21,1.46],[3.38,12.39,5.54,1.76],[6.97,9.86,4.64,1.86],[9.07,5.79,3.29,1.63],[9.25,2.43,2.88,.77],[8.68,.42,2.43,0]],
 [[-1.88,8.57,6.46,.73],[-.42,11.59,6.76,1.13],[3.06,11.83,6.63,1.61],[6.27,9.62,6.29,1.68],[8.25,5.95,5.02,1.67],[8.31,2.22,4.13,.87],[7.42,-1.31,3.97,0]],
 [[-1.96,7.11,7.42,.47],[-.33,10.91,7.32,1.32],[2.84,11.23,7.33,1.37],[5.82,9.42,7.06,1.57],[7.24,5.86,6.51,1.28],[7.29,1.46,5.71,.93],[6.34,-2.14,5.33,0]],
 [[-1.78,6.82,7.65,.53],[-.27,10.12,8.18,1.16],[2.17,10.61,8.03,1.32],[4.97,8.34,7.92,1.36],[6.01,5.16,7.63,1.26],[6.19,1.44,6.82,.88],[5.52,-1.76,6.41,0]],
 [[-1.73,6.42,7.91,.32],[.31,9.91,8.53,.93],[2.19,9.52,8.69,1.34],[3.74,7.42,8.78,1.08],[4.28,4.63,8.61,.71],[4.47,1.44,8.21,.39],[4.31,-.97,7.74,0]],
 [[-1.82,6.33,7.85,.36],[-.29,9.13,8.54,.79],[1.46,9.09,8.85,1.12],[2.55,6.32,8.99,1.05],[2.88,3.66,8.91,.79],[2.61,.93,8.64,.41],[1.89,-1.04,8.23,0]],
 [[-1.75,6.1,7.73,.29],[-.35,8.64,8.32,.74],[.93,8.31,8.83,.81],[1.66,6.39,9.04,.542],[1.63,3.81,9.06,.3],[1.41,1.72,8.76,.12],[.919,.19,8.32,0]],
 [[-1.45,9.11,5.22,.82],[-3.43,12.31,5.06,1.39],[-6.07,11.29,4.42,1.8],[-8.07,8.47,3.64,1.73],[-9.23,5.15,3.24,1.41],[-9.13,2.37,2.29,.72],[-8.39,.124,2.19,0]],
 [[-1.66,8.32,6.76,.6],[-3.32,11.59,6.41,1.13],[-5.93,10.39,5.88,1.56],[-7.31,7.97,5.4,1.54],[-8.21,4.89,4.46,1.35],[-8.17,1.64,3.92,.79],[-7.14,-1.22,3.73,0]],
 [[-1.71,7.41,7.44,.66],[-3.15,10.58,7.23,1.24],[-5.17,10.16,6.79,1.3],[-6.82,7.71,6.14,1.33],[-7.35,4.37,5.67,1.14],[-7.21,1.07,5.4,.89],[-6.35,-2.23,5.28,0]],
 [[-1.74,6.31,7.71,.39],[-3.09,9.77,7.93,.92],[-4.68,9.48,7.86,1.1],[-5.99,6.78,7.57,1.17],[-6.24,3.76,7.02,.98],[-6.21,.85,6.21,.65],[-5.59,-1.64,6.13,0]],
 [[-1.78,6.43,7.78,.32],[-2.79,8.83,8.69,.8],[-3.88,8.69,8.52,.89],[-4.91,6.48,8.22,.81],[-5.21,3.3,7.86,.77],[-5.01,.54,7.55,.48],[-4.16,-1.37,7.26,0]],
 [[-1.69,6.19,7.71,.17],[-2.35,8.09,8.61,.49],[-3.39,8.19,8.9,.7],[-3.97,6.42,8.89,.65],[-4.14,4.09,8.67,.37],[-4.02,1.49,8.61,.147],[-3.53,-.29,8.38,0]]
 ]
 for(const [i,rows] of front.entries()){
 const s=i<7?1:-1,d=i<7?i:i-7,fac=.36+.117*d
 // Round off the roots as they enter the scalp at a shallow angle.
 rows[0][2]-=.446;rows[0][1]-=.38
 rows[0][3]*=.31
 if(i===5||i===6){
 rows[5][0]-=.23;rows[6][0]-=.21
 }
 if(i===12)rows[6][0]-=.12
 lock(rows,fac,.323,2,.036)
 for(let k=0;k<2;k++){
 const offset=k===0?.47:-.524,X=rand()*.81-.45
 const alt=rows.map(([x,y,z,r],j)=>[x+s*(offset*r+X*smooth(2,6,j)),y+.23*sin(j*.63+k*1.35)+X*.713*smooth(3,6,j),z+r*.314+.136*sin(j+X),r*(k===0?.487:.232)])
 lock(alt,fac,.347,0,k*.14)
 }
 }
 // Looser top strands lift away from the crown and catch the edge light.
 for(const s of [-1,1]){
 for(let i=0;i<14;i++){
 const j=rand(),x=-1.31+.57*j,z=3.51-5*j
 const tip=[s*(7.19+2.49*j),6.07+3.68*rand(),z+rand()*1.09,.001]
 const peak=13.512+.547*rand()-.527*(s<0?1:0)
 const rows=[[x,11.71,z,.019],[x+s*(.66+rand()*.56),peak-.534,z,.71],[x+s*(2.96+rand()*1.38),peak+.29*sin(i*1.82),z-.63,.87],[s*(4.9+rand()*.91),peak-1.01,z+.57,.63],tip]
 line(hair,rows,.014+rand()*.029,i%2?0x4e3c2d:0x211918,'hair',{steps:22,sides:4,flat:.62})
 }
 }
}