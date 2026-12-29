import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('scene'),button=$('hide');
const motion=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:700px) and (orientation:portrait)');
const scene=new T.Scene(), camera=new T.OrthographicCamera(-6,6,3,-3,.1,80);
camera.position.z=20;
const v=(...p)=>new T.Vector3(...p), white=0xfff9ed,ink=0x202039,blue=0x4058cc,teal=0x2ab995,gold=0xffac2c,skin=0xffbb8e,hair=0x52292a,lilac=0x7850ac;
const colors=new Map(),sphere=new T.SphereGeometry(1,32,20);
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...a){return add(p,new T.Group(),...a)}
function mesh(p,geo,c,...a){
 if(!colors.has(c)) colors.set(c,new T.MeshStandardMaterial({color:c,roughness:.61}));
 let o=add(p,new T.Mesh(geo,colors.get(c)),...a);o.castShadow=o.receiveShadow=true;return o
}
function ball(p,c,x,y,z,a,b=a,d=a){const o=mesh(p,sphere,c,x,y,z);o.scale.set(a,b,d);return o}
function round(p,c,x,y,z,w,h,d,r){return mesh(p,new RoundedBoxGeometry(w,h,d,4,r),c,x,y,z)}
function line(p,c,r,...pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a))),16,r,10,false),c)}
function loop(p,c,x,y,z,r,t){return mesh(p,new T.TorusGeometry(r,t,12,40),c,x,y,z)}
function star(p,x,y,z,r,angle=0){
 let s=new T.Shape();
 for(let i=0;i<10;i++){
   const a=angle+i*Math.PI/5,R=i%2?r*.53:r;
   s[i?'lineTo':'moveTo'](Math.sin(a)*R,Math.cos(a)*R);
 }s.closePath();return mesh(p,new T.ExtrudeGeometry(s,{depth:.035,bevelSize:.014,bevelThickness:.015,bevelSegments:3}),0xffc634,x,y,z)
}
const light=add(scene,new T.DirectionalLight(0xffeee2,2.18),-4,8,6);
light.castShadow=true;light.shadow.mapSize.set(1024,1024);
Object.assign(light.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:27});light.shadow.normalBias=.019;light.shadow.bias=-.0003;light.shadow.radius=3;
scene.add(new T.HemisphereLight(0xfff8ff,0xffdfc9,1.6));
add(scene,new T.DirectionalLight(0xe2efff,1.62),4,5,-4);
const shadow=document.createElement('canvas');shadow.width=shadow.height=128;
const ctx=shadow.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
g.addColorStop(0,'rgba(58,35,55,.36)');g.addColorStop(.42,'rgba(60,36,48,.18)');g.addColorStop(1,'rgba(70,38,49,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
const blob=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false});
const both=[-1,1];
function build(k){
 const root=group(scene),body=group(root),robot=k===0,dragon=k===1,boy=k===2,girl=k===3;
 const coat=[blue,teal,0xff702d,0x6655cf][k],hands=[white,teal,skin,0xffccac][k],shirt=girl?white:coat;
 const head=group(body,0,[2.5,2.32,2.55,2.42][k],0);
 const ground=add(root,new T.Mesh(new T.PlaneGeometry(3.18,.64),blob),.04,.062,-.6);
 for(const s of both){
  add(root,new T.Mesh(new T.PlaneGeometry(1.28,.32),blob),s*.36,.05,-.4);
  const leg=group(body,s*(dragon?.41:.324),.44,0);
  leg.rotation.z=s*.07;
  if(!dragon){
    round(leg,robot?white:girl?0xffc39c:0x30446b,0,.12,0,.48,.83,.54,.21);
    if(girl)round(leg,white,0,-.06,0,.49,.42,.56,.15);
    const shoe=group(leg,0,-.22,.12);shoe.rotation.y=s*.16;
    round(shoe,robot?0x243675:white,0,-.084,0,.62,.19,.91,.09);
    round(shoe,robot?white:girl?0x3d2d64:0xfbede2,0,.038,0,.61,.33,.88,.16);
    if(!girl)round(shoe,robot?blue:coat,0,.132,.143,.5,.088,.18,.04);
  }else{
    ball(leg,teal,0,.05,-.06,.38,.53,.46);
    ball(leg,teal,0,-.18,.13,.41,.255,.56);
    for(let j=-1;j<=1;j++)ball(leg,0xffe6b0,j*.181,-.25,.58-Math.abs(j)*.041,.09,.101,.143);
  }
 }
 if(robot){
  round(body,blue,0,1.19,0,1.37,1.15,.98,.36);
  round(body,white,0,1.28,.32,1.14,.86,.47,.22);
  round(body,ink,0,1.32,.56,.7,.35,.08,.04);
  for(let i=0;i<3;i++)round(body,[0xff6929,0xffcb36,0x32d6cc][i],(i-1)*.177,1.32,.61,.115,.18,.054,.02);
  round(head,white,0,.03,0,2.28,1.65,1.49,.56);
  round(head,0x7283aa,0,.006,.436,2.08,1.36,.74,.36);
  round(head,0x172441,0,.006,.514,2.01,1.27,.72,.356);
  for(const s of both){
   ball(head,blue,1.08*s,.02,0,.22,.42,.37);
   ball(head,gold,1.244*s,.02,0,.085,.26,.25)
  }
  line(head,ink,.046,[0,.7,0],[.03,1,0],[.17,1.25,0]);
  ball(head,0xff673d,.17,1.25,0,.18);
  ball(head,white,.1,1.318,.145,.036);
 }else if(dragon){
  ball(body,teal,0,1.06,0,.915,.91,.762);
  ball(body,0xffda87,0,1,.35,.63,.71,.493);
  for(let i=0;i<3;i++){const y=.75+i*.203;line(body,0xefac54,.021,[-.34,y,.706],[0,y-.036,.839-(y-1)**2*.42],[.34,y,.706])}
  round(head,teal,0,.025,0,2.3,1.82,1.69,.809);
  for(const s of both){
   ball(head,0x128b76,s*1.012,.26,-.18,.28,.45,.14).rotation.z=-s*.58;
   ball(head,0xffba39,s*.675,.846,-.16,.199,.387,.19).rotation.z=-s*.34;
   for(let i=0;i<3;i++)ball(head,0x0e9071,s*(.47+.127*i),.452-.081*(i%2),.79-.034*i,.046,.054,.027)
  }
  for(let j=0;j<3;j++)ball(head,0xff9b23,0,.93-j*.035,-.1-j*.295,.132,.19,.186);
  ball(head,0x72dfb2,0,-.371,.705,.689,.39,.316);
  for(const s of both){
    ball(head,0x147765,.175*s,-.237,.992,.043,.06,.026);
    ball(head,white,.274*s,-.557,.967,.068,.12,.047)
  }
  line(body,teal,.21,[-.48,.73,-.42],[-.97,.56,-.6],[-1.17,.89,-.6]);
  ball(body,gold,-1.17,.92,-.6,.19,.24,.19);
 }else{
  round(body,coat,0,1.192,0,1.37,1.139,.97,.35);
  if(boy){
    round(body,0xe4531b,0,1.01,.41,.86,.43,.19,.09);
    round(body,coat,0,1.014,.456,.82,.379,.16,.08);
    ball(body,0xf45a19,0,1.645,0,.84,.28,.685);
    for(const s of both)line(body,white,.029,[s*.21,1.64,.595],[s*.18,1.495,.565],[s*.21,1.328,.51])
  }else{
    round(body,white,0,1.5,0,1.36,.61,.963,.27);
    round(body,coat,0,1.113,.04,1.458,.86,1.09,.29);
    for(const s of both){
      round(body,coat,s*.374,1.5,.451,.19,.551,.13,.06);
      ball(body,gold,s*.374,1.429,.569,.067,.068,.04)
    }
    star(body,0,1.128,.59,.167);
  }
  const hc=boy?hair:0x50346f;
  ball(head,hc,0,.14,-.237,1.157,1.124,.951);
  round(head,hands,0,-.024,.018,2.018,1.846,1.71,.84);
  for(const s of both){
   ball(head,hands,1.001*s,-.139,.055,.193,.218,.168);
   ball(head,0xe9836a,1.052*s,-.125,.181,.089,.097,.046);
   if(girl){
     ball(head,hc,s*1.007,-.041,-.1,.205,.63,.381);
     ball(head,gold,s*1.029,-.33,.243,.07);
     ball(head,0xa886f9,s*.86,.794,-.238,.343,.296,.346);
     ball(head,0x674586,s*.985,1.013,-.284,.456,.473,.469);
     ball(head,0x8051a4,s*1.006,1.078,-.054,.354,.298,.269);
   }
   else ball(head,hc,s*.931,.39,.012,.206,.544,.433).rotation.z=s*.19;
  }
  if(boy){
    for(let j=-2;j<=2;j++){
     const x=j*.397;
     ball(head,hc,x,.785-.245*x*x,.505-.387*x*x,.447,.475,.431).rotation.z=-.315;
     ball(head,j%2?0x61332e:hair,x-.061,.69-.18*x*x,.65-.31*x*x,.259,.443,.273).rotation.z=-.53;
    }
    ball(head,hair,.203,1.157,.014,.389,.118,.183).rotation.z=.53;
    ball(head,hair,-.16,1.176,.041,.3,.106,.161).rotation.z=-.57;
  }else{
    for(let j=-2;j<=2;j++){
      const x=j*.369;
      round(head,j%2?0x563570:0x5c397a,x,.688-.224*x*x,.701-.343*x*x,.456,.707,.463,.22).rotation.z=x*.126;
    }
    star(head,.697,.563,.835,.213,-.26);
    star(head,.89,.325,.691,.09,.1)
  }
  ball(head,0xef956e,0,-.176,.868,.074,.057,.069);
 }
 const eyes=[],arms=[];
 const ez=robot?.889:dragon?.837:.87,ey=dragon?.048:-.043;
 for(const s of both){
   const eye=group(head,s*.43,ey,ez);
   eye.rotation.y=s*.098;
   ball(eye,robot?0x96f7ff:white,0,0,0,.209,.255,.075);
   const pupil=group(eye,0,0,.072);
   ball(pupil,robot?0x18416c:ink,0,0,0,.124,.169,.065);
   ball(pupil,white,-.043,.073,.054,.04,.047,.025);
   eyes.push({eye,pupil});
   if(!robot)line(head,dragon?0x12665c:boy?hair:0x452654,.035,[.273*s,ey+.314,ez+.013],[.422*s,ey+.354,ez-.006],[.548*s,ey+.324,ez-.052]);
   ball(head,robot?0xff9748:dragon?0xff9a67:0xf7847b,.706*s,ey-.224,ez-(robot?.026:dragon?.061:.123),.112,.064,.043);
   const palm=group(body);
   ball(palm,hands,0,-.015,0,.309,.294,.191);
   for(let j=-1;j<=1;j++){
     ball(palm,hands,j*.158,.183-Math.abs(j)*.047,.002,.128,.208,.149).rotation.z=-j*.106;
   }
   ball(palm,hands,-s*.239,-.07,.023,.138,.185,.15).rotation.z=-s*.56;
   const upper=ball(body,shirt,0,0,0,.215,.35,.215),fore=ball(body,shirt,0,0,0,.214,.39,.214);
   const cuff=ball(body,robot?0x73c7ff:dragon?0x209e85:boy?0xed551c:0xe7d9ff,0,0,0,.236,.112,.236);
   arms.push({s,palm,upper,fore,cuff,anchor:v(s*.597,1.492,.029),end:v(s*.856,.882,.47),target:v(s*.433,ey-.031,ez+.287)})
 }
 const mz=dragon?1.021:robot?.89:.852,my=dragon?-.435:robot?-.274:-.326;
 line(head,robot?0x8cefff:ink,.028,[-.136,my,mz-.022],[0,my-.061,mz],[.136,my,mz-.022]);
 const size=[1.016,.983,1,.958][k];body.scale.setScalar(size);
 return {root,body,head,arms,eyes,k,ground,size,base:head.position.y}
}
const friends=[0,1,2,3].map(build);

