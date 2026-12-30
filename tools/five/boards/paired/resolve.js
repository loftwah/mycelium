// Read only exact thumbnail parts from the installed Share. Never follow a URL.
window.withBoardPictures = async (board) => {
  const pictures = [];
  for (const { id } of board.pieces) {
    if (window.boardThumbs.has(id)) {
      pictures.push(null);
      continue;
    }
    const [size, digest] = index.get(id);
    let text = "";
    for (let offset = 0; offset < size; offset += 45000) {
      const r = await window.fetchBoardPart(digest, offset / 45000);
      if (
        r?.status !== 200 ||
        typeof r.bytes !== "string" ||
        r.bytes.length !== 4 * Math.ceil(Math.min(45000, size - offset) / 3)
      )
        reject();
      text += r.bytes;
    }
    pictures.push(text);
  }
  if (!pictures.some(Boolean)) return board;
  const file = { ...board.file, format: "maestro.artwork-board/2", pictures };
  return window.readBoardFile(new Blob([JSON.stringify(file)]));
};
