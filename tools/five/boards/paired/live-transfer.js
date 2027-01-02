// An approval may have committed even when its response never arrives. Keep
// its exact ID until the catalogue confirms the result. A check never starts
// a second upload or approves anything.
let outstanding;
const checkUpload = node(upload.parentElement, "button", "Check upload");
checkUpload.id = "check-upload";
checkUpload.type = "button";
checkUpload.hidden = true;
upload.after(checkUpload);

function updateOwnerControls(allowed) {
  owner = allowed === true;
  upload.hidden = !owner || !!outstanding;
  checkUpload.hidden = !outstanding;
  ack.disabled = !owner;
  if (!owner) {
    ack.checked = false;
    confirm.disabled = true;
  }
  previewPanel.hidden = detailRestore.hidden = originalRestore.hidden = !owner;
}

async function checkApproval() {
  const { id, meta, lostReply } = outstanding;
  await refresh();
  let saved = items.get(id);
  let removed = false;
  if (!saved && !withdrawn.has(id)) {
    if (!lostReply || !owner) throw Error("Could not confirm this upload.");
    // Only this owner's pending transfer can be discarded. If it disappeared,
    // a concurrent approval or a lost discard receipt may have won the race.
    try {
      await request("discardArtwork", { id });
      removed = true;
    } catch (error) {
      if (error.status !== 404) throw error;
      await refresh();
      if (!owner) throw Error("Could not confirm this upload.");
      saved = items.get(id);
    }
  }
  if (saved) {
    if (!saved.live || !Object.keys(meta).every(key => saved[key] === meta[key]))
      throw Error("The saved details differ from the reviewed file. Refresh the library and check the credit.");
    await checked(saved);
  }
  outstanding = undefined;
  updateOwnerControls(owner);
  switchScope("live");
  tell(saved ? "Artwork added. Open the card to check the saved original."
    : withdrawn.has(id) ? "This artwork was withdrawn. No copy was added."
    : removed ? "The unfinished transfer was discarded. Choose Add artwork to try again."
    : "This upload is no longer pending or live. Choose Add artwork to try again.");
}

function reconcileUpload() {
  return run(async () => {
    if (!outstanding) return;
    const {id} = outstanding;
    try {
      await checkApproval();
    } catch (error) {
      tell(error.message + " Choose Check upload before adding another file. Artwork ID " + id);
    }
  });
}
checkUpload.onclick = reconcileUpload;

async function confirmWithdrawal(x) {
  try {
    await request("withdrawArtwork", {id:x.assetId,revision:x.revision});
  } catch (error) {
    if (error.status === 403) throw error;
    // A missing lookup can also mean lost access. Only a tombstone confirms
    // withdrawal if the write did not return a receipt.
    await refresh();
    if (!withdrawn.has(x.assetId)) throw error;
  }
}

confirm.onclick = async () => {
  if (!prepared || !ack.checked || pending || !owner || reviewPane.hidden || outstanding) return;
  const {buffer,meta} = prepared;
  uploading(true);
  let id;
  try {
    id = (await request("beginArtwork",meta)).id;
    if (!isLive(id)) throw Error("Oyster returned an invalid artwork ID.");
    for (let index = 0; index < meta.parts; index++) {
      progress.textContent = "Uploading · " + (index+1) + " / " + meta.parts;
      await request("putPart",{id,index,bytes:base64(buffer.subarray(index*chunk,(index+1)*chunk))});
    }
    let lostReply = false;
    try {
      await request("approveArtwork",{id});
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && error.status !== 408) throw error;
      lostReply = true;
    }
    outstanding = {id,meta,lostReply};
    updateOwnerControls(owner);
    formDialog.close();
  } catch (error) {
    let message = error.message;
    if (isLive(id) && owner) {
      try { await request("discardArtwork", {id}); }
      catch { message += " Check the library before retrying."; }
    }
    progress.textContent = message;
    ack.checked = false;
    confirm.disabled = true;
    return;
  } finally {
    uploading(false);
  }
  await reconcileUpload();
};
