import {contact} from './contact.js'
export function shade(root){
 const bytes=atob(contact)
 let i=0
 root.traverse(m=>{
 if(!m.isMesh)return
 const c=m.geometry.attributes.color
 const strength=({hair:.71,skin:.64,eye:.21,matte:.73,ink:.38})[m.material.name]??.76
 for(let j=0;j<c.count;j++,i++){
 const value=((bytes.charCodeAt(i>>1)>>(i%2*4))&15)/15
 const k=1-strength*value
 c.setXYZ(j,c.getX(j)*k,c.getY(j)*k,c.getZ(j)*k)
 }
 })
 if(bytes.length!==Math.ceil(i/2))console.warn('Rebuild contact light for this revision')
}
