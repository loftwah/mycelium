const availableFiles=new Map(/*files*/)
const counter=node(nav,'p','Checking installed archive originals…')
counter.className='edition'
counter.setAttribute('role','status')
async function refreshArchive(){
 try{
  const result=await window.callShare('archiveImages',{})
  if(result.status!==200||!Array.isArray(result.ready))throw Error()
  const ready=new Set(result.ready)
  for(const [id,file] of availableFiles){
   const x=items.get(id)
   if(!x||x.live||x.original.sha256!==file.sha)continue
   if(ready.has(file.sha)){
    x.archiveFile=file
    x.full='./archive/'+id+'.'+file.ext
   }else if(x.archiveFile){delete x.archiveFile;delete x.full}
  }
  installedFormats=new Set(formatFiles.filter(f=>ready.has(f.sha)).map(f=>f.sha))
  counter.textContent=data.filter(v=>v.full).length+' originals in Archive · '+installedFormats.size+' alternate formats · '+data.filter(v=>v.thumb&&!v.full).length+' previews only · '+data.filter(v=>!v.thumb).length+' records without images'
  render()
 }catch{counter.textContent='Additional originals unavailable. Reopen Share to retry.'}
}
async function archiveBlob(x,signal){
 const file=x.archiveFile
 if(!file||x.live||file.sha!==x.original.sha256)throw Error('Unavailable')
 return readArchiveFile(file,signal)
}
async function readArchiveFile(file,signal){
 const output=new Uint8Array(file.size)
 let next=0
 async function worker(){
  while(next*45000<file.size){
   signal?.throwIfAborted()
   const index=next++
   const part=await window.callShare('archivePart',{digest:file.sha,index})
   if(part.status!==200||typeof part.bytes!=='string')throw Error('Missing part')
   const raw=atob(part.bytes)
   const offset=index*45000
   if(raw.length!==Math.min(45000,file.size-offset))throw Error('Incomplete original')
   for(let i=0;i<raw.length;i++)output[offset+i]=raw.charCodeAt(i)
  }
 }
 await Promise.all([worker(),worker(),worker()])
 signal?.throwIfAborted()
 if(await sha(output)!==file.sha)throw Error('Changed image')
 return new Blob([output],{type:file.ext==='jpg'?'image/jpeg':'image/'+file.ext})
}
window.readInstalledArtwork=archiveBlob
