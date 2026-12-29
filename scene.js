import * as T from 'three'
const cards=[...document.querySelectorAll('.portrait')],hide=document.querySelector('#hide'),hint=document.querySelector('#hint'),dialog=document.querySelector('dialog')
const source=name=>window.assets?.[name]||name+'.webp?v=portraits'
let x,y,locked=false,hover=false,cover=0,dirty=true
const touch=matchMedia('(pointer:coarse)').matches
function update(){
 hide.setAttribute('aria-pressed',locked)
 hide.querySelector('span').textContent=locked?'可以看了':'不许偷看'
 document.querySelector('#slash').style.display=locked?'none':''
 hint.textContent=locked?'再点一次，松开双手。':touch?'滑动手指移动视线，轻触人物查看原图。':'移动鼠标引导视线，悬停按钮捂眼，点击人物查看原图。'
 dirty=true
}
update()
hide.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;update()}}
hide.onpointerleave=()=>{hover=false;update()}
hide.onclick=()=>{locked=!locked;hover=false;update()}
document.onkeydown=e=>{if(e.key==='Escape'){hover=locked=false;update()}}
document.querySelector('#theme').onclick=()=>document.body.classList.toggle('light')
function point(e){x=e.clientX;y=e.clientY;dirty=true}
window.onpointermove=window.onpointerdown=point
window.addEventListener('touchmove',e=>point(e.touches[0]),{passive:true})
document.documentElement.onpointerleave=()=>{x=y=undefined;dirty=true}
cards.forEach((card,i)=>card.onclick=()=>{
 let img=dialog.querySelector('img');img.alt=card.ariaLabel;img.src=source('frame'+i);dialog.showModal()
})
dialog.onclick=()=>dialog.close()
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
async function load(name){
 const img=new Image();img.src=source(name);await img.decode();return img
}
Promise.all([load('poses'),load('hands'),load('levi')]).then(([faces,hands,levi])=>{
 let renderer
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{}
 const views=cards.map((card,i)=>{
 const canvas=card.firstElementChild,ctx=canvas.getContext('2d')
 const model=renderer&&portrait(i,i===3?levi:faces,hands)
 return {card,canvas,ctx,model,yaw:0,pitch:0}
 })
 function resize(){
 const r=cards[0].getBoundingClientRect(),d=Math.min(2,devicePixelRatio*1.25),w=Math.round(d*r.width),h=Math.round(d*r.height)
 renderer?.setSize(w,h,false)
 for(const {canvas} of views){canvas.width=w;canvas.height=h}
 dirty=true
 }
 new ResizeObserver(resize).observe(cards[0]);resize()
 let last=0
 function tick(t){
 requestAnimationFrame(tick)
 if(!dirty)return
 const dt=clamp((t-last)/1000,.002,.04);last=t
 const target=+(locked||hover),step=dt*2.6
 cover+=clamp(target-cover,-step,step);dirty=target!==cover
 const k=cover*cover*(3-2*cover)
 for(const v of views){
 const {card,canvas,ctx,model}=v,r=card.getBoundingClientRect(),w=canvas.width,h=canvas.height
 let dx=x==null?0:Math.tanh((x-r.x-r.width*.5)/(r.width*1.03))*(1-k)
 let dy=y==null?0:Math.tanh((y-r.y-r.height*.43)/r.height)*(1-k)
 v.yaw+=(dx-v.yaw)*(1-Math.exp(-dt*13));v.pitch+=(dy-v.pitch)*(1-Math.exp(-dt*13))
 if(Math.abs(dx-v.yaw)+Math.abs(dy-v.pitch)>.001)dirty=true
 if(model){model(renderer,w/h,v.yaw,v.pitch,k);ctx.drawImage(renderer.domElement,0,0)}
 else fallback(ctx,v===views[3]?levi:faces,hands,views.indexOf(v),w,h,v.yaw,v.pitch,k)
 }
 document.body.dataset.mode=renderer?'webgl':'canvas'
 }
 requestAnimationFrame(tick)
})



