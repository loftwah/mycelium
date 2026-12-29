// Preserve the native transaction path where available. In an opaque frame,
// keep copies isolated to this module and return fresh values to the caller.
const temporary = new Map()
let sessionOnly = false
function sessionStore(key, value, remove) {
  if (remove) return void temporary.delete(key)
  if (value !== undefined) {
    temporary.set(key, structuredClone(value))
    return key
  }
  return key ? structuredClone(temporary.get(key)) : [...temporary.keys()].sort()
}
function showSessionMode() {
  const root = document.getElementById('sp16')
  if (!root || root.dataset.sessionOnly) return
  root.dataset.sessionOnly = 'true'
  const warning = document.createElement('p')
  warning.id = 'sp-session-warning'
  warning.textContent = 'This tab only. Export Project before leaving. For your own sounds, choose With samples.'
  warning.style.cssText = 'font:600 14px/1.4 system-ui;color:#16191b;background:#ffb564;padding:9px 12px;border-radius:6px;margin:4px 0 10px'
  root.querySelector('[data-page="beats"]').prepend(warning)
  root.querySelector('.sp-head small').textContent='This tab only · Export in My beats'
  root.querySelector('[data-do="save"]').textContent='Keep in tab'
  root.querySelector('[data-do="storeKit"]').textContent='Keep kit in tab'
  const skins=root.querySelector('[data-page="skins"] p:last-child')
  if (skins?.textContent.includes('saved in this browser')) skins.textContent='This finish lasts for this tab. Fan designs are unofficial.'
}
export async function store(key, value, remove = false) {
  if (!sessionOnly) {
    try {
      return await databaseStore(key,value,remove)
    } catch (error) {
      if (db || remove || value !== undefined || !['SecurityError','InvalidStateError','NotAllowedError'].includes(error?.name)) throw error
      sessionOnly=true
    }
  }
  showSessionMode()
  return sessionStore(key,value,remove)
}
