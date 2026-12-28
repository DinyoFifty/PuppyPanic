// Resolve the Storage object inside the guard. Safari can deny its getter,
// or allow reads while rejecting writes. Failed writes shadow stale values
// for this document only, and never count as successful persistence.
type StoreName='localStorage'|'sessionStorage'
const volatile=new WeakMap<object,Map<string,string|null>>()
function memory(){
 const page=globalThis.document??globalThis
 let values=volatile.get(page)
 if(!values){values=new Map();volatile.set(page,values)}
 return values
}
export function clearMemory(){memory().clear()}
export function stored(name:StoreName,key:string){
 try{return globalThis[name].getItem(key)}catch{return null}
}
export function readValue(name:StoreName,key:string){
 const cached=memory().get(name+key)
 return cached===undefined?stored(name,key):cached
}
export function writeValue(name:StoreName,key:string,value:string|null){
 try{
  const store=globalThis[name]
  if(value===null)store.removeItem(key)
  else if(store.getItem(key)!==value)store.setItem(key,value)
  if(store.getItem(key)!==value)throw Error('Storage unavailable')
  memory().delete(name+key)
  return true
 }catch{
  memory().set(name+key,value)
  return false
 }
}

// Unversioned objects and arrays are the original on-device schema.
export const encodeLocal=(data:unknown)=>JSON.stringify({schemaVersion:1,data})
export function supportedSchema(value:unknown){
 if(!value||typeof value!=='object')return false
 return !('schemaVersion' in value)||value.schemaVersion===0||value.schemaVersion===1
}
export function decodeLocal(raw:string){
 if(!raw)return
 const value=JSON.parse(raw)
 if(!supportedSchema(value))return
 if('schemaVersion' in value){
  if(value.schemaVersion===1)return value.data
  return value.data??value
 }
 return value
}