const metrics=[[.507,.383,.34,.32,.45],[.5,.323,.34,.245,.39],[.524,.415,.358,.29,.34],[.51,.372,.32,.288,.365]]
const handSize=[1.1,1.11,.98,.98]
function crop(img,i,left=0,right=1){
 const t=new T.Texture(img)
 t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true
 t.offset.set((i%2+left+.003)/2,(1-(i>>1)+.007)/2)
 t.repeat.set((right-left-.006)/2,.486)
 return t
}
const gaussian=(x,y)=>Math.exp(-x*x-y*y)
function portrait(i,faces,hands){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-.5,.5,.5,-.5,.1,12)
 cam.position.z=4
 const cols=i===3?1:3,ratio=faces.width/faces.height/cols
 const surface=new T.Texture(faces)
 surface.colorSpace=T.SRGBColorSpace;surface.needsUpdate=true
 surface.offset.x=(i%cols+.004)/cols;surface.repeat.x=.992/cols
 const [cx,ey,rx,ry,eyes]=metrics[i]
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
 const nose=gaussian(a/(i===1?.48:.16),(b-.22)/.32)
 const jaw=gaussian(a/.67,(b-.52)/.38)
 const depth=ratio*rx*(.78*skull+.19*nose+.12*jaw-.07*orbit)
 pos.setZ(n,depth)
 const influence=T.MathUtils.smoothstep(1.26-d,0,.83)
 const pupil=gaussian((Math.abs(a)-eyes)/.142,b/.115)*influence
 weights.push(1-influence,influence-pupil,pupil,0);bones.push(0,1,2,0)
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 const face=new T.SkinnedMesh(geo,new T.MeshBasicMaterial({map:surface,side:T.DoubleSide}))
 face.add(root);face.bind(new T.Skeleton([root,head,look]));scene.add(face)
 const arms=[-1,1].map(sign=>{
 const group=new T.Group()
 const g=new T.PlaneGeometry(.5,1,48,96),p=g.attributes.position
 for(let n=0;n<p.count;n++){
 const u=p.getX(n),v=p.getY(n)
 const palm=gaussian((u+sign*(v*.47+.02))/.16,(v-.19)/.28)
 const forearm=gaussian((u-sign*.12)/.12,(v+.29)/.42)
 p.setZ(n,.065*palm+.052*forearm-.055*v*v)
 }
 const tex=crop(hands,i,sign<0?0:.5,sign<0?.5:1)
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide})
 const mesh=new T.Mesh(g,mat)
 mesh.position.set(sign*.25,-.5,0)
 const shadow=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,transparent:true,color:0x070509,opacity:.34,depthWrite:false}))
 shadow.position.set(sign*.25,-.52,-.09);shadow.renderOrder=1;mesh.renderOrder=2
 group.add(mesh,shadow);scene.add(group)
 return group
 })
 return (renderer,aspect,x,y,k)=>{
 const height=Math.min(.985,ratio/aspect*.98),width=height*aspect
 cam.left=-width/2;cam.right=width/2;cam.top=.5;cam.bottom=.5-height;cam.updateProjectionMatrix()
 head.rotation.set(y*.205,x*.26,-x*.024)
 look.position.set(x*.012,-y*.008,0)
 face.material.color.setScalar(1-.31*k)
 arms.forEach((g,j)=>{
 const sign=j?1:-1,size=ratio*handSize[i]
 g.scale.set(size,size*1.28,size)
 g.position.set(head.position.x+sign*(.22*(1-k)-.006),head.position.y+size*.29-(1-k)*.93,.56+.14*Math.sin(k*Math.PI))
 g.rotation.set(-.55*(1-k),sign*.17*(1-k),sign*.33*(1-k))
 g.visible=k>0
 })
 renderer.render(scene,cam)
 }
}
function fallback(ctx,faces,hands,i,w,h,x,y,k){
 const [cx,ey]=metrics[i]
 const s=Math.max(w/faces.width*(i===3?1:3),h/faces.height)*1.06,W=faces.width*s/(i===3?1:3),H=faces.height*s
 const left=(w-W)/2+x*.022*w,top=(h-H)/2+y*.021*h
 ctx.drawImage(faces,i%3*faces.width/3,0,faces.width/(i===3?1:3),faces.height,left,top,W,H)
 const size=W*handSize[i]
 if(k)ctx.drawImage(hands,i%2*hands.width/2,(i>>1)*hands.height/2,hands.width/2,hands.height/2,left+cx*W-size/2,top+ey*H-size*.29+(1-k)*h,size,size*1.28)
}

