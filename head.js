import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'

// Height, half width, front depth (before muscle detail), occipital depth.
export const sections=profile([
 [-9.55,.02,6.28,6.26],[-9.42,.91,6.86,5.12],[-9.07,1.67,7.17,4.03],
 [-8.30,2.73,7.4,2.45],[-7.3,3.87,7.43,.74],[-6.2,4.94,7.61,-1.36],
 [-5.15,5.57,7.71,-3.1],[-4.25,6.02,7.74,-5.7],[-3.3,6.35,7.76,-7.47],[-2.04,6.8,7.79,-8.85],
 [-1.1,7.02,7.85,-9.43],[.3,7.11,7.96,-9.99],[1.1,7.22,8.18,-10.21],[2.6,7.29,8.24,-10.28],
 [4.8,7.44,7.96,-10.04],[6.5,7.34,7.63,-9.54],[8.2,6.86,6.83,-8.61],
 [9.8,5.95,5.67,-7.06],[11.2,4.56,4.09,-5.11],[12.16,2.6,2.31,-3.04],[12.55,.02,-.45,-.48]
])
export const equator=profile([[-9.55,6.27],[-9.07,5.43],[-8.3,4.49],[-7.3,3.39],[-6.2,2.26],[-5.15,1.43],[-4.25,.95],[-3.3,.62],[-2,.38],[.2,.13],[3,-.13],[8,-.71],[10,-.76],[12.55,-.46]])
const ridge=profile([[-5.4,0,.85],[-4.79,.17,.8],[-4.52,.55,.91],[-4.23,1.56,.84],[-3.93,2.02,.78],[-3.55,1.98,.72],[-2.9,1.68,.66],[-1,1.08,.63],[.6,.5,.77],[1.9,0,.95]])
const lipY=x=>-6.21+.045*gauss((abs(x)-.28)/.3)-.09*pow(x/2.06,2)-.037*gauss(x/.2)
function offset(X,y){
 const x=abs(X)
 let z=-.55*gauss((x-3.26)/2.03,(y-.05)/1.05) // orbit
 z+=.28*gauss((x-3.12)/2.44,(y-.82-.12*(x-2.9))/.5)
 z+=.25*gauss((x-4.2)/2.44,(y+1.86)/1.56)
 z-=.04*gauss((x-5.28)/1.9,(y+4.23)/1.86)
 if(y<2&&y>-5.4){
 const [height,width]=ridge(y)
 z+=height*gauss(x/width)+.67*gauss((x-.9)/.46,(y+4.05)/.36)
 z-=.25*gauss((x-.71)/.25,(y+4.29)/.13)
 }
 if(y<-4.51){
 z-=.082*gauss(x/.23,(y+5.23)/.55)
 const m=y-lipY(x),edge=smooth(2.16,.58,x)
 z+=.22*gauss((m-.143)/.144)*edge+.27*gauss((m+.21)/.21)*edge
 z-=.1*gauss(m/.057)*edge+.17*gauss(x/1.55,(y+6.96)/.31)
 z+=.33*gauss(x/2.17,(y+8.28)/.84)
 }
 return z
}
export function faceDepth(x,y){
 const [w,f,b]=sections(y),k=sqrt(max(0,1-sq(x/w)))
 const r=f-equator(y)[0]
 return f+r*(pow(k,.81)-1)+offset(x,y)*smooth(0,.5,k)
}
function complexion(u,v,[X,y,z]){
 const x=abs(X),front=smooth(.1,4.7,z)
 let c=C(0xe9b690)
 if(z<0)return tint(c,.78)
 c.lerp(C(0xc37b60),.38*gauss((x-4.24)/2.3,(y+1.95)/1.64))
 c.lerp(C(0xba7058),.22*gauss(x/1.3,(y+4.11)/.72))
 c.lerp(C(0xc46b58),.48*smooth(.38,.03,abs(y-lipY(x)))*smooth(2.22,.72,x))
 c.lerp(C(0x9e5848),.56*gauss(x/1.35,(y+4.44)/.25))
 c.lerp(C(0x864c40),.77*gauss((x-3.23)/2.13,(y+.22)/1.08))
 c.lerp(C(0x553337),.65*gauss((x-3.3)/2.1,(y-.32)/.59))
 c.lerp(C(0xa56954),.44*gauss((x-1.22)/.47,(y+.48)/1.25))
 c.lerp(C(0xab6956),.27*gauss((x-2.02)/.78,(y+.96)/.58))
 c.multiplyScalar((1-.49*smooth(2.4,6.4,y)-.13*smooth(4.8,6.99,x))*(.76+.24*front))
 return c
}
function onFace(parent,s,rows,r,c,kind='skin',lift=.025){
 const pts=rows.map(([x,y,w=1])=>[s*x,y,faceDepth(x,y)+lift,w])
 return line(parent,pts,r,c,kind,{axis:[0,0,1],flat:.62,sides:7,steps:rows.length*5})
}
function skull(head){
 grid(head,178,156,(u,v)=>{
 // Concentrate samples around the nose, chin, lips and eyes.
 let y=v<.70?mix(-9.55,2.85,v/.7):mix(2.85,12.55,(v-.7)/.3)
 const [w,f,b]=sections(y),a=u*tau,x=w*sin(a),k=cos(a)
 const mid=equator(y)[0]
 return [x,y,k>0?faceDepth(x,y):mid+(mid-b)*k]
 },complexion,'skin',true)
 for(const s of [-1,1]){
 onFace(head,s,[[.35,-4.43,.02],[.5,-4.32,.6],[.7,-4.26,1],[.91,-4.24,1],[1.07,-4.27,.38],[1.12,-4.32,.03]],.059,0x653932,'ink',.03)
 onFace(head,s,[[1.18,-4.31,.12],[1.33,-4.12,.7],[1.3,-3.95,.51],[1.19,-3.84,0]],.022,0xb07055)
 onFace(head,s,[[.68,1.79,0],[.91,1.05,.76],[1.11,.89,.43],[1.2,.68,0]],.035,0xb7735c)
 onFace(head,s,[[.7,1.88,0],[.65,1.46,.71],[.72,1.10,0]],.024,0xc78c6c)
 }
 const rows=Array.from({length:33},(_,i)=>{let x=(i/16-1)*2.05;return [x,lipY(x),.11+.89*pow(sin(PI*i/32),.37)]})
 onFace(head,1,rows,.057,0x562d29,'ink',.078)
 onFace(head,1,[[-1.24,-6.88,0],[-.48,-6.89,.85],[.43,-6.89,.85],[1.31,-6.88,0]],.034,0xb4785c)
 onFace(head,1,[[-.78,-6.42,0],[-.35,-6.43,.67],[.43,-6.42,.43],[.72,-6.41,0]],.029,0xf1b69a)
}
function ear(head,s){
 const g=group(head,s>0?'AuricleL':'AuricleR',s*6.85,-1.17,.06)
 g.rotation.y=s*.61;g.rotation.z=-s*.22
 const shade=0xbb7057
 sph(g,[s*.31,0,0],[.96,2.38,.56],0xd99371,'skin')
 sph(g,[s*.27,-1.73,.12],[.66,.78,.54],0xe1a580,'skin')
 sph(g,[s*.45,.26,.4],[.62,1.58,.17],shade,'skin')
 sph(g,[s*.19,-.35,.53],[.4,.68,.11],0x965744,'skin')
 const rim=[[-.32,.14,.04,.2],[-.53,1.12,.11,.68],[-.1,2.03,.24,.88],[.59,2.19,.26,1],[1.08,1.73,.23,1],[1.16,.83,.25,.87],[.98,-.19,.28,.74],[.75,-1.27,.37,.52],[.44,-1.81,.51,.13]]
 const fold=[[.05,-1.26,.52,.13],[.6,-.6,.57,.79],[.62,.14,.57,1],[.15,1.13,.53,.77],[.5,1.41,.44,.08]]
 for(const rows of [rim,fold])line(g,rows.map(([x,...p])=>[s*x,...p]),.19,0xebb18c,'skin',{sides:9})
 sph(g,[s*-.04,-.54,.49],[.3,.45,.28],0xde9b74,'skin')
}
function eyelids(head,s){
 // Inner and outer canthus, sharp upper lid, visible lower waterline.
 const A=profile([[1.52,-.349,-.355],[1.93,-.069,-.423],[2.71,.121,-.5],[3.44,.146,-.496],[4.16,.168,-.344],[4.62,.22,-.116],[4.95,.207,.197]])
 const lid=(x,v)=>{let [a,b]=A(x);return mix(b,a,v)}
 const depth=(x,y)=>faceDepth(x,y)+.052+.38*max(0,1-sq((x-3.24)/1.74))*max(0,1-sq((y+.14)/1.04))
 const g=group(head,s===1?'LidsL':'LidsR',0,-.28,0)
 grid(g,48,10,(u,v)=>{
 const x=mix(1.52,4.95,u),y=lid(x,v);return [s*x,y+.28,depth(x,y)]
 },(u,v)=>inter(0xf9eddb,0x886f6c,.76*pow(v,2.4)+.43*pow(abs(2*u-1),3.2)),'skin',false,s<0)
 const eyeball=group(g,s===1?'IrisL':'IrisR',0,0,0)
 // Track iris on the corneal surface. Visible circle clipped to the lid aperture.
 const nu=28,nv=14
 const iris=grid(eyeball,nu,nv,()=>[0,0,0],0x778189,'eye')
 iris.userData.dynamic=true;iris.frustumCulled=false
 const seed=rng(511)
 const noise=Array.from({length:64},()=>seed())
 const track=(dx=0,dy=0)=>{
 const cx=3.21+s*dx,cy=-.008+dy,r=.532
 const {position,color}=iris.geometry.attributes
 for(let i=0;i<=nu;i++){
 let x=cx+r*(i/nu*2-1),h=sqrt(max(0,r*r-sq(x-cx))),[hi,lo]=A(x)
 for(let j=0;j<=nv;j++){
 const id=i+j*(nu+1),y=clamp(mix(cy-h,cy+h,j/nv),lo,hi)
 position.setXYZ(id,s*x,y+.28,depth(x,y)+.033)
 const X=x-cx,Y=y-cy,d=hypot(X,Y)/r,theta=(atan2(Y,X)+PI)/tau
 const q=noise[clamp(Math.floor(theta*64),0,63)]
 let c=inter(0x19202b,0x75838c,clamp(.35-Y*1.23)*(.54+.48*q))
 c.lerp(C(0x141319),smooth(.77,.98,d))
 c.lerp(C(0x06050b),smooth(.55,.397,d))
 c.multiplyScalar(1-.62*smooth(-.19,.26,y))
 c.lerp(C(0xfff7e3),.97*gauss((s*X+.216)/.091,(Y+.029)/.063))
 c.lerp(C(0xf0efed),.34*gauss((s*X-.19)/.064,(Y+.34)/.044))
 color.setXYZ(id,c.r,c.g,c.b)
 }
 }
 position.needsUpdate=color.needsUpdate=true;iris.geometry.computeVertexNormals()
 }
 if(s===-1){const a=iris.geometry.index.array;for(let i=0;i<a.length;i+=3){let j=a[i];a[i]=a[i+1];a[i+1]=j}}
 track()
 for(let v of [0,1]){
 const pts=Array.from({length:26},(_,i)=>{
 const u=i/25,x=mix(1.52,4.95,u),y=lid(x,v)
 return [s*x,y+.28,depth(x,y)+.022,.23+.77*pow(sin(u*PI),.36)*(v?.55+u:.83-u*.36)]
 })
 line(g,pts,v?.088:.056,v?0x26191a:0x62392e,'ink',{sides:7,steps:44})
 // Rim of the lid returns to the recessed socket.
 grid(g,40,6,(u,t)=>{
 const x=mix(1.52,4.95,u),y=lid(x,v),Y=y+(v?1:-1)*t*.42*sin(PI*u)
 return [s*x,Y+.28,mix(depth(x,y)-.009,faceDepth(x,Y)-.022,t)+.044*sin(t*PI)]
 },(u,t)=>inter(v?0x673e34:0xcc8b72,v?0x9c6150:0xc98e73,t),'skin',false,(v===1)!==(s>0))
 }
 onFace(head,s,[[1.58,-.04,.01],[2.12,.31,.7],[2.82,.47,1],[3.57,.49,.86],[4.5,.46,.53],[5.13,.23,.02]],.049,0x673f36,'ink',.112)
 onFace(head,s,[[1.61,-.58,0],[2.36,-.82,.64],[3.37,-.92,.88],[4.36,-.62,.56],[4.99,-.06,.07]],.041,0x9c5e4d,'skin',.04)
 onFace(head,s,[[2.01,-1.07,.05],[2.57,-1.18,.54],[3.68,-1.18,.02]],.022,0xba7d62)
 onFace(head,s,[[4.34,.19,.69],[4.77,.23,.84],[5.29,.33,0]],.081,0x352021,'ink',.08)
 onFace(head,s,[[4.81,-.03,0],[5.01,.02,.81],[5.28,.09,.03]],.036,0x6a3f33,'ink')
 // Dense, swept eyebrows
 const brow=profile([[.96,.84,.002],[1.38,.61,.16],[2.26,.78,.2],[3.56,1.11,.16],[4.84,1.26,.101],[5.98,1.03,.005]])
 grid(head,48,5,(u,v)=>{
 const x=.96+5.02*u,[y,w]=brow(x),Y=y+(2*v-1)*w
 return [s*x,Y,faceDepth(x,Y)+.07+.062*sin(v*PI)]
 },(u,v)=>inter(0x21191a,0x4a3026,v*.66),'hair',false,s<0)
 for(let i=0;i<19;i++){
 const x=1.04+i*.23,[y,w]=brow(x)
 onFace(head,s,[[x-.09,y-.79*w,.06],[x,y+.11*w,.72],[x+.2,y+1.08*w,0]],.019,0x392621,'hair',.105)
 }
 return {g,track}
}
export function buildHead(parent){
 const head=group(parent,'Head')
 skull(head)
 ear(head,-1);ear(head,1)
 const eyes=[eyelids(head,-1),eyelids(head,1)]
 return {head,eyes}
}
