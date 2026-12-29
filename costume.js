import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'

export const palette={
 shirt:0xd7cfb7,tie:0xede5d2,seam:0xc0ac87,coat:0x81462d,trim:0xaa7143,collar:0x562f24,pants:0xcfc6ae,
 boot:0x391f1a,hide:0x402922,belt:0x301e18,stitch:0x966940,iron:0x787b79,silver:0xb6b4a2,brass:0xb99256,
 moss:0x41482f,forest:0x2d3625,edge:0x657051,charcoal:0x1c1c1c
}
const P=palette
export function stud(g,x,y,z,r=.36,metal=P.brass){
 sph(g,[x,y,z],[r*1.17,r*1.17,r*.41],0x322822,'leather',null,14)
 sph(g,[x,y,z+r*.15],[r,r,r*.48],metal,'brass',null,16)
}
export function buckle(g,x,y,z,w,h,t=.28,metal=P.silver){
 const b=group(g,'Clasp',x,y,z)
 for(let s of [-1,1]){
 box(b,[s*w/2,0,0],[t,h+t,t*1.43],metal,'steel',t*.47,null,1)
 box(b,[0,s*h/2,0],[w,t,t*1.43],metal,'steel',t*.47,null,1)
 }
 box(b,[-.18*w,0,.21],[w*.66,.18,.19],metal,'steel',.074,null,1)
 return b
}
const jacketRows=[[-48.46,14.22,9.92,0,.76],[-47.46,14.94,10.02,0,.74],[-43,15.03,10.11,0,.63],[-39.1,15.76,10.47,0,.49],[-35,16.92,11.28,0,.24],[-30.2,17.67,11.72,0,.12],[-27,17.99,11.44,0,-.23],[-23.4,19.31,10.78,0,-.43],[-21,19.92,9.92,0,-.87],[-18.8,19.31,8.37,0,-1.09],[-17.3,16.51,7.53,0,-1.08],[-15.4,10.06,6.79,0,-1.57],[-13.57,6.12,5.65,0,-1.65]]
const coatProfile=profile(jacketRows)
function chest(x,y){
 const [w,d,,z]=coatProfile(y)
 return z+d*pow(max(.003,1-sq(x/w)),.46)
}
export function chestWear(parent){
 const g=group(parent,'Officer_jacket',0,50,0)
 loft(g,[[-23,8.2,7,0,-.92],[-17,6.65,6,0,-1.3],[-12.6,5.09,5.1,0,-.88],[-9.56,4.81,4.87,0,-.98],[-5.07,5.03,5.2,0,-1.5],[-2,4.48,4.21,0,-1.7]],(u,v)=>inter(0xb97853,0xe1a681,.8*gauss((v-.56)/.26)),'skin',{shape:(x,y,z,a)=>{
 return [x,y,z+.25*(gauss((abs(x)-1.1-.3*(y+14))/1.26)+gauss(x/1.98))*smooth(1,3,z)]
 }})
 // Shirt, button placket, leather hem, folds at waist
 loft(g,[[-57.03,12.61,8.41],[-54.6,12.45,9.19],[-51,13.66,9.72],[-47,13.07,8.91],[-38,13.69,9.97],[-30,14.48,10.85],[-24,14.97,9.64],[-17,8.43,6.17],[-14,5.8,5.52]],(u,v)=>tint(P.shirt,.76+.12*sin(PI*12*u+v*6)),'matte',{u:72,v:38,shape:(x,y,z,a,k)=>{
 let d=(.54*sin(9*a-2.46*k)+.21*sin(16*a+5*k)+.21*sin(28*k+7*a))*gauss((k-.25)/.21)
 return [x+d*sin(a),y,z+d*cos(a)+.66*smooth(-52,-47,y)]
 }})
 const opening=profile([[-48.46,5.17],[-44,5.7],[-34.9,6.17],[-30,6.6],[-25,7.64],[-21,7.51],[-15.3,6.32],[-13.57,4.13]])
 function leather(t,v){
 const y=mix(-48.46,-15.46,v),[w,d,,cz]=coatProfile(y),a=Math.asin(opening(y)[0]/w)
 const angle=mix(a,tau-a,t)
 const fold=.41*(sin(33*t+2*v)+.6*sin(38*v+31*t)+.34*cos(65*t+12*v))*gauss((v-.15)/.29)*sin(t*PI)
 return [(w+fold)*sin(angle),y+.23*sin(3*angle)*sq(1-v),cz+(d+fold)*cos(angle)]
 }
 grid(g,84,48,leather,(u,v)=>inter(P.collar,P.coat,.95-.19*cos(4*PI*u)-.47*gauss((v-.63)/.19)),'leather')
 for(let k of [.0,.041,.984])seam(g,t=>leather(t,k),k===0?.22:.074,k===0?P.collar:P.trim,'leather',80)
 for(const s of [-1,1]){
 for(const k of [0,.013,.022])seam(g,v=>leather(s===1?k:1-k,v),k===0?.24:.053,k===0?0x603a24:P.trim,'leather',28)
 const b=group(g,'Breast_pocket_'+s,s*10.61,-36.48,chest(10.61,-36.48)-.02)
 b.rotation.y=s*.56
 box(b,[0,0,0],[6.75,8.08,.81],0x78422b,'leather',.37)
 box(b,[0,2.79,.51],[7.08,2.74,.52],P.trim,'leather',.22)
 stud(b,0,2.24,.78,.37)
 for(let j=0;j<3;j++){
 const [x,y]=leather(s===1?.021:.979,.074+j*.151)
 stud(g,x,y,chest(x,y)-.03,.326)
 }
 // Wide lapels with a thick piped front return
 const lapel=[[5.85,-33,9.97,.02],[7.94,-25.07,10.01,1],[8.14,-18.06,7.76,1.27],[7.24,-12.05,4.74,.96],[7.06,-9.34,-.34,.91],[5.32,-8.47,-4.64,.63],[2,-7.69,-6.4,.02]]
 const edge=(t,v)=>{
 let [x,y,z,w]=path(lapel,v)
 return [s*(x+(t-.5)*4.98*w),y-(t-.5)*1.51*w,z+(.74-1.28*t)*w+.41*w*sin(PI*t)]
 }
 grid(g,12,38,edge,(u,v)=>inter(P.collar,0xad7346,u*.4+.51*cos(PI*(v-.58))),'leather',false,s<0)
 for(const u of [.04,.13,.98])seam(g,v=>edge(u,v),u===.04?.19:.072,u===.13?P.trim:P.collar,'leather',32)
 }
 // Linen cravat. The layered knot overlaps the tucked ends.
 loft(g,[[-19.7,6.64,6.7,0,-.14],[-17.5,6.07,6.2,0,-.02],[-15.16,5.56,5.88,0,-.24],[-12.94,5.62,5.96,0,-.6],[-11.21,5.36,5.72,0,-.83],[-10.67,4.96,5.04,0,-.8]],(u,v)=>inter(0xa79075,0xfff9e4,.49+.33*sin(v*12+u*6)),'silk',{u:52,v:32,shape:(x,y,z,a,t)=>[x,y-.83*cos(a)+.24*sin(a),z+(.36*sin(t*11+a*2))*cos(a)]})
 for(const s of [-1,1]){
 const knot=group(g,'Stock_'+s)
 const cloth=(t,v)=>{
 let w=mix(2.24,5.23,smooth(0,.56,v))*(1-.29*v)
 let x=.12*s+s*w*(t+.52*v-.15),y=-15.81-13.03*v+2.76*t*v+.76*sin(t*PI)
 let z=mix(6.32,12.01,smooth(0,.69,v))+(.32*cos(t*PI*4+.75*sin(v*6))+.53*sin(t*PI))*sin(PI*(.09+v*.91))-.66*v*t
 return [x,y,z+.91*sin(PI*v)]
 }
 grid(knot,20,22,cloth,(u,v)=>inter(0xb29d85,P.tie,.5+.46*cos(u*PI*4+.75*sin(v*6))),'silk',false,s>0)
 seam(knot,v=>cloth(.98,v),.058,0xdbceb0,'silk',21)
 line(knot,[[s*1.8,-15.33,6.27,.42],[s*4.4,-13.3,4.16,1],[s*5.69,-11.64,1.56,1.06],[s*5.66,-11.04,-1,.34]],1.13,0xe2d8c1,'silk',{axis:[0,0,1],flat:.47})
 }
 loft(g,[[-20.2,1.87,.72,.23,8.84],[-19.34,1.81,1.73,.25,8.65],[-16.12,3.05,1.97,-.08,7.49],[-14.83,3.31,1.56,-.29,6.44],[-14.37,2.29,.44,-.27,6.13]],(u,v)=>inter(0xc4b8a3,0xf8f0dd,.52+.45*sin(9*tau*u+v)),'silk',{u:58,shape:(x,y,z,a,t)=>[x,y,z+.243*sin(a*9+t*2)*sin(t*PI)]})
 return g
}
