import { limit, encode, stride, parts } from "./backend/postcard-parts.mjs";
const interrupted = () => ({ friendly: "Transfer interrupted. Try again." });
const check = (signal) => {
  if (signal.aborted)
    throw { friendly: "Upload cancelled. Your postcard was not submitted." };
};
async function group(start, total, work) {
  const pending = Array.from({ length: Math.min(4, total - start) }, (_, i) =>
    work(i + start),
  );
  const result = await Promise.allSettled(pending);
  const failure = result.find((x) => x.status === "rejected");
  if (failure) throw failure.reason;
}
export async function upload(
  call,
  payload,
  file,
  signal,
  progress,
  committing,
) {
  if (file && (!file.size || file.size > limit))
    throw { friendly: "Choose a PNG up to 1 MiB." };
  const png = file ? encode(new Uint8Array(await file.arrayBuffer())) : "";
  check(signal);
  if (png.length <= stride) {
    committing();
    return call("submitPostcard", { ...payload, png });
  }
  const transfer = crypto.randomUUID(),
    total = Math.ceil(png.length / stride);
  const send = async (index) => {
    check(signal);
    const { handle, invite, consent } = payload;
    const part = {
      handle,
      invite,
      consent,
      transfer,
      total,
      index,
      chunk: png.slice(index * stride, (index + 1) * stride),
    };
    try {
      await call("stagePostcard", part);
    } catch (e) {
      if (e.friendly) throw e;
      check(signal);
      await call("stagePostcard", part);
    }
  };
  try {
    progress(0, total);
    await send(0);
    for (let i = 1; i < total; i += 4) {
      progress(i, total);
      await group(i, total, send);
    }
    check(signal);
    committing();
    return await call("finishPostcard", { ...payload, transfer });
  } catch (e) {
    try {
      await call("cancelPostcard", { transfer });
    } catch {
      throw interrupted();
    }
    throw e;
  }
}
export async function download(call, photo, review, progress) {
  const { id, revision, total } = photo;
  if (!Number.isInteger(total) || total < 2 || total > parts)
    throw interrupted();
  const chunks = [];
  for (let i = 0; i < total; i += 4) {
    progress(i, total);
    await group(i, total, async (index) => {
      const { chunk } = await call("postcardPhoto", {
        id,
        revision,
        review,
        index,
      });
      if (
        !chunk ||
        chunk.length > stride ||
        (index !== total - 1 && chunk.length !== stride)
      )
        throw interrupted();
      chunks[index] = chunk;
    });
  }
  return chunks.join("");
}
