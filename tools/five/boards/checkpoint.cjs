// The two earlier clients must stay byte-for-byte recoverable. Add the optional
// board field only when building the edition with the Share archive resolver.
const replace = (source, from, to) => {
  if (source.split(from).length !== 2)
    throw Error("Spin handoff hook changed: " + from);
  return source.replace(from, () => to);
};
exports.localSource = (source) => {
  source = replace(
    source,
    "owner:string,slots:boolean)=>{",
    "owner:string,slots:boolean,board?:unknown)=>{",
  );
  source = replace(
    source,
    "seed:row.seed},slots}",
    "seed:row.seed},slots,...(board?{board}:{})}",
  );
  source = replace(
    source,
    "!fields(v,'draw slots')",
    "(!fields(v,'draw slots')&&!fields(v,'board draw slots'))",
  );
  return replace(
    source,
    "return {owner,session,slots:v.slots}",
    "return {owner,session,slots:v.slots,board:v.board}",
  );
};
exports.actions = (source) => {
  source = replace(
    source,
    " note.textContent=''\n modal.showModal()",
    " note.textContent=active&&checkpointBoard()?'Includes the ordered Share references. Resume this file in Spin 0.17 or later.':''\n modal.showModal()",
  );
  source = replace(
    source,
    "session.revision,owner,slots)",
    "session.revision,owner,slots,checkpointBoard())",
  );
  source = replace(
    source,
    "render(saved.session)",
    "restoreBoard(saved);render(saved.session)",
  );
  source = replace(
    source,
    "note.textContent='Check Downloads for the .spin file. Save the matching code now.'",
    "note.textContent='Check Downloads for the .spin file. Save the matching code now.'+(checkpointBoard()?' Open this artwork series in Spin 0.17 or later.':'')",
  );
  return "let checkpointBoard,restoreBoard;\n" + source;
};
