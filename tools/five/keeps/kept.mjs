// Bookmarks only. Scores and choices stay in the original expiring session.
import {secretHash,spinIdPattern} from './spin-protocol.mjs'
import {readSpin} from './spin-session.ts'

export async function kept(sql,actor,method,input,now=Date.now()){
 if(actor?.kind!=='member'||!actor.memberId)return {status:403}
 const list=method==='keptDraws'
 const missing={status:404}
 const owner='oyster-member:'+actor.memberId
 const shelf=await secretHash(owner,'spin-bookmarks-v1')
 if(list){
  if(!sql.exec("SELECT 1 FROM sqlite_master WHERE type='table' AND name='spin_bookmarks'").toArray().length)
   return {status:200,items:[]}
  const rows=sql.exec(`SELECT b.position,s.id,s.owner_hash,s.slots FROM spin_bookmarks b
    JOIN composer_spin_sessions s ON s.id=b.draw_id
    WHERE b.shelf=? AND b.position<? AND s.expires_at>? ORDER BY b.position DESC LIMIT 7`,
    shelf,input.before??Number.MAX_SAFE_INTEGER,now).toArray()
  const items=[]
  const db={prepare:s=>({bind:(...a)=>({
    first:()=>sql.exec(s,...a).toArray()[0]??null,
    all:()=>({results:sql.exec(s,...a).toArray()})
  })})}
  for(const row of rows.slice(0,6)){
   if(row.owner_hash!==await secretHash(owner,row.id))return missing
   const draw=await readSpin(db,row.id,now)
   if(!draw)return missing
   items.push({id:draw.id,slots:!!row.slots,question:draw.config.question,status:draw.status,
    count:draw.rounds.length,bestOf:draw.config.bestOf,until:draw.expiresAt,
    result:draw.status==='completed'?(draw.winner<0?'Tie':draw.config.entries[draw.winner]):''})
  }
  return {status:200,items,...(rows.length>6?{before:rows[5].position}:{})}
 }
 if(method!=='bookmarkDraw'||!spinIdPattern.test(input.id)||typeof input.keep!=='boolean')return {status:400}
 const hash=await secretHash(owner,input.id)
 if(!sql.exec("SELECT 1 FROM sqlite_master WHERE type='table' AND name='composer_spin_sessions'").toArray().length||
    !sql.exec('SELECT 1 FROM composer_spin_sessions WHERE id=? AND owner_hash=? AND expires_at>?',input.id,hash,now).toArray().length)return missing
 sql.exec(`CREATE TABLE IF NOT EXISTS spin_bookmarks (
    position INTEGER PRIMARY KEY AUTOINCREMENT,
    shelf TEXT NOT NULL,
    draw_id TEXT NOT NULL UNIQUE REFERENCES composer_spin_sessions(id) ON DELETE CASCADE)`)
 sql.exec('CREATE INDEX IF NOT EXISTS spin_shelf ON spin_bookmarks(shelf,position)')
 if(input.keep)sql.exec('INSERT OR IGNORE INTO spin_bookmarks (shelf,draw_id) VALUES (?,?)',shelf,input.id)
 else sql.exec('DELETE FROM spin_bookmarks WHERE shelf=? AND draw_id=?',shelf,input.id)
 return {status:200}
}
