import {T,V,C,PI,tau,cos,sin,sqrt,pow,abs,min,max,exp,atan2,hypot,clamp,mix,smooth,sq,gauss,tint,inter,group,mesh,sph,box,grid,loft,profile,path,line,seam,batch,stats,rng} from './lib.js'
import {palette as P,stud} from './costume.js'
// Belt-mounted maneuvering gear. The long boxes are oriented on the Z axis.
function cylinder(g,center,r,len,c,kind='steel',n=16,axis='z'){
 const geo=new T.CylinderGeometry(r,r,len,n)
 if(axis==='z')geo.rotateX(PI/2)
 if(axis==='x')geo.rotateZ(-PI/2)
 geo.translate(...center)
 return mesh(g,geo,c,kind)
}
export function equipment(hips){
 for(const s of [-1,1]){
 const b=group(hips,'ManeuverGear_'+s,19.42*s,-77.04,-3.51)
 b.rotation.order='YXZ'
 b.rotation.y=-s*.165
 b.rotation.x=-.41
 const steel=0x525457,edge=0x898985,dark=0x29292a
 // segmented blade cassette
 box(b,[0,-2.1,-24.2],[7.3,9.8,49],steel,'steel',.31,null,1)
 box(b,[0,-2.1,.36],[7.01,9.51,.72],0x272627,'steel',.16,null,1)
 for(let j=0;j<4;j++){
 const x=(j-1.5)*1.56
 box(b,[x,-2.21,.69],[.9,7.74,.74],0x999995,'steel',.16,null,1)
 box(b,[x,-2.21,1.04],[.44,6.44,.11],0x404040,'steel',.034,null,1)
 }
 for(let j=0;j<3;j++){
 const z=-8.1-j*16.12
 box(b,[s*3.65,-2.04,z],[.32,7.67,14.54],0x393b3c,'steel',.11,null,1)
 box(b,[s*3.87,-2.04,z],[.18,6.87,13.71],0x626364,'steel',.089,null,1)
 for(let a of [-1,1])for(let h of [-1,1])cylinder(b,[s*4.08,-2.1+h*2.71,z+a*6.01],.216,.21,edge,'steel',7,'x')
 for(let i=0;i<3;i++)box(b,[s*4.03,-2.02,z+4.02-i*1.27],[.072,3.31,.32],dark,'steel',.031,[.32,0,0],1)
 }
 for(let y of [-7,2.81])box(b,[0,y,-24.26],[7.88,.81,49.36],edge,'steel',.146,null,1)
 for(let z of [-.4,-16.16,-32.1,-48.32])box(b,[0,-2.15,z],[8.31,10.71,1.19],0x83817a,'steel',.14,null,1)
 // Main pressure vessel, flanged ends, valve and clamps
 cylinder(b,[0,6.09,-26.61],3.29,35,edge,'steel',32)
 for(const z of [-44.1,-9.14])sph(b,[0,6.09,z],[3.24,3.24,2.71],edge,'steel')
 for(let z of [-41,-29,-12]){
 cylinder(b,[0,6.09,z],3.54,2.42,P.belt,'leather',24)
 for(let a of [-1,1])cylinder(b,[0,6.09,z+a],3.58,.23,0xa39c8e)
 box(b,[s*3.29,4.76,z],[.69,5.21,2.56],0x463f39,'steel',.2,null,1)
 cylinder(b,[s*3.75,6.01,z],.52,.42,P.brass,'brass',8,'x')
 }
 cylinder(b,[0,6.09,-6.07],1.3,2.05,steel)
 cylinder(b,[0,6.09,-4.37],1.04,1.4,P.brass,'brass',8)
 cylinder(b,[s*2.04,4.47,-2.84],2.54,4.32,dark,'steel',27,'x')
 cylinder(b,[s*4.23,4.47,-2.84],2.1,.71,edge,'steel',23,'x')
 cylinder(b,[s*4.62,4.47,-2.84],1.12,.39,P.brass,'brass',9,'x')
 line(b,[[0,6.16,-3.91],[0,6.51,-2.34],[-s*1.71,7.43,-1.31],[-s*3.57,9.51,-2.21],[-s*5.63,12.07,-4.21]],.46,dark,'leather')
 // Articulated bracket from the gas valve to the waist anchor.
 const anchor=group(hips,'Anchor'+s,s*17.32,-68.93,-4.51)
 box(anchor,[0,0,0],[4.46,11.51,4.04],dark,'steel',.49,null,1)
 box(anchor,[.4*s,-1.39,1.16],[4.62,7.52,3.43],P.hide,'leather',.38,null,1)
 for(let j of [-1,1])cylinder(anchor,[2.39*s,-1.43+j*2.36,1.12],.48,.69,edge,'steel',8,'x')
 line(b,[[-5.63*s,12.07,-4.21],[-6.11*s,12.23,-3.19],[-6.79*s,12.21,-1.48],[-7.5*s,12.71,2.18]],.47,dark,'leather')
 // leather suspension, anchored to the waist harness
 const kit=group(hips,'Hip_mount_'+s,s*16.37,-61.22,-2.83)
 kit.rotation.y=s*PI/2
 box(kit,[0,0,0],[6.61,8.93,2.41],0x61402c,'leather',.55,null,1)
 box(kit,[0,1.13,1.17],[7.02,4.45,.76],P.hide,'leather',.31,null,1)
 stud(kit,0,.27,1.71,.52)
 line(kit,[[0,-3,0],[.43,-5.8,1.66],[1.72,-9.82,2.69],[1.43,-13.64,3.71]],1.45,P.belt,'leather',{flat:.24,axis:[0,0,1]})
 }
}
