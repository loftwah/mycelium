// Adapt Maestro's renderer and dialog without minting a public result URL.
// A private result carries a display mode and the public draw commitment.
function change(source, before, after, count = 1) {
  if (source.split(before).length !== count + 1)
    throw Error("Review Maestro result adapter: " + before);
  return source.replaceAll(before, () => after);
}
exports.html = (s) => {
  s = change(
    s,
    "Lock choices and get a draw link",
    "Lock choices before drawing",
  );
  return change(
    s,
    "Lock these choices before you spin. Everyone with the link can see the same draw for 30 days.",
    "You can compare the draw code with the finished record. Live draw links are unavailable here.",
  );
};
exports.sheet = (s) => {
  s = change(
    s,
    "<section><small>02 &nbsp; KEEP OR REVISIT</small>",
    `<section><small>02 &nbsp; FULL RESULT</small>
 <p>Posters and videos can show the question and every choice. The QR contains the draw code for checking the record.</p>
 <div><button type="button" id="full-media" aria-haspopup="dialog">Posters, video and captions</button></div>
 </section>
 <section><small>03 &nbsp; KEEP OR REVISIT</small>`,
  );
  return change(
    s,
    "byId('exit-result').onclick",
    `byId('full-media').onclick=()=>{
   if(!sheet.open||playing||transferring||session?.status!=='completed')return
   sheet.close()
   button.focus({preventScroll:true})
   sharing.open({session,link:{slots,code:session.commitment},isDraft:false,
     question:session.config.question,entries:session.config.entries})
 }
 byId('exit-result').onclick`,
  );
};
exports.renderer = (s) => {
  s = change(
    s,
    "logo.src = spinBrandFiles.mark;",
    "logo.crossOrigin='anonymous';logo.src = '.'+spinBrandFiles.mark;",
  );
  s = change(
    s,
    "const slots = new URL(link).searchParams.get('display') === 'slots';",
    "const slots = link.slots;",
    2,
  );
  s = change(
    s,
    "const qr = replayQr(link);",
    "const qr = spinQr(link.code, 4);",
    2,
  );
  s = change(s, "'See the spin'", "'Draw code'");
  return change(s, "'spin.loftwah.com'", "'Scan to compare'");
};
exports.dialog = (s) => {
  s = change(
    s,
    "const slots = new URL(link).searchParams.get('display') === 'slots';",
    `const slots = completed ? link.slots : new URL(link).searchParams.get('display') === 'slots';
    get('discord').hidden=completed;
    get('copy-link').hidden=completed;
    get('copy-link').disabled=completed;
    get('share-caption').value='';
    alt='';
    if(completed){
      for(const name of ['facebook','x']){
        get(name).hidden=true;
        get(name).removeAttribute('href');
      }
      get('discord').onclick=null;
    }`,
  );
  s = change(
    s,
    "get('native-share').hidden = typeof navigator.share !== 'function';",
    "get('native-share').hidden = completed || typeof navigator.share !== 'function';",
  );
  s = change(s, "url.value = link;", "url.value = completed ? '' : link;");
  s = change(s, "const pack=lookupPack(", "const pack=isDraft && lookupPack(");
  s = change(
    s,
    "    get('facebook').hidden=Boolean",
    "    if(isDraft){\n    get('facebook').hidden=Boolean",
  );
  s = change(
    s,
    "    get('story').onclick=async()=>{",
    "    }\n    get('story').onclick=async()=>{",
  );
  s = change(s, "spin-${session.id.slice(0, 8)}-", "spin-", 2);
  s = change(s, "`spin-${session.id}.json`", "'spin-draw-record.json'");
  s = change(s, "\\nSee the spin\n${link}", "");
  s = change(
    s,
    "spinQr(current.link)",
    "spinQr(current.isDraft ? current.link : current.link.code)",
  );
  s = change(
    s,
    "'Scan to replay the result.'",
    "'Scan to compare the draw code with the saved record.'",
  );
  s = change(
    s,
    "'QR code for this Spin link'",
    "current.isDraft ? 'QR code for this Spin link' : 'QR code for this draw code'",
  );
  s = change(
    s,
    "    active = undefined;\n    images.clear();",
    `    active = undefined;
    get('share-caption').value='';
    alt='';
    url.value='';
    code.replaceChildren();
    images.clear();`,
  );
  // Recording outlasts the gesture that started it. Keep the file available
  // for an explicit download, and discard late recordings after dismissal.
  s = change(
    s,
    "  function configure(data) {",
    `  const makeVideo=get('replay-video')
  const saveVideo=document.createElement('button')
  saveVideo.type='button'
  saveVideo.dataset.saveReplay=''
  saveVideo.hidden=true
  saveVideo.textContent='Save video'
  makeVideo.after(saveVideo)
  let preparedVideo
  let generation=0
  function resetVideo(){
    generation++
    preparedVideo=undefined
    makeVideo.textContent='Prepare video'
    saveVideo.hidden=true
  }
  saveVideo.onclick=()=>{
    if(!preparedVideo||!dialog.open)return
    download(preparedVideo.blob,'spin-replay.'+preparedVideo.extension)
    feedback.textContent='Check Downloads for your video.'
  }
  function configure(data) {
    resetVideo()`,
  );
  s = change(
    s,
    "    const report = message => { if (dialog.open && current.session === session)",
    "    const request=generation;\n    const report = message => { if (request===generation && dialog.open && current.session === session)",
  );
  s = change(
    s,
    "      download(video.blob, `spin-replay.${video.extension}`);\n      report('Check Downloads for your video.');",
    `      if(request!==generation||!dialog.open||current.session!==session)return
      preparedVideo=video
      saveVideo.hidden=false
      makeVideo.textContent='Make again'
      saveVideo.focus()
      report('Video ready. Choose Save video to download it.')`,
  );
  s = change(
    s,
    "    active = undefined;\n    get('share-caption')",
    "    resetVideo();\n    active = undefined;\n    get('share-caption')",
  );
  s = change(
    s,
    "    if (content.parentElement !== dialog) return;",
    "    if (dialog.open || content.parentElement !== dialog) return;",
  );
  return s;
};
exports.lock = (s) =>
  change(
    s,
    `      openShare();
      get('copy-link').focus();`,
    `      get('share-dialog').close();
      hint.textContent='Choices locked. Check the draw code before drawing.';`,
  );
