import {connectApp} from '@fungi.computer/agar-browser'
const connected=connectApp({host:'parent'})
connected.then(session=>addEventListener('pagehide',()=>session.dispose(),{once:true})).catch(()=>console.error('Could not connect to Oyster'))
window.saveToHost=async(name,blob)=>{
 const session=await connected
 const result=await session.ui.requestBrowserAction({kind:'saveFile',name,mime:blob.type.split(';')[0]||'application/octet-stream',bytes:new Uint8Array(await blob.arrayBuffer())})
 if(result.kind!=='saved')throw new Error('Export '+result.kind)
}
const blobs=new Map()
const make=URL.createObjectURL.bind(URL),drop=URL.revokeObjectURL.bind(URL)
URL.createObjectURL=b=>{const key=make(b);if(b instanceof Blob)blobs.set(key,b);return key}
URL.revokeObjectURL=k=>{blobs.delete(k);drop(k)}
const click=HTMLAnchorElement.prototype.click
HTMLAnchorElement.prototype.click=function(){
 if(this.download&&this.href.startsWith('blob:')){
 const a=this
 Promise.resolve(blobs.get(a.href)).then(b=>window.saveToHost(a.download,b)).catch(()=>alert('Could not save this file. Keep the app open and retry.'))
 return
 }
 return click.call(this)
}
