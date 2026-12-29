import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'
import {palette as P,stud} from './costume.js'
// Mantle is built over the shoulder arch. Its hem drifts away from the legs.
function capePoint(u,v){
 const t=u*2-1,edge=abs(t)
 const wind=smooth(.12,1,v),hem=v**3
 const a=t*mix(1.61,1.24,v)
 const w=19+12.9*pow(v,.78)+7.1*wind
 const fold=(.44+2.4*v)*sin(4.85*a+.46*sin(v*7)+.7)+(.33+.81*v)*sin(11*a+v*.65-.1)+.48*sin(16*a-v*4)
 const y=-14.09-4.17*edge*edge-59*v+hem*(4.1*sin(3.35*a-.9)+2.64*t-1.96*cos(7.6*t))
 const x=sin(a)*(w+fold)-pow(wind,2.5)*12.77+sin(5*v)*v*1.64
 const z=-3.17-9.05*cos(a)-.67*v-11.84*pow(v,1.37)-fold*cos(a)-v*edge*1.38-hem*(3.64-3.7*t+1.4*sin(a*5))
 return [x,y,z]
}
function coatOfArms(parent,surface,size=1,back=true){
 const g=parent
 function at(x,y,z){
 const p=surface(x,y)
 return [p[0],p[1],p[2]+(back?-1:1)*z*size]
 }
 function emblemRadius(y){
 return min(1,1.23*sqrt(clamp((y+1)*2.19)))
 }
 function patch(r,l,c){
 grid(g,21,21,(u,v)=>at((2*u-1)*emblemRadius(2*v-1)*r,(2*v-1)*r,l),c,'matte',false,back)
 }
 patch(1,.04,0x101a1f);patch(.971,.077,0xcfc8b4);patch(.916,.115,0x3e4747)
 patch(.871,.163,0x293334)
 for(const s of [1,-1]){
 const c=s===-1?0xe9e6d6:0x7088a7,shade=s===-1?0xaaa7a2:0x405571
 function span(x,y,z=.29){return at(s*x,y,z+(s<0?.11:0))}
 const shaft=t=>[mix(-.36,.779,t)+.041*sin(PI*t),mix(-.796,.639,t)]
 for(let j=0;j<7;j++){
 const t=j/7,[x,y]=shaft(t),[x1,y1]=shaft(t+.135)
 const X=min(.813,x1+.367-.23*t),Y=min(.842,y1+.473-.15*t)
 const feather=(u,v)=>{
 const r=1-pow(v,3.1)
 return span(mix(mix(x,x1,u*r),X,v)+.084*sin(PI*v),mix(mix(y,y1,u*r),Y,v)-.014*sin(PI*v),.253+j*.009+.014*sin(PI*u))
 }
 grid(g,5,8,feather,(u,v)=>inter(shade,c,.21+.73*sin(u*PI)),'matte',false,s>0)
 for(const u of [.013,.976])seam(g,v=>feather(u,v),.077*size,0x22282d,'ink',8,4)
 }
 for(let j=0;j<6;j++){
 const h=j/6,[x,y]=shaft(h+.094),[x1,y1]=shaft(h+.249)
 const feather=(u,v)=>span(mix(mix(x,x1,u*(1-v)),.092+.064*j,v)-.03*sin(v*PI),mix(mix(y,y1,u*(1-v)),min(.738,y1+.33),v),.338+.027*u)
 grid(g,4,6,feather,(u,v)=>inter(shade,c,.52+.48*sin(u*PI)),'matte')
 seam(g,v=>feather(0,v),.061*size,0x29343b,'ink',7,4)
 }
 seam(g,t=>span(...shaft(t),.389),.132*size,shade,'matte',12,5)
 }
}
export function mantle(parent){
 const g=group(parent,'Scout_mantle',0,50,0)
 // Interior return closes the space between the raised collar and stock.
 loft(g,[[-23.2,13.82,10.26,0,-1.2],[-19.94,11.84,8.96,0,-.47],[-16,10.4,7.65,0,-1.57],[-12.81,7.99,6.92,0,-1.74],[-10.37,6.93,6.35,0,-2.55],[-10.04,5.14,5.6,0,-1.47]],(u,v)=>inter(P.collar,0x34211a,v*.79),'leather',{shape:(x,y,z,a,v)=>[x,y-1.69*max(0,cos(a)),z-1.94*max(0,cos(a))]})
 const drape=group(g,'Cape')
 grid(drape,108,50,capePoint,(u,v)=>tint(P.moss,(.69+.28*v)*(.93+.1*cos(8.4*PI*u+1.78*v))),'velvet')
 for(let t of [0,1]){
 seam(drape,v=>capePoint(t,v),.24,P.forest,'velvet',48)
 seam(drape,v=>capePoint(mix(.008,.992,t),v),.08,P.edge,'matte',46)
 }
 for(let v of [1,.983]){
 seam(drape,t=>capePoint(t,v),v===1?.32:.067,v===1?P.forest:P.edge,'matte',94)
 }
 coatOfArms(drape,(x,y)=>capePoint(.5+.114*x,.471-.156*y))
 // Upper back of the hood, cut wide enough to fall in a loose triangular fold.
 const hood=(u,v)=>{
 const a=(u-.5)*PI,ct=cos(a)
 return [sin(a)*(11.53+6.37*sin(v*PI)-3.09*v),-9.78-5.3*abs(sin(a))-v*(21.05-13.06*abs(sin(a)))+1.42*sin(6*a)*v,-2-ct*(9.23+6.4*v+5.8*sin(v*PI)+1.12*sin(4*a+6*v))-.81*sin(2*a)]
 }
 grid(g,72,28,hood,(u,v)=>inter(0x222819,P.moss,.44-.32*cos(4.7*PI*v+u*10)+.18*cos(7.1*u)),'velvet')
 seam(g,u=>hood(u,1),.245,P.forest,'velvet',62)
 // Bias-cut cowl crossing in front of the collar, rolled edges and nested folds.
 for(const s of [-1,1]){
 const outer=[[-.56,-30.78,13.85],[8.66,-30.18,12.31],[15.56,-25.59,10.06],[18.24,-21.86,7.2],[17.01,-16.97,-3.94],[12.63,-15.05,-10.48],[.02,-17.4,-16.27]]
 const inner=[[-.47,-24.1,13.15],[6.21,-21.55,10.93],[8.11,-16.26,8.43],[9.01,-10.61,3.41],[8.22,-7.02,-5.54],[5.72,-9.08,-8.37],[.02,-7.42,-9.46]]
 function cowl(u,v){
 let A=path(inner,u),B=path(outer,u),[x,y,z]=A.map((q,i)=>mix(q,B[i],v))
 const fold=(sin(v*PI)*2.3+(.55+.6*sin(PI*u))*sin(v*PI*4.52+u*3.46+.52*s)*sin(PI*v))
 const a=u*PI
 return [s*(x+fold*sin(a)*1.24),y+fold*.64+s*.5*cos(a)*sin(a),z+fold*cos(a)+s*.19*sin(v*PI)-.51*gauss(u/.168)+1.15*gauss((u-.431)/.084)]
 }
 grid(g,81,31,cowl,(u,v)=>tint(P.moss,.86+.19*sin(PI*v)+.136*sin(PI*4.52*v+u*3.46)),'velvet',false,s>0)
 seam(g,t=>cowl(t,.02),.49,P.forest,'velvet',60)
 seam(g,t=>cowl(t,.973),.46,P.forest,'velvet',60)
 seam(g,t=>cowl(t,.94),.11,P.edge,'velvet',56)
 // Lower sweep above each shoulder
 const flare=(u,v)=>{
 const a=path([[.38,-28.17,12.86],[6.11,-26.97,12.85],[11.24,-23.44,9.68],[14.84,-18.46,4.59],[18.41,-17.45,-2.86],[14.88,-19.33,-8.51]],u)
 const b=path([[6.37,-32.37,12.81],[11.96,-31.36,9.83],[14.94,-30.66,3.39],[19.53,-32.21,-6.43],[21.63,-36.19,-9.66],[15,-32.57,-13.42]],u)
 const f=1.04*sin(PI*v)*sin(3.64*PI*v+u*4.4)
 return [s*(mix(a[0],b[0],v)+u*f),mix(a[1],b[1],v)+1.72*sin(u*PI*v),mix(a[2],b[2],v)+f*(1-u)]
 }
 grid(g,42,21,flare,(u,v)=>inter(0x252e20,P.moss,.64+.26*sin(4.1*v*PI)),'velvet',false,s>0)
 seam(g,v=>flare(0,v),.19,P.edge,'matte',20)
 seam(g,u=>flare(u,1),.15,P.forest,'matte',42)
 line(g,[[s*1,-26.14,15.12,.58],[s*2.39,-25.92,15.05,1],[s*4.29,-25.41,14.69,.8],[s*5.81,-24.68,13.81,.01]],.74,P.belt,'leather',{flat:.45,axis:[0,0,1]})
 stud(g,s*3.41,-25.8,15.08,.3)
 }
 // High opaque lining under the lapels.
 loft(g,[[-18.5,10.7,8,0,-1.01],[-15.7,10.3,7.84,0,-1.33],[-12,9.26,7.06,0,-1.6],[-9.33,8.05,6.04,0,-2.1],[-8.91,5.81,5.91,0,-2.17]],0x3a291d,'leather',{shape:(x,y,z,a,t)=>[x,y-7.08*max(0,cos(a))*t,z-1.76*max(0,cos(a))]})
 // Tarnished metal medallion
 const y=-26.21
 sph(g,[0,y,15.57],[2.39,2.42,.78],P.belt,'leather')
 sph(g,[0,y,15.91],[2.15,2.13,.56],P.brass,'brass')
 sph(g,[0,y,16.13],[1.86,1.86,.42],0x695132,'brass')
 for(let j=0;j<14;j++)sph(g,[1.64*sin(tau*j/14),y+1.64*cos(tau*j/14),16.41],[.091,.091,.086],0xe1c582,'brass',null,9)
 for(let s of [-1,1]){
 line(g,[[-.77*s,y-.96,16.49,.06],[.09*s,y,16.61,.77],[.93*s,y+1.18,16.49,.01]],.22,0xe5c482,'brass')
 for(let i=0;i<3;i++)line(g,[[s*(-.34+.31*i),y-.5+.34*i,16.59,.21],[s*(.68+i*.21),y-.16+.31*i,16.56,.06]],.53,P.brass,'brass',{sides:5,steps:4})
 }
 return {drape}
}
