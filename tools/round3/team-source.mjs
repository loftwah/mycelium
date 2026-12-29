// Prepare a private editor transfer. This script has no Team credentials.
import {readFileSync,writeFileSync,mkdirSync,rmSync,mkdtempSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../../spin-draw/',import.meta.url))
const files=['LICENSE','src/backend/index.ts','package-lock.json',
  ...['lineup.mjs','methods.ts','round.mjs','session.mjs','spin-order.mjs','spin-protocol.mjs'].map(x=>'src/backend/'+x),
  'src/controls.tsx','src/draw.css','src/App.tsx','src/main.tsx','tsconfig.json','tsconfig.backend.json',
  'index.html','check.mjs','browser-check.cjs','package.json']
assert(process.argv.length===3,'Pass a new output directory')
const out=resolve(process.argv[2])
const tmp=mkdtempSync(dirname(out)+'/.team-')
const pick=(obj,names)=>Object.fromEntries(names.map(key=>[key,obj[key]]))
try {
  const pkg=JSON.parse(readFileSync(root+'package.json'))
  assert.equal(pkg.name,'spin-draw')
  pkg.dependencies=pick(pkg.dependencies,['@fungi.computer/agar','@fungi.computer/agar-browser','react','react-dom','zod'])
  pkg.devDependencies=pick(pkg.devDependencies,['vite','@vitejs/plugin-react'])
  delete pkg.scripts
  writeFileSync(tmp+'/package.json',JSON.stringify(pkg,null,2)+'\n')
  const source=readFileSync(root+'package-lock.json')
  const old=JSON.parse(source).packages
  const path=tmp+'/package-lock.json'
  writeFileSync(path,source)
  execFileSync('npm',['install','--package-lock-only','--omit-lockfile-registry-resolved','--ignore-scripts','--no-audit','--no-fund','--offline'],{cwd:tmp,stdio:['ignore','ignore','inherit']})
  const lock=JSON.parse(readFileSync(path))
  for(const [name,row] of Object.entries(lock.packages)){
    if(name){
      assert(row.integrity && old[name]?.integrity===row.integrity && old[name].version===row.version,name)
    }
    for(const k of ['resolved','funding','license','engines']) delete row[k]
  }
  writeFileSync(path,JSON.stringify(lock)+'\n')
  const inventory={}
  for(const file of files){
    const bytes=readFileSync((file.startsWith('package')?tmp+'/':root)+file)
    assert(Buffer.byteLength(JSON.stringify(bytes.toString()))<65536,file)
    inventory[file]=[bytes.length,createHash('sha256').update(bytes).digest('hex')]
  }
  mkdirSync(out,{mode:0o700})
  mkdirSync(out+'/src/backend',{recursive:true})
  for(const file of files){
    if(file.startsWith('package')) renameSync(tmp+'/'+file,out+'/'+file)
    else writeFileSync(out+'/'+file,readFileSync(root+file))
  }
  console.log(JSON.stringify(inventory,null,2))
}finally{rmSync(tmp,{recursive:true,force:true})}