const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp,Y=v(0,1,0);
let cursor=null,hover=false,latched=false,focused=false,cover=0,tone=0,old=0,renderer;
const hint=()=> $('hint').textContent=latched?'再按一下，就可以睁眼了。':matchMedia('(pointer:coarse)').matches?'在小伙伴身上滑动手指，轻点按钮让它们捂眼。':'移动鼠标试试，再把它停在按钮上。';
hint();
function moved(e){cursor={x:e.clientX,y:e.clientY}}
window.addEventListener('pointermove',moved,{passive:true});
window.addEventListener('pointerdown',moved,{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{cursor=null;hover=false});
window.addEventListener('blur',()=>{cursor=null;hover=focused=false});
button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hover=true});
button.addEventListener('pointerleave',()=>hover=false);
button.addEventListener('focus',()=>{focused=button.matches(':focus-visible')});
button.addEventListener('blur',()=>focused=false);
function toggle(on){
  latched=on;button.setAttribute('aria-pressed',String(on));
  button.querySelector('span').textContent=on?'可以看啦':'不许偷看';
  if(!on) hover=focused=false;
  hint()
}
button.onclick=()=>toggle(!latched);
window.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
$('theme').onclick=()=>{
 tone=(tone+1)%3;document.body.dataset.tone=tone;
 document.querySelector('meta[name=theme-color]').content=['#fff9ed','#e2f3ff','#191b37'][tone];
};
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight,stack=phone.matches;
 const unit=Math.min(w/(stack?6.09:11.95),h/(stack?8.95:4.86));
 camera.left=-w/unit/2;camera.right=-camera.left;camera.top=h/unit/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
 for(const f of friends){
   f.root.position.set(stack?(f.k%2-.5)*2.82:(f.k-1.5)*2.822,stack?(f.k<2?.22:-4.05):-1.95,0)
 }
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,1950/w));renderer.setSize(w,h,false);
}
function segment(o,a,b){o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b)/2+.159;o.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize())}
function frame(now){
 const dt=Math.min(.05,(now-old)/1000||.016),t=now/1000,still=motion.matches;
 if(now-old<30&&!cursor&&!latched&&!hover&&cover<.001)return;
 old=now;
 const ease=still?1:1-Math.exp(-dt*12);
 cover=mix(cover,Number(hover||latched||focused),still?1:1-Math.exp(-dt*11));
 const u=cover*cover*(3-2*cover),bounds=canvas.getBoundingClientRect(),unit=bounds.width/(camera.right*2);
 for(const f of friends){
   const {root,head,eyes,arms,k,body,size}=f;
   const dx=cursor?(cursor.x-bounds.left-bounds.width*.5)/unit-root.position.x:0;
   const dy=cursor?(bounds.top+bounds.height*.5-cursor.y)/unit-root.position.y-f.base*size:0;
   const yaw=Math.tanh(dx*.51)*(1-u),pitch=Math.tanh(dy*.64)*(1-u);
   head.rotation.order='YXZ';
   head.rotation.y=mix(head.rotation.y,yaw*.52,ease);
   head.rotation.x=mix(head.rotation.x,-pitch*.326+.072*u,ease);
   head.rotation.z=still?0:.032*Math.sin(t*1.21+k*4)*(1-u);
   head.position.y=f.base+(still?0:.035*Math.sin(t*2.22+k));
   const blink=still?1:clamp(Math.abs(((t+k*1.18)%(4.45+k*.11))-.25)*14,.055,1);
   for(const {eye,pupil} of eyes){
     eye.scale.y=blink*(1-.94*u);
     pupil.position.x=mix(pupil.position.x,yaw*.07,ease);
     pupil.position.y=mix(pupil.position.y,pitch*.069,ease);
     pupil.position.z=.069-.011*(yaw*yaw+pitch*pitch);
   }
   for(const {s,palm,upper,fore,cuff,anchor,end,target} of arms){
     const reach=target.clone().applyQuaternion(head.quaternion).add(head.position);
     palm.position.lerpVectors(end,reach,u);
     const arc=Math.sin(u*Math.PI);
     palm.position.z+=arc*.67;
     palm.position.x+=s*arc*.254;
     palm.rotation.set(-.13*(1-u),-s*.155,s*mix(2.93,.08,u));
     const elbow=v(s*(.912+.129*arc),mix(1.188,1.696,u),mix(.11,.901,u)+arc*.32);
     const wrist=palm.position.clone().add(v(0,-.22,0).applyQuaternion(palm.quaternion));
     segment(upper,anchor,elbow);segment(fore,elbow,wrist);
     cuff.position.lerpVectors(elbow,wrist,.85);cuff.quaternion.copy(fore.quaternion)
   }
 }
 renderer.render(scene,camera);
}
function backup(){
 const board=document.createElement('canvas');
 canvas.replaceWith(board);
 const brush=board.getContext('2d'), atlas=new Image();
 atlas.onerror=()=>$('loading').textContent='暂时无法加载角色，请刷新页面。';
 atlas.onload=()=>{
   $('loading').hidden=true;
   let last='';
   function draw(){
     const bounds=board.getBoundingClientRect(),w=bounds.width,h=bounds.height,stack=phone.matches;
     const unit=Math.min(w/(stack?6.09:11.95),h/(stack?8.95:4.86));
     const positions=friends.map(({k,base})=>{
       const x=w/2+(stack?(k%2-.5)*2.82:(k-1.5)*2.822)*unit;
       const y=h/2-(stack?(k<2?.22:-4.05):-1.95)*unit;
       const dir=d=>Math.abs(d)<unit*.72?0:Math.sign(d);
       const r=hover||latched||focused?9:cursor?4+dir(cursor.x-bounds.left-x)+3*dir(cursor.y-bounds.top-y+base*unit):4;
       return [x,y,r];
     });
     const hash=w+','+h+','+positions.map(p=>p[2]).join();
     if(last!==hash){
       board.width=w*2;board.height=h*2;brush.scale(2,2);
       positions.forEach(([x,y,r],i)=>brush.drawImage(atlas,i*240,r*360,240,360,x-unit*1.5,y-unit*4.2,unit*3,unit*4.5));
       last=hash;
     }
     requestAnimationFrame(draw)
   }
   draw()
 };
 atlas.src=window.atlasURL||'poses.webp'
}
try{
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))throw Error('WebGL 2 unavailable');
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 resize();new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);
 frame(80);$('loading').hidden=true;renderer.setAnimationLoop(frame)
}catch(e){backup()}
