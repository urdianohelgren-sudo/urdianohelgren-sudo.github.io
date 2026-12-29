const card=document.querySelector('.portrait'),face=document.querySelector('#face'),dialog=document.querySelector('dialog'),hide=document.querySelector('#hide'),hint=document.querySelector('#hint')
let locked=false,hover=false,x=0,y=0,draw
function update(){
 const covered=hover||locked
 card.classList.toggle('cover',covered)
 hide.setAttribute('aria-pressed',locked)
 hide.querySelector('span').textContent=locked?'可以看了':'不许偷看'
 document.querySelector('#slash').style.display=locked?'none':''
 hint.textContent=locked?'再点一次，松开双手。':matchMedia('(pointer:coarse)').matches?'滑动手指引导视线，轻触肖像放大。':'移动鼠标引导视线，悬停按钮捂眼。'
 render()
}
function render(){
 const covered=hover||locked,a=covered?0:x,b=covered?0:y
 face.style.setProperty('--x',a*2.4+'%')
 face.style.setProperty('--y',b*2+'%')
 draw?.(a,b)
}
function point(e){
 const r=card.getBoundingClientRect()
 x=Math.tanh((e.clientX-r.left-r.width*.51)/(.64*r.width))
 y=Math.tanh((e.clientY-r.top-r.height*.42)/(.64*r.height))
 render()
}
window.onpointermove=window.onpointerdown=point
window.addEventListener('touchmove',e=>point(e.touches[0]),{passive:true})
document.documentElement.onpointerleave=()=>{x=y=0;render()}
hide.onpointerenter=e=>{hover=e.pointerType==='mouse';update()}
hide.onpointerleave=()=>{hover=false;update()}
hide.onclick=()=>{locked=!locked;hover=false;update()}
document.onkeydown=e=>{if(e.key==='Escape'){hover=locked=false;update()}}
document.querySelector('#theme').onclick=()=>document.body.classList.toggle('light')
card.onclick=()=>{dialog.querySelector('img').src=face.src;dialog.showModal()}
dialog.onclick=()=>dialog.close()
update()

import * as T from 'three'
async function enableDepth(){
 await face.decode()
 const canvas=document.createElement('canvas')
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))return
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const ratio=2/3,scene=new T.Scene(),cam=new T.OrthographicCamera(-ratio/2,ratio/2,.5,.5-ratio/.76,.1,12)
 cam.position.z=4
 const surface=new T.Texture(document.querySelector('#face'))
 surface.colorSpace=T.SRGBColorSpace;surface.needsUpdate=true
 const [cx,ey,rx,ry,eyes]=[.51,.372,.32,.288,.365]
 const gaussian=(x,y)=>Math.exp(-x*x-y*y)
 const geo=new T.PlaneGeometry(ratio,1,152,190)
 const pos=geo.attributes.position,uv=geo.attributes.uv
 const weights=[],bones=[]
 const root=new T.Bone(),head=new T.Bone(),look=new T.Bone()
 root.add(head);head.add(look)
 head.position.set((cx-.5)*ratio,.5-ey,0)
 for(let n=0;n<pos.count;n++){
 const a=(uv.getX(n)-cx)/rx,b=(1-uv.getY(n)-ey)/ry
 const d=a*a+b*b
 const skull=Math.sqrt(Math.max(0,1-d*.86))
 const orbit=gaussian((Math.abs(a)-eyes)/.23,b/.16)
 const nose=gaussian(a/(.16),(b-.22)/.32)
 const jaw=gaussian(a/.67,(b-.52)/.38)
 const depth=ratio*rx*(.78*skull+.19*nose+.12*jaw-.07*orbit)
 pos.setZ(n,depth)
 const influence=T.MathUtils.smoothstep(1.26-d,0,.83)
 const pupil=gaussian((Math.abs(a)-eyes)/.142,b/.115)*influence
 weights.push(1-influence,influence-pupil,pupil,0);bones.push(0,1,2,0)
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 const bust=new T.SkinnedMesh(geo,new T.MeshBasicMaterial({map:surface,side:T.DoubleSide}))
 bust.add(root);bust.bind(new T.Skeleton([root,head,look]));scene.add(bust)

 let a=0,b=0,tx=0,ty=0,frame=0
 function animate(){
 frame=0
 a+=(tx-a)*.2;b+=(ty-b)*.2
 head.rotation.set(b*.19,a*.24,-a*.021)
 look.position.set(a*.012,-b*.008,0)
 renderer.render(scene,cam)
 if(Math.abs(tx-a)+Math.abs(ty-b)>.001)frame=requestAnimationFrame(animate)
 }
 function resize(){
 const w=Math.min(1024,Math.ceil(card.clientWidth*Math.max(1.4,devicePixelRatio)))
 renderer.setSize(w,Math.round(w/.76),false)
 if(!frame)animate()
 }
 resize()
 card.insertBefore(canvas,document.querySelector('#arms'))
 canvas.onwebglcontextlost=()=>{canvas.remove();draw=null}
 draw=(u,v)=>{tx=u;ty=v;if(!frame)frame=requestAnimationFrame(animate)}
 new ResizeObserver(resize).observe(card)
 render()
}
enableDepth().catch(()=>{draw=null})