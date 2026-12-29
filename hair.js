import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'
import {sections,equator} from './head.js'
export function buildHair(head){
 const hair=group(head,'Undercut')
 const rand=rng(235)
 const fringe=profile([[0,5.72],[.32,6.22],[.66,6.07],[.86,4.83],[1.02,2.31],[1.12,-1.96],[1.23,1.05],[1.52,1.14],[1.85,.07],[2.1,-3.2],[2.63,-4.41],[3.15,-4.58]])
 function under(a,t){
 let b=fringe(abs(a))[0],y=mix(b,12.55,t),[w,f,r]=sections(y),m=equator(y)[0],k=cos(a)
 let dz=k>0?(f-m)*pow(k,.81):(m-r)*k
 const e=.085+.19*t+.035*sin(114*a+y*.31)
 return [(w+e)*sin(a),y+t*.19,m+dz+k*e]
 }
 grid(hair,144,38,(u,v)=>under((u-.5)*tau,v),(u,v)=>inter(0x392828,0x120f12,.24+.76*smooth(0,.42,v)),'hair',true)
 for(let i=0;i<115;i++){
 const a=mix(-3.11,3.11,i/114)+rand()*.034
 const rows=[.17,.08,0].map((t,j)=>[...under(a+sin(a)*t*.22,t),[.2,.92,0][j]])
 rows[2][1]-=rand()*.51
 line(hair,rows,.05+rand()*.055,rand()<.6?0x291f20:0x3e2e29,'hair',{steps:4,sides:4})
 }
 // Swept locks. In each cross section the wide arc follows the scalp.
 function lock(rows,axis,scale=1,dark=0,slim=false){
 const seg=slim?16:30,ns=slim?8:18
 const frames=[]
 for(let i=0;i<=seg;i++){
 const f=i/seg,p=path(rows,f),a=path(rows,f-.001),b=path(rows,f+.001)
 const t=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
 let n=V(...axis),l=V().crossVectors(t,n).normalize()
 n=V().crossVectors(l,t).normalize()
 const rad=max(.004,p[3]*scale)
 frames.push([p,l,n,rad])
 }
 const phase=rand()*10,base=inter(0x372927,0x161317,.14+dark*.53+rand()*.25)
 const get=(i,x,d)=>{
 const [p,l,n,r]=frames[i],w=r*x,h=r*d
 return [p[0]+l.x*w+n.x*h,p[1]+l.y*w+n.y*h,p[2]+l.z*w+n.z*h]
 }
 grid(hair,ns,seg,(u,v)=>{
 const a=tau*u
 return get(Math.round(v*seg),cos(a),(.5+.015*sin(u*36*PI+phase))*sin(a))
 },(u,v)=>{
 const a=tau*u
 const b=.61+.39*sin(a)+.065*cos(5*a+phase)+.08*cos(8*a+phase)
 return tint(base,b*(.71+.34*sin(PI*v)))
 },'hair',true,true)
 if(!slim)for(let f=0;f<2;f++){
 const x0=(f-.5)*.69+(rand()-.5)*.16
 const off=rand()*3
 const rows=frames.map((_,i)=>{
 const v=i/seg,x=x0+.11*sin(v*4.5+off)
 const p=get(i,x,.525*sqrt(1-x*x))
 return [...p,sin(PI*v)*smooth(1,.82,v)]
 })
 line(hair,rows,.013+rand()*.017,f===1?0x171317:0x493731,'hair',{steps:seg,sides:4})
 }
 }
 for(const s of [-1,1]){
 
 const aperture=rand()*.37
 function wave(rows,axis=[.17,0,1],scale=1,dark=0,slim=false,alter=0){
 const pts=rows.map(([x,y,z,r],i)=>{
 let a=smooth(1,8,x)
 return [s*x+mix(-.57,-.05,a)+alter+.26*smooth(7,0,y)*smooth(3,4,x)*(1-smooth(5,8,x)),y+(s>0?.18:-.19)*sin(i*.91),z+(s<0?.15:0),r]
 })
 lock(pts,[s*axis[0],axis[1],axis[2]],scale,dark,slim)
 }
 // Crown to temple and swept-over rear layers
 const rails=[
 [[0,6.34,7.48,.42],[2.2,9.23,7.34,1.52],[5.6,9.4,5.3,2.4],[8.02,6.13,3.58,2.04],[8.5,2.25,2.3,1.51],[7.14,-2.03,3.22,0]],
 [[0,10.78,4.48,1.21],[2.84,11.97,4.33,1.83],[6.6,10.02,2.97,2.21],[8.55,6.32,2.04,2.13],[9.15,2.19,1.62,1.15],[8.26,-.05,2.12,0]],
 [[0,12.08,1.15,1.39],[3.55,12.56,1.45,2.04],[7.2,10.27,.78,2.22],[9.1,6.16,-.31,2.28],[9.21,2.04,-.21,1.47],[8.36,-.49,.47,0]],
 [[0,12.14,-2.66,1.5],[3.7,12.61,-2.52,2.12],[7.34,10.13,-2.89,2.33],[9.3,5.99,-3.3,2.29],[9.22,1.63,-3.18,1.66],[8.53,-1.45,-2.49,0]],
 [[0,11.1,-6.29,1.49],[3.54,11.31,-6.33,1.93],[7.12,9.16,-6.18,2.3],[8.85,4.98,-6.08,2.22],[9.01,.84,-5.55,1.39],[8.25,-2.46,-4.93,0]],
 [[0,9.01,-8.36,1.23],[3.31,9.7,-8.52,2.21],[6.18,7.43,-8.88,2.31],[7.58,3.96,-8.94,2.12],[7.76,-.1,-7.96,1.42],[7.1,-3.13,-6.53,0]],
 [[0,7.23,-9.5,1.14],[2.7,7.1,-10.41,1.71],[4.97,5.15,-10.85,2.16],[5.82,2.37,-10.7,2.03],[5.81,-.99,-9.63,1.3],[5.2,-3.85,-7.66,0]],
 [[0,6.62,-9.18,1.42],[1.62,5.55,-10.87,1.67],[2.46,3.97,-11.64,1.96],[2.89,1.01,-11.65,1.91],[2.6,-1.71,-10.74,1.1],[2.38,-3.71,-8.14,0]],
 [[.2,7.1,-9.04,1.18],[.66,5.41,-10.69,1.5],[.75,3.17,-11.61,1.62],[.79,.11,-11.61,1.74],[.52,-1.96,-10.32,.92],[.72,-3.37,-8.49,0]]
 ]
 for(let i=0;i<rails.length-1;i++){
 const A=rails[i],B=rails[i+1],n=i<5?4:3
 for(let j=0;j<n;j++){
 const u=(j+rand()*.45)/n,t=(i+u)/8
 const rows=A.map((q,k)=>q.map((x,p)=>mix(x,B[k][p],u)+(p===3?0:(rand()-.5)*(k===5?.98:.42))))
 rows[0][0]-=.12
 const axis=[cos(t*1.42),.71,.41-t*1.68]
 rows[0][0]=-1.1
 rows[0][1]-=1.28
 rows[1][0]-=.48
 rows[2][0]-=.18
 const behind=smooth(0,3,i+u)
 rows[5][1]+=behind*1.6-.31+sin(i*2.7+j*3.81+aperture)*.88
 rows[5][0]-=behind*.52
 rows[5][2]+=smooth(2,6,i+u)*.82
 rows[4][1]+=.68*behind
 rows[4][0]-=.29*behind
 wave(rows,axis,.72+rand()*.23,.1+rand()*.8)
 if(j===1||j===2)wave(rows.map(([x,y,z,r],k)=>[x+axis[0]*.6,y+(k===5?-.62:.41),z+axis[2]*.56,r]),axis,.41,.12,true)
 }
 }
 // Main fringe. Guide radius is half the width across one carved lock.
 const locks=[
 [[.27,6.5,7.2,.47],[1.33,8.69,8.35,.76],[3.41,9.68,8.46,1.25],[4.41,7.57,8.31,1.19],[4.98,3.1,7.7,.86],[4.81,-1.47,7.26,0]],
 [[0,5.91,7.44,.24],[1.65,8.45,8.74,.6],[3.05,8.34,8.83,.87],[3.72,6.11,8.91,.66],[4.48,2.28,8.41,.27],[4.36,-.2,8.25,0]],
 [[.05,7.46,7.12,.72],[2.84,10.97,7.87,1.21],[5.1,9.58,7.65,1.62],[5.58,6.97,7.71,1.34],[5.98,2.66,6.77,1.03],[5.69,-1.79,6.03,0]],
 [[0,7.22,7.29,.75],[2.93,10.99,7.51,1.22],[5.92,9.71,6.62,1.47],[6.99,6.61,6.21,1.7],[6.75,2.28,5.63,.93],[6.02,-2.25,4.57,0]],
 [[-.26,7.84,6.87,.35],[2.58,11.39,7.65,1.21],[5.77,10.56,6.54,1.32],[7.87,7.15,4.52,1.52],[8.23,2.62,3.27,1.11],[7.46,-1.88,3.02,0]],
 [[.06,8.13,6.79,.51],[2.63,11.71,6.73,1.31],[6.44,10.39,5.51,1.78],[8.44,6.58,3.56,1.63],[8.76,2.92,2.4,1.29],[8.18,-.87,2.47,0]],
 [[.37,9.17,5.82,1.22],[2.4,12.07,5.45,1.27],[5.52,11.64,4.9,1.69],[8.24,8.34,3.15,1.61],[9.07,4.68,2.05,1.26],[9.34,.83,1.14,0]]
 ]
 for(let i=locks.length-1;i>=0;i--){
 const f=locks[i],axis=[i<3?.27:.74,.14,1]
 wave(f,axis,.97,.26)
 const q=f.map(([x,y,z,r],j)=>[x+(j>2?.29:-.33),y+(j===5?-rand()*.75:.23),z+(j===5?.21:.44),r])
 wave(q,axis,.43,.11,true)
 }
 for(let j=0;j<7;j++){
 const a=j/6
 wave([[0,5.72,7.59,.1],[1.42,7.12,7.95,.6],[2.98,7.47,7.94,.51],[4.04,5.34,7.86,.54],[4.84,1.02,7.14,.21],[4.51,-.5,6.71,0]].map(([x,y,z,r],k)=>[x+(k>1?.98*a:0),y+.97*a,z-.69*a,r]),[.18,.02,1],.99,.87,true)
 }
 // Wispy flyaways across forehead and a few irregular sideburn locks.
 for(const i of [0,1,2,3,4,6]){
 const f=locks[i],S=i%2===0?-1:1
 const q=f.map(([x,y,z,r],j)=>[x+(.3+.66*r)*S*min(1,j/3),y+(j===5?-.35:.27),z+.56,max(.001,r*.64)])
 wave(q,[.32,0,1],.12,.09,true)
 }
 wave([[.09,6.16,7.65,.19],[.73,7.61,8.61,.36],[1.92,7.33,8.91,.42],[2.61,4.99,9.1,.31],[3.54,1.71,8.61,.16],[3.32,-.54,8.34,0]],[.08,0,1],s>0?.63:.36,.31)
 wave([[.02,6.0,7.69,.24],[.55,7.15,8.55,.22],[1.42,6.75,8.78,.21],[2.35,3.12,8.76,.16],[2.48,1.41,8.41,.10],[2.05,-.04,8.33,0]],[.12,0,1],.31,.14,true)
 wave([[0,8.11,5.92,.13],[.7,10.67,6.19,.29],[2.8,12.0,6.2,.42],[5.8,10.96,5.21,.29],[7.12,9.76,4.49,0]],[.4,.48,1],.62,.3,true)
 }
}
