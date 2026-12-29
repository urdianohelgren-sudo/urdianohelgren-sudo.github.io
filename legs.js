import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'
import {palette as P,stud,buckle} from './costume.js'
const dark=0x261b19
function girdle(hips){
 // canvas trousers
 loft(hips,[[-78.5,3.48,5.12],[-76,10.84,8.54],[-70.32,14.84,10.78],[-66,15.42,10.96],[-62,14.56,10.21],[-58.67,13.52,9.73]],(u,v)=>tint(P.pants,.76+.12*sin(v*5)+.12*cos(u*12)),'matte',{u:50,v:22})
 const hip=[[-69.48,16.1,11.53],[-65.87,15.89,11.61],[-61.43,15.44,11.46],[-57.37,14.91,11.17],[-55.11,14,10.47],[-53.57,13.21,9.79]]
 loft(hips,hip,(u,v)=>inter(0x39241d,0x76402c,.42+.33*sin(33*v+u*6.23+.57*sin(17*u))),'leather',{u:60,v:26,shape:(x,y,z,a,v)=>{
 let h=.24*sin(v*31+sin(PI*v)*sin(3*a))*sin(PI*v)+.11*cos(12*a+v*2.89)
 return [x+h*sin(a),y-.96*cos(a),z+h*cos(a)]
 }})
 for(const [y,w,d,h] of [[-55,14.99,11.36,3.66],[-63.52,16.21,12.19,4.64],[-67.37,16.63,12.29,1.32]]){
 const band=group(hips,'Girdle_'+y,0,y,0)
 const twist=(x,y,z,a)=>[x,y-.86*cos(a)-.46*sin(a),z]
 loft(band,[[-h/2-.081,w-.43,d-.53],[-h/2,w,d],[h/2,w-.19,d-.12],[h/2+.1,w-.56,d-.31]],P.belt,'leather',{shape:twist,u:56,v:7})
 for(const i of [-1,1])seam(band,t=>{
 const a=t*tau
 return twist((w+.051)*sin(a),(h*.5-.25)*i,(d+.055)*cos(a),a)
 },.061,P.stitch,'leather',44,4)
 if(h>2){
 const b=buckle(band,0,-.92,d+.4,5.76,h+.32,.49,P.silver)
 b.rotation.z=-.025
 for(const s of [-1,1]){
 const slot=group(band,'Strap'+s,5.01*s,-.91-s*.17,d-.28)
 slot.rotation.y=s*.29
 box(slot,[0,0,0],[1.34,h+1,.82],P.hide,'leather',.17,null,1)
 stud(slot,0,.06,.45,.31)
 for(let j=0;j<3;j++){
 const a=.49+j*.153
 stud(band,s*w*sin(a),-.59-s*.31,d*cos(a),.25,dark)
 }
 }
 }
 }
 for(let s of [-1,1]){
 const ga=group(hips,'Suspender'+s)
 const curve=[[s*8.81,-32.44,8.35],[s*5.91,-36.11,10.49],[s*5.74,-45.41,10.06],[s*6.84,-51.46,9.57],[s*8.61,-54.41,8.75]]
 line(ga,curve,1.08,P.belt,'leather',{flat:.19,axis:[0,0,1],sides:9})
 line(ga,curve.map(([x,y,z])=>[x+s*.85,y,z+.16]),.054,P.stitch,'leather',{steps:13,sides:5})
 const b=buckle(ga,s*6,-47.27,10.42,2.56,2.81,.31)
 b.rotation.z=s*.15;b.rotation.y=s*.24
 line(ga,[[s*13.1,-65.98,7.32],[s*10.32,-67.31,10.33],[s*6.77,-70.48,11.05],[s*2.81,-74.89,7.94],[s*1.96,-76.41,5.37]],1.41,0x38291e,'leather',{flat:.22,axis:[0,0,1]})
 }
}
function boot(parent,s){
 const g=group(parent,'Boot'+(s>0?'L':'R'),s*11.82,-148,s*3.05)
 g.rotation.y=s*(s>0?.134:.318)
 const shaft=[[3,4.67,6.48,0,-.69],[7.16,4.61,6.24,0,-.71],[11.8,4.16,5.68,0,-.64],[15.62,4.29,5.17,0,-1.31],[21.75,4.68,5.66,0,-1.53],[28.6,5.19,6.17,0,-1.41],[33.79,5.38,6.62,0,-.86],[36.93,5.29,6.36,0,-.42]]
 const prof=profile(shaft)
 loft(g,shaft,(u,v)=>inter(0x201819,0x543426,.36+.28*cos(u*4*PI)+.22*v),'leather',{v:39,u:40,shape:(x,y,z,a,v)=>{
 const k=gauss((v-.295)/.123)*sin(v*45+3.1*cos(a))*.53
 return [x+k*sin(a),y,z+k*cos(a)]
 }})
 for(const a of [-1.58,-.69,.69,1.58,PI]){
 seam(g,t=>{
 const y=mix(5.3,36.72,t),[w,d,,z]=prof(y)
 return [w*sin(a),y,z+d*cos(a)]
 },.136,0x251b18,'leather',27)
 }
 loft(g,[[33.61,5.35,6.51,0,-.75],[34.11,5.97,6.93,0,-.58],[38.36,6.05,6.97,0,-.28],[38.63,5.48,6.19,0,-.15]],0x432921,'leather',{shape:(x,y,z,a)=>[x,y+cos(a)*1.18,z],u:40,v:8})
 for(let y of [34.3,38.42])seam(g,t=>[6.01*sin(t*tau),y+1.18*cos(t*tau),6.93*cos(t*tau)-.39],.103,0x754532,'leather',42)
 const gaiter=group(g,'Fastening_'+s,5.7*s,36.01,-.19)
 gaiter.rotation.y=PI/2*s
 box(gaiter,[0,0,0],[7.24,2.5,1.04],P.belt,'leather',.27,null,1)
 buckle(gaiter,.36,0,.69,2.84,2.93,.36)
 // Curved vamp follows the silhouette of toe, instep and heel along Z.
 const foot=profile([[-7.78,.014,4.72],[-6.6,3.04,8.41],[-2.26,4.54,10.04],[2.1,4.53,12.67],[6.11,4.76,9.33],[10.96,5.5,6.67],[14.34,5.35,6.06],[17.31,4.1,5.88],[18.86,2.57,5.38],[19.6,.05,4.63]])
 const bottom=z=>1.19+.84*smooth(14.81,19.4,z)+.63*gauss((z-2.96)/4.36)
 function shoe(u,v){
 let a=tau*u,z=mix(-7.78,19.6,v),[w,h]=foot(z)
 const b=bottom(z),f=.5+.5*cos(a)
 return [w*sin(a)*(1+.185*(1-f)),b+.49+(h-b-.49)*pow(f,.76),z]
 }
 grid(g,40,38,shoe,(u,v)=>inter(0x21191c,0x4e3125,.6+.3*cos(tau*u)),'leather',true)
 const sole=(u,v)=>{
 let a=tau*u,z=mix(-7.78,19.60,v),[w]=foot(z)
 return [(w+.31)*Math.sign(sin(a))*pow(abs(sin(a)),.57),bottom(z)+1.34*Math.sign(cos(a))*pow(abs(cos(a)),.59),z]
 }
 grid(g,32,35,sole,0x1e1917,'leather',true)
 for(let j of [-1,1])seam(g,t=>sole(.5+j*.284,t),.173,0x44291f,'leather',34)
 box(g,[0,1.16,-3.01],[8.3,2.29,8.92],0x1e1917,'leather',.72)
 seam(g,t=>shoe((t-.5)*.55,.74-.044*sin(t*PI)),.102,0x281c1a,'leather',19)
 line(g,[[-4.14,7,1],[-3.57,8.51,5.33],[0,10.57,5.07],[3.57,8.51,5.33],[4.14,7,1]],1.22,0x2a1b18,'leather',{flat:.34,axis:[0,0,1],sides:10})
}
function trouser(parent,s){
 const g=group(parent,'Trousers'+(s>0?'L':'R'))
 const rows=[[-115.1,3.88,4.22,s*11.82,-.81+s*3.06],[-111,4.16,4.39,s*11.82,-.27+s*3.04],[-109,4.21,4.91,s*11.62,-.04+s*3.05],[-106.4,5.06,6.26,s*11.41,1.21+s*3.03],[-101,5.67,6.41,s*10.89,1.37+s*2.49],[-97.71,6.15,6.69,s*10.37,1.09+s*2.31],[-91.14,6.79,7.25,s*9.96,.7+s*2],[-83.42,7.67,8.48,s*9.21,.31+s*1.34],[-76.19,8.06,9.31,s*8.13,.22+s*.6],[-70.1,8.77,9.72,s*7.04,0],[-65.09,6.42,7.97,s*6.75,-.25]]
 const rad=profile(rows)
 function point(y,a,inflate=0){
 const [w,d,cx,cz]=rad(y)
 return [cx+(w+inflate)*sin(a),y,cz+(d+inflate)*cos(a)]
 }
 loft(g,rows,(u,v)=>tint(P.pants,.91-.23*gauss((v-.77)/.24)-.25*gauss((v-.17)/.13)+.05*sin(u*41)),'matte',{u:40,v:46,shape:(x,y,z,a,v)=>{
 const p=.52*sin(y*1.7+sin(a)*3)*gauss((y+108)/3.2)+.31*sin(y*1.76+cos(a)*4.1)*gauss((y+96)/5.6)+.26*cos(a*11+.3*y)*gauss((y+80)/8.1)
 return [x+sin(a)*p,y,z+cos(a)*p]
 }})
 for(const a of [-1.52,1.52])seam(g,t=>point(mix(-109,-71,t),a,.047),.094,0x968973,'matte',24)
 for(const [cy,h] of [[-82.1,3.21],[-91.14,3.08],[-102.17,2.17]]){
 const band=(u,v)=>point(cy+h*(v-.5)+.67*cos(u*tau)+.44*s*sin(u*tau),u*tau,.36+.06*sin(PI*v))
 grid(g,39,5,band,P.belt,'leather',true)
 for(let v of [0,1])seam(g,t=>band(t,v),.097,0x644532,'leather',35,5)
 if(cy>-100){
 let [x,y,z]=band(.032*s,.5)
 const b=buckle(g,x,y,z+.16,2.66,3.3,.34,P.iron);b.rotation.y=s*.21
 }
 }
 for(let j of [-1,1]){
 const strip=(u,v)=>point(mix(-103,-69,v),s*(mix(j*1.03,-j*.99,v)+.027)+(.27*(u-.5)),.54+j*.115)
 grid(g,4,28,strip,0x39241f,'leather')
 for(let t of [0,1])seam(g,v=>strip(t,v),.076,0x68412e,'matte',24,4)
 }
}
export function lowerBody(root){
 const hips=group(root,'Pelvis')
 girdle(hips)
 for(let s of [-1,1]){trouser(hips,s);boot(hips,s)}
 return hips
}
