const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const read = (name) => readFileSync(join(__dirname, name), "utf8");
function patch(s, key, value) {
  if (s.split(key).length !== 2) throw Error("Review paired build hook " + key);
  return s.replace(key, () => value);
}
exports.gallery = (s) =>
  patch(
    s,
    "Promise.all([live.ready(),refreshArchive(),readTeam()]).then(readView)",
    "window.shareArchiveReady=Promise.all([live.ready(),refreshArchive(),readTeam()]).then(readView)",
  );
exports.share = (s) => {
  s = patch(
    s,
    "  launcher.onclick = () => {",
    "  window.shareArchiveReady?.then(()=>{\n" +
      read("reopen.js") +
      "\n});\n  launcher.onclick = () => {",
  );
  s = patch(
    s,
    '<p id="board-hint">',
    '<div id="board-routes" hidden><div class="bd-keys"><button id="board-open-wheel">Open wheel in Spin</button><button id="board-open-slots">Open slots in Spin</button></div></div><p id="board-hint">',
  );
  s = patch(
    s,
    'get("wheel").disabled =',
    'get("open-wheel").disabled = get("open-slots").disabled = get("wheel").disabled =',
  );
  s = patch(
    s,
    "Save this order as a file, then open it in Spin.",
    "Keep the order shown here when opening or saving this board.",
  );
  return patch(
    s,
    "  async function send(mode) {",
    read("send.js") + "\n  async function send(mode) {",
  );
};
exports.spin = (s) => {
  s = patch(
    s,
    "  function applyArtwork(value) {",
    read("return.js") + "\n  function applyArtwork(value) {",
  );
  s = patch(
    s,
    "    const row=node(board,'div')",
    `    returnButton(board,"board",ids.join(","),"Compare in Share")
    const row=node(board,'div')`,
  );
  s = patch(
    s,
    "      info(winner,piece)",
    `      info(winner,piece)
      returnButton(winner,"artwork",piece.id,"Open winner in Share")`,
  );
  s = patch(
    s,
    "    #board-winner[hidden]",
    `    [data-share-return]{min-height:44px;box-sizing:border-box;border:1px solid #baf764;border-radius:7px;color:#191c21;background:#baf764;font:700 15px system-ui;padding:9px 14px;cursor:pointer}
    #board-winner [data-share-return]{margin-top:12px;width:100%}
    [data-share-return][hidden]{display:none!important}
    [data-share-return]:focus-visible{outline:3px solid #a4dbff;outline-offset:3px}
    #board-winner[hidden]`,
  );
  s = patch(
    s,
    `      }catch{
        status.textContent='Board unavailable.`,
    `      }catch(error){
        if(error?.code==='CAPABILITY_DENIED'){
          status.textContent='Board unavailable. Allow Board preview from Maestro Share in Spin permissions, or open the saved board file.'
          return
        }
        status.textContent='Board unavailable.`,
  );

  s = patch(
    s,
    "    if(!input||review.open||!usable())return",
    `    if(input)await reviewSelection(()=>window.readBoardFile(input))
  }
  async function reviewSelection(resolve){
    if(review.open||!usable())return`,
  );
  s = patch(
    s,
    "resolved=await window.readBoardFile(input)",
    "resolved=await resolve()",
  );
  s = patch(
    s,
    "  cancel.onclick=()=>review.close()",
    read("receive.js") + "\n  cancel.onclick=()=>review.close()",
  );
  // Member bookmarks carry only the references. A refused read leaves the draw usable.
  s = patch(
    s,
    "      const board=saved.board?.format",
    "      let board=saved.board?.format",
  );
  s = patch(
    s,
    "      applyArtwork({...saved.session.config",
    `      if(!board.images) {
        try {board=await window.withBoardPictures(board)}catch{}
      }
      applyArtwork({...saved.session.config`,
  );
  return s;
};
exports.pictures = (s) =>
  patch(
    s,
    "  window.readBoardFile = async",
    read("resolve.js") + "\n  window.readBoardFile = async",
  );
exports.backend = (dir) => {
  const m = join(dir, "methods.ts"),
    c = join(dir, "catalogue.mjs");
  writeFileSync(
    m,
    patch(
      readFileSync(m, "utf8"),
      "    archivePart:archiveMethod(",
      `    boardPreview:archiveMethod("boardPreview","Read one verified public board thumbnail part.","read",z.strictObject(sourcePart),z.strictObject({...reply,bytes:archiveBytes.optional()})),
    archivePart:archiveMethod(`,
    ),
  );
  writeFileSync(
    c,
    patch(
      readFileSync(c, "utf8"),
      '  if (method !== "archivePart"',
      `  if (method === "boardPreview") {
    if (!parts.previewSlots) return { status: 404 };
    method = "archivePart";
  }
  if (method !== "archivePart"`,
    ),
  );
};
exports.declaration = (name) =>
  name === "share"
    ? { capabilities: ["apps.open"] }
    : {
        capabilities: ["apps.call", "apps.open"],
        calls: [
          { appId: "app_fxsvb3ot0qo5x9kxw42gx", methods: ["boardPreview"] },
        ],
      };
