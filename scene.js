import {make} from './figure.js'
import {T,PI,tau,sin,cos,min,max,abs,mix,clamp,smooth,hypot,rng} from './lib.js'
import {surfaces} from './surface.js'
import {shade} from './shade.js'
import {software} from './software.js'
import {renderer,rigLights} from './lighting.js'
const $=sel=>document.querySelector(sel)
const stage=$('#stage'),port=$('#viewport'),hide=$('#hide'),spin=$('#spin'),poster=$('#poster')
const touch=matchMedia('(pointer:coarse)').matches,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b))
const rand=rng(9521)
for(let i=0;i<52;i++){
 const m=document.createElement('i')
 m.style.cssText='top:'+rand()*100+'%;left:'+rand()*100+'%;scale:'+(rand()*.92+.34)+';animation-delay:'+(-rand()*23)+'s;animation-duration:'+(rand()*11+8)+'s;opacity:'+(rand()*.58+.08)
 $('.dust').append(m)
}
if(touch) $('.instruction span').textContent='拖动旋转 · 双指缩放'
$('#theme').onclick=e=>pressed(e.currentTarget,document.body.classList.toggle('light'))
const model=make(),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,680)
shade(model.root);surfaces(model.root);scene.add(model.root)
const lights=rigLights(scene)
const shadow=lights.key.shadow
shadow.mapSize.set(1024,1024)
shadow.normalBias=.126;shadow.bias=-.00006;shadow.intensity=.43
Object.assign(shadow.camera,{top:39,bottom:-39,left:-40,right:40,near:1,far:280})
shadow.camera.updateProjectionMatrix()
lights.key.target.position.set(0,-12,0)
scene.add(lights.key.target)
lights.key.castShadow=true
let canvas,gpu,cpu,bounds,aspect=1
let locked=false,hover=false,cover=0
let tx=0,ty=0,yaw=.1,pitch=0,az=-.24,el=.015,targetAz=az,targetEl=el,rotating=false
let view=0,zoom=0,prev=0,rest=0,now=0,dirty=true
let alive=true,blinkAt=3.76
function resize(){
 bounds=port.getBoundingClientRect()
 aspect=bounds.width/Math.max(1,bounds.height)
 const scale=cpu?min(1.33,680/max(bounds.width,bounds.height)):min(devicePixelRatio||1,2,1650/max(bounds.width,bounds.height))
 const w=Math.max(1,Math.round(scale*bounds.width)),h=Math.max(1,Math.round(scale*bounds.height))
 if(gpu){
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap
 gpu.setSize(w,h,false)
 }
 else cpu.resize(w,h)
 dirty=true
}
function boot(fallback=false){
 const next=document.createElement('canvas')
 next.setAttribute('aria-hidden','true')
 if(!fallback){
 try{
 const gl=next.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(gl)gpu=renderer({canvas:next,context:gl,preserveDrawingBuffer:false})
 }catch{gpu=null}
 }
 if(fallback||!gpu){
 gpu=null
 if(!fallback)return boot(true)
 cpu=software(next,model.root,cam)
 }else next.addEventListener('webglcontextlost',e=>{e.preventDefault();boot(true)},{once:true})
 if(canvas)canvas.replaceWith(next);else port.append(next)
 canvas=next
 resize();present(0,0)
 document.body.dataset.renderer=gpu?'webgl':'software'
 poster.hidden=true
}
const pointers=new Map()
let distance=0
const ease=t=>t*t*(3-2*t)
function updateButton(){
 pressed(hide,locked)
 hide.querySelector('span').textContent=locked?'可以看了':'不许偷看'
 $('#hint').textContent=locked?'再点一次，松开双手。':touch?'轻点画面引导视线，轻触按钮捂眼。':'移动鼠标引导视线，悬停按钮捂眼。'
 dirty=true
}
function auto(b){
 rotating=b;pressed(spin,b)
 spin.title=b?'停止旋转':'自动旋转';spin.setAttribute('aria-label',spin.title)
 dirty=true
}
function zoomTo(val){
 view=clamp(val,-.58,1)
 
 pressed($('#closeup'),view<=.17);pressed($('#full'),view>=.96)
 dirty=true
}
function reset(){
 auto(false);tx=ty=targetEl=0;targetAz=Math.round(az/tau)*tau
 hover=locked=false;updateButton()
}
function facing(e){
 if(!bounds||pointers.size)return
 const w=port.getBoundingClientRect(),faceY=w.top+w.height*(.286-.184*clamp(zoom))
 tx=Math.tanh((e.clientX-w.left-w.width/2)/(w.width*.43))
 ty=Math.tanh((e.clientY-faceY)/(w.height*.42))
 dirty=true
}
hide.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;updateButton()}}
hide.onpointerleave=()=>{hover=false;updateButton()}
hide.onclick=()=>{locked=!locked;hover=false;updateButton()}
$('#full').onclick=()=>zoomTo(1)
$('#closeup').onclick=()=>zoomTo(0)
spin.onclick=()=>auto(!rotating)
$('#reset').onclick=reset
window.addEventListener('pointermove',facing)
window.addEventListener('pointerdown',facing)
document.documentElement.onpointerleave=()=>{tx=ty=0;dirty=true}
function gap(){let [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)}
port.onpointerdown=e=>{
 if(e.button!==0)return
 auto(false);port.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0})
 if(pointers.size===2)distance=gap()
 tx=ty=0
}
port.onpointermove=e=>{
 const point=pointers.get(e.pointerId)
 if(!point)return
 const dx=e.clientX-point.x,dy=e.clientY-point.y
 point.x=e.clientX;point.y=e.clientY;point.travel+=hypot(dx,dy)
 if(pointers.size===2){
 const next=gap()
 if(distance>1&&next>1)zoomTo(view-Math.log(next/distance)/1.3)
 distance=next
 }else{
 targetAz+=dx*5.26/bounds.width
 targetEl=clamp(targetEl+dy*2.28/bounds.height,-.43,.46)
 }
 dirty=true
}
port.onlostpointercapture=port.onpointerup=port.onpointercancel=e=>{
 const touchPoint=pointers.get(e.pointerId)
 pointers.delete(e.pointerId)
 if(touchPoint?.travel<7&&e.type==='pointerup')facing(e)
 dirty=true
}
port.ondblclick=reset
port.addEventListener('wheel',e=>{
 if(e.ctrlKey)return
 e.preventDefault();zoomTo(view+clamp(e.deltaY*(e.deltaMode===1?.044:.00142),-.29,.29))
},{passive:false})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){locked=hover=false;updateButton();return}
 if(e.target!==port)return
 if(e.key==='ArrowRight')targetAz+=.29
 else if(e.key==='ArrowLeft')targetAz-=.29
 else if(e.key==='ArrowUp')targetEl=clamp(targetEl+.11,-.43,.46)
 else if(e.key==='ArrowDown')targetEl=clamp(targetEl-.11,-.43,.46)
 else if(e.key==='+'||e.key==='=')zoomTo(view-.18)
 else if(e.key==='-')zoomTo(view+.18)
 else if(e.key==='Home')reset()
 else return
 e.preventDefault();auto(false)
})
function present(t,blink){
 const near=max(60,min(109,53.5/aspect)),height=zoom>0?mix(near,max(201,104/aspect),zoom):mix(near,35,-zoom/.58)
 const top=zoom>0?mix(17.38,21,zoom):mix(17.38,15.4,-zoom/.58)
 const center=top-height/2,w=height*aspect
 cam.left=-w/2;cam.right=w/2;cam.top=height/2;cam.bottom=-height/2
 cam.position.set(0,center+sin(el)*250,cos(el)*250);cam.lookAt(0,center,0)
 cam.updateProjectionMatrix()
 model.root.rotation.y=az-sin(az)*smooth(.58,1,cover)*(1-smooth(.26,.83,abs(sin(az))))*max(0,cos(az))
 model.pose(yaw,pitch,ease(cover),blink,reduce||cpu?0:sin(t*1.58),reduce||cpu?0:sin(t*1.02))
 if(gpu){shadow.intensity=.39*(1-smooth(.42,.93,zoom));gpu.render(scene,cam)}
 else cpu.draw()
}
function tick(t){
 if(!alive)return
 requestAnimationFrame(tick)
 if(document.hidden)return
 const delta=t-prev
 if(delta<((!dirty&&rest>5&&!rotating)?(cpu||reduce?1000:44):14))return
 const dt=clamp(delta*.001,.001,.11);prev=t
 now+=dt
 const blink=reduce||cpu?0:smooth(-.105,-.014,now-blinkAt)*smooth(.143,.001,now-blinkAt)
 if(now>blinkAt+.18)blinkAt=now+2.87+rand()*3.34
 if(rotating)targetAz+=dt*.73
 const rate=reduce?1:1-Math.exp(-dt*(pointers.size?25:12.5))
 az=mix(az,targetAz,rate);el=mix(el,targetEl,rate);zoom=mix(zoom,view,rate)
 stage.classList.toggle('wide',zoom>.72)
 const target=+(hover||locked)
 cover+=clamp(target-cover,-dt*2.06,dt*2.06)
 const response=1-smooth(0,.78,cover)
 const ax=(!rotating&&!pointers.size?tx*.49-.42*sin(az)*Math.max(0,cos(az)):0)*response
 const ay=(!rotating&&!pointers.size?ty*.266:0)*response
 yaw=mix(yaw,clamp(ax,-.58,.58),rate)
 pitch=mix(pitch,ay,rate)
 const moving=abs(az-targetAz)+abs(el-targetEl)+abs(zoom-view)+abs(yaw-clamp(ax,-.58,.58))+abs(pitch-ay)+abs(target-cover)
 rest=moving<.0015?rest+1:0
 if(!dirty&&rest>6&&(cpu||reduce)&&!rotating)return
 dirty=false
 try{present(now,blink)}catch(err){
 if(gpu){boot(true)}else{poster.hidden=false;canvas.remove();alive=false;console.warn(err)}
 }
}
updateButton()
try{boot()}catch{boot(true)}
window.addEventListener('resize',resize)
window.addEventListener('blur',()=>{hover=false;tx=ty=0;dirty=true})
if(window.ResizeObserver)new ResizeObserver(resize).observe(port)
requestAnimationFrame(tick)

