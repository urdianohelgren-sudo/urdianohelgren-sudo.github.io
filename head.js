import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'

// Height, half width, front depth (before muscle detail), occipital depth.
export const sections=profile([
 [-9.64,.035,6.08,6.05],[-9.51,.91,6.68,5.05],[-9.11,1.56,7.05,3.87],
 [-8.30,2.57,7.28,2.2],[-7.3,3.68,7.49,.33],[-6.2,4.76,7.69,-1.75],
 [-5.15,5.38,7.76,-3.28],[-4.25,5.78,7.79,-5.83],[-3.3,6.17,7.83,-7.54],[-2.04,6.65,7.88,-8.85],
 [-1.1,6.92,7.94,-9.43],[.3,7.11,7.96,-9.99],[1.1,7.22,8.18,-10.21],[2.6,7.29,8.24,-10.28],
 [4.8,7.44,7.96,-10.04],[6.5,7.34,7.63,-9.54],[8.2,6.86,6.83,-8.61],
 [9.8,5.95,5.67,-7.06],[11.2,4.56,4.09,-5.11],[12.16,2.6,2.31,-3.04],[12.55,.02,-.45,-.48]
])
export const equator=profile([[-9.64,6.06],[-9.07,5.43],[-8.3,4.49],[-7.3,3.39],[-6.2,2.26],[-5.15,1.43],[-4.25,.95],[-3.3,.62],[-2,.38],[.2,.13],[3,-.13],[8,-.71],[10,-.76],[12.55,-.46]])
const ridge=profile([[-5.12,0,.55],[-4.76,.17,.5],[-4.59,.56,.52],[-4.37,1.22,.59],[-4.13,1.73,.68],[-3.94,1.85,.71],[-3.65,1.79,.71],[-3.08,1.56,.675],[-1,1,.66],[.6,.42,.8],[2,0,.95]])
const lipY=x=>-6.20+.054*gauss((abs(x)-.48)/.39)-.13*sq(x/2.03)-.039*gauss(x/.37)-.008*x
function offset(X,y){
 const x=hypot(X,.07)
 // Concave infraorbital plane, glabella and raised cheekbone.
 let z=-.54*gauss((x-3.27)/2.16,(y+.12)/1.16)
 z+=.39*gauss((x-2.98)/2.32,(y-.89-.106*(x-2.95))/.58)
 z+=.29*gauss((x-4.42)/2.24,(y+1.91)/1.47)
 z+=.116*gauss((x-3.16)/1.65,(y+1.01)/.43)
 z-=.145*gauss((x-4.75)/1.68,(y+4.31)/1.68)
 z-=.078*gauss((x-.67)/.15,(y-1.17)/.69)
 if(y<2&&y>-5.12){
 const [height,width]=ridge(y)
 const alar=y+4.11-.084*(x-.66)
 z+=height*gauss(x/width)+.55*gauss((x-.878)/.383,alar/.449)
 z+=.143*gauss(x/1.36,(y+2.41)/1.35)
 z-=.161*gauss((x-.73)/.281,(alar+.214)/.127)
 z-=.076*gauss((x-1.251)/.117,(y+4.136)/.37)
 }
 if(y<-4.51){
 z-=.092*gauss(x/.209,(y+5.257)/.5)
 z+=.074*gauss((x-.291)/.212,(y+5.36)/.51)
 const m=y-lipY(X),edge=smooth(2.07,.41,x)
 z+=.237*gauss((m-.151)/.19)*edge+.318*gauss((m+.21)/.245)*edge
 z-=.093*gauss(m/.061)*edge+.237*gauss(x/1.31,(y+7.01)/.251)
 z-=.067*gauss((x-1.934)/.28,(y+6.317)/.24)
 z+=.312*gauss(x/2.19,(y+8.052)/.879)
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
 let c=C(0xf2bf96)
 if(z<0)return tint(c,.78)
 c.lerp(C(0xc37b60),.38*gauss((x-4.24)/2.3,(y+1.95)/1.64))
 c.lerp(C(0xba7058),.22*gauss(x/1.3,(y+4.11)/.72))
 c.lerp(C(0xc37e69),.65*smooth(.413,.079,abs(y-lipY(X)))*smooth(2.12,.89,x))
 c.lerp(C(0x935949),.54*gauss(x/1.12,(y+4.46)/.223))
 c.lerp(C(0x764334),.92*gauss((x-3.12)/2.19,(y+.221)/1.1))
 c.lerp(C(0x3e2420),.81*gauss((x-3.23)/2.15,(y-.348)/.681))
 c.lerp(C(0x6b453a),.65*gauss((x-1.22)/.47,(y+.48)/1.25))
 c.lerp(C(0xab6956),.27*gauss((x-2.02)/.78,(y+.96)/.58))
 c.lerp(C(0x735447),.54*gauss(x/.98,(y+7.06)/.266))
 c.lerp(C(0x65372b),.57*gauss((x-1.96)/.179,(y+6.32)/.108))
 c.lerp(C(0x925335),.35*gauss((x-1.037)/.32,(y-1.026)/.53))
 c.multiplyScalar((1-.49*smooth(2.4,6.4,y)-.13*smooth(4.8,6.99,x))*(.76+.24*front))
 return c
}
function onFace(parent,s,rows,r,c,kind='skin',lift=.025){
 const pts=rows.map(([x,y,w=1])=>[s*x,y,faceDepth(x,y)+lift,w])
 return line(parent,pts,r,c,kind,{axis:[0,0,1],flat:.62,sides:7,steps:rows.length*3})
}
function skull(head){
 const latitude=profile([[0,-9.64],[13,-8.39],[22,-7.02],[50,-5.51],[57,-4.79],[81,-3.53],[96,-1.32],[116,1.41],[140,12.55]])
 const angle=profile([[0,0],[18,.278],[45,1.114],[55,1.623],[72,PI]])
 grid(head,144,140,(u,v)=>{
 // Concentrate samples at the nose, chin, lips and eyes.
 const y=latitude(v*140)[0]
 const [w,f,b]=sections(y),a=angle(144*min(u,1-u))[0]*(u>.5?-1:1),x=w*sin(a),k=cos(a)
 const mid=equator(y)[0]
 return [x,y,k>0?faceDepth(x,y):mid+(mid-b)*k]
 },complexion,'skin',true)
 for(const s of [-1,1]){
 onFace(head,s,[[.31,-4.48,.02],[.46,-4.358,.69],[.633,-4.283,1],[.812,-4.251,.81],[.961,-4.259,.53],[1.081,-4.328,.01]],.065,0x40251e,'ink',.043)
 onFace(head,s,[[.991,-4.36,0],[1.189,-4.238,.66],[1.25,-4.044,.58],[1.179,-3.681,0]],.023,0x985b44)
 onFace(head,s,[[.793,2.21,0],[.636,1.32,.47],[.68,.76,.82],[1.11,.241,0]],.032,0x996048)
 }
 const rows=Array.from({length:37},(_,i)=>{const x=(i/18-1)*2.04;return [x,lipY(x),.13+.71*pow(sin(PI*i/36),.36)+.48*gauss((abs(x)-1.83)/.183)]})
 onFace(head,1,rows,.05,0x39211b,'ink',.084)
 onFace(head,1,[[-.89,-6.42,0],[-.45,-6.422,.59],[.13,-6.469,.47],[.46,-6.45,0]],.038,0xf7c4ab)
}
function ear(head,s){
 const g=group(head,s>0?'AuricleL':'AuricleR',s*6.96,-1.10,.045)
 g.rotation.y=s*.54;g.rotation.z=-s*.275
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
 // The two lids meet at the inner and outer canthus. Sculpt the wet rims
 // outwards from the socket, then trim each iris against this aperture.
 const A=profile([[1.47,-.346,-.351],[1.96,-.003,-.396],[2.67,.207,-.509],[3.4,.245,-.523],[4.17,.263,-.371],[4.71,.277,-.087],[5.14,.239,.225]])
 const lid=(x,v)=>{let [a,b]=A(x);return mix(b,a,v)}
 const depth=(x,y)=>faceDepth(x,y)+.065+.346*max(0,1-sq((x-3.31)/1.91))*max(0,1-sq((y+.092)/1.21))
 const g=group(head,s===1?'LidsL':'LidsR',0,-.28,0)
 const at=(x,y,d=0)=>[s*x,y+.28,depth(x,y)+d]
 grid(g,46,9,(u,v)=>{
 const x=mix(1.47,5.14,u);return at(x,lid(x,v))
 },(u,v)=>inter(0xe7dfd1,0x624943,.87*pow(v,1.57)+.65*pow(abs(2*u-1),2.84)),'eye',false,s<0)
 const eyeball=group(g,s===1?'IrisL':'IrisR')
 const nu=42,nv=22
 const iris=grid(eyeball,nu,nv,()=>[0,0,0],0x778189,'eye',false,s<0)
 iris.userData.dynamic=true;iris.frustumCulled=false
 const seed=rng(511)
 const noise=Array.from({length:96},()=>seed())
 const dark=C(0x171b22),silver=C(0xa4b4b7),rim=C(0x23242a),pupil=C(0x0e1015)
 const glint=C(0xfff8e4),cool=C(0xdbf1ff),c=C(0)
 let lastX=NaN,lastY=NaN
 const track=(dx=0,dy=0)=>{
 if(abs(lastX-dx)+abs(lastY-dy)<.0006)return
 lastX=dx;lastY=dy
 const cx=3.196+s*dx,cy=.013+dy,r=.578
 const {position,color}=iris.geometry.attributes
 for(let i=0;i<=nu;i++){
 let x=cx+r*(i/nu*2-1),h=sqrt(max(0,r*r-sq(x-cx))),[hi,lo]=A(x)
 const low=clamp(cy-h,lo,hi),high=clamp(cy+h,lo,hi)
 for(let j=0;j<=nv;j++){
 const id=i+j*(nu+1),y=mix(low,high,j/nv)
 const X=x-cx,Y=y-cy,d=hypot(X,Y)/r,theta=(atan2(Y,X)+PI)/tau
 position.setXYZ(id,s*x,y+.28,depth(x,y)+.027+.019*(1-d*d))
 const q=noise[clamp(Math.floor(theta*96),0,95)]
 c.copy(dark).lerp(silver,clamp(.381-Y*1.33)*(.55+.45*q)*(1-.2*gauss((d-.52)/.059)))
 c.lerp(rim,smooth(.772,.955,d)).lerp(pupil,smooth(.496,.399,d))
 c.multiplyScalar(1-.77*smooth(-.27,.223,y))
 c.lerp(glint,.83*gauss((s*X+.214)/.085,(Y+.017)/.055))
 c.lerp(cool,.54*gauss((s*X+.097)/.033,(Y-.012)/.029)+.25*gauss((s*X-.171)/.078,(Y+.386)/.031))
 color.setXYZ(id,c.r,c.g,c.b)
 }
 }
 position.needsUpdate=color.needsUpdate=true;iris.geometry.computeVertexNormals()
 }
 track()
 for(let v of [0,1]){
 const pts=Array.from({length:29},(_,i)=>{
 const u=i/28,x=mix(1.47,5.14,u),y=lid(x,v)
 return [...at(x,y,.043),.21+.78*pow(sin(u*PI),.35)*(v?.63+u*.98:.64+u*.47)]
 })
 line(g,pts,v?.098:.064,v?0x201616:0x4d3024,'ink',{sides:7,steps:36})
 grid(g,42,6,(u,t)=>{
 const x=mix(1.47,5.14,u),y=lid(x,v),Y=y+(v?.385:-.308)*t*sin(PI*u)
 return [s*x,Y+.28,mix(depth(x,y),faceDepth(x,Y)-.028,t)+.057*sin(t*PI)]
 },(u,t)=>inter(v?0x513028:0xe0a789,v?0x986048:0xa86e52,t),'skin',false,(v===1)!==(s>0))
 }
 // At full closure the cornea recedes behind this curved lid margin.
 const closed=Array.from({length:27},(_,i)=>{
 const u=i/26,x=mix(1.47,5.14,u),y=lid(x,0)+.031
 return [s*x,y,faceDepth(x,y)+.048,.14+.86*pow(sin(PI*u),.52)]
 })
 line(head,closed,.067,0x34211d,'ink',{sides:6,steps:28})
 // Eyelid creases, the outer corner and fine lower lashes.
 const fold=Array.from({length:17},(_,i)=>{
 const u=i/16,x=mix(1.56,5.27,u),y=lid(x,1)+.248*sin(PI*u)+.054
 return [s*x,y,faceDepth(x,y)+.066+.048*sin(PI*u),sin(PI*u)]
 })
 line(head,fold,.043,0x482c25,'ink',{sides:5,steps:25})
 onFace(head,s,[[1.44,-.635,0],[2.16,-.811,.7],[3.44,-.883,.74],[4.59,-.559,.69],[5.173,-.113,.02]],.038,0x894c37,'skin',.042)
 onFace(head,s,[[1.71,-1.032,.01],[2.59,-1.096,.59],[3.85,-1.127,0]],.032,0xa56346)
 onFace(head,s,[[4.223,.295,.64],[4.92,.286,1],[5.416,.372,0]],.093,0x261716,'ink',.097)
 onFace(head,s,[[4.832,-.051,.73],[5.099,.013,.69],[5.314,.092,0]],.039,0x462922,'ink')
 for(let j=0;j<16;j++){
 const x=2.14+j*.171+seed()*.059,y=lid(x,0),d=.048+seed()*.084
 line(g,[[...at(x,y,.043),1],[...at(x+.037,y-.058,.057),.73],[...at(x+.101,y-d,.062),.01]],.021,0x432723,'ink',{steps:3,sides:4})
 }
 // A dark swept brow with small stacked hairs at the roots and tapered tails.
 const brow=profile([[.752,.852,.001],[1.114,.534,.174],[1.62,.574,.207],[2.46,.717,.174],[3.77,1.032,.145],[4.97,1.159,.104],[5.986,1.098,.003]])
 const shift=x=>s*.029*sin(x*1.8)
 grid(head,46,6,(u,v)=>{
 const x=.752+5.234*u,[y,w]=brow(x),Y=y+(2*v-1)*w+shift(x)
 return [s*x,Y,faceDepth(x,Y)+.076+.071*sin(v*PI)]
 },(u,v)=>inter(0x251c19,0x4b3429,v*.71),'hair',false,s<0)
 for(let i=0;i<32;i++){
 const x=.91+4.63*pow(i/32,1.45),[y,w]=brow(x),h=shift(x)+y
 const flip=smooth(.91,1.89,x),x2=x+mix(-.174,.47,flip)
 const rows=[[x+.017,h-w*.831,.079],[x,h+.029,.91],[x2,h+w*1.11+.055+(.161+seed()*.129)*(1-flip),0]]
 const pts=rows.map(([X,Y,W])=>[s*X,Y,faceDepth(X,Y)+.126,W])
 line(head,pts,.038+seed()*.014,seed()>.58?0x261916:0x452d22,'hair',{axis:[0,0,1],flat:.53,sides:4,steps:5})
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