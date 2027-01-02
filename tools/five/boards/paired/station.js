// Keep the wheel in view on launch. Move focus without changing the draw URL.
;(() => {
  const station = byId('station')
  const mode = byId('draw-mode')
  const jump = byId('draw-jump')
  jump.onclick = () => {
    station.focus({preventScroll:true})
    station.scrollIntoView({block:'start'})
  }
  byId('back-to-spin').onclick = () => {
    jump.focus({preventScroll:true})
    jump.scrollIntoView({block:'start'})
  }

  function reflectMode() {
    mode.toggleAttribute('data-account', optIn.checked || !!memberId)
    mode.textContent = optIn.checked ? 'Save next draw to account'
      : watching ? 'Watching'
      : memberId ? 'Account draw'
      : session?.status === 'open' ? 'Save series before leaving'
      : 'Local only'
  }
  optIn.addEventListener('change', reflectMode)
  // Local and account draws also change when opening a file or resuming by ID.
  new MutationObserver(reflectMode).observe(hint,{childList:true})
  reflectMode()
})()
