import { z } from "zod";
import {
  defineAppBackend,
  defineAppMethod,
} from "@fungi.computer/agar/backend-definition";
import { maxBytes, partSize } from "./image.mjs";

// The Worker entry imports this module as its declared backend definition, then
// supplies the compact runtime methods itself. Build-time declaration generation
// reads the lazy proxy below; the runtime bundle tree-shakes the schema library.
export const workerMarker = 1;

let cached: any;
function buildBackend(): any {
  const id = z.string().min(1).max(150);
  const digest = z.string().regex(/^[a-f0-9]{64}$/);
  const index = z
    .number()
    .int()
    .min(0)
    .max(Math.ceil(maxBytes / partSize) - 1);
  const version = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
  const bytes = z.string().min(4).max(40000);
  const details = {
    title: z.string().min(1).max(120),
    credit: z.string().min(1).max(200),
    alt: z.string().min(1).max(500),
    rights: z.string().min(1).max(300),
    mime: z.enum(["image/jpeg", "image/png", "image/webp"]),
    sha256: digest,
    size: z.number().int().min(1).max(maxBytes),
    width: z.number().int().min(1).max(8192),
    height: z.number().int().min(1).max(8192),
    parts: z
      .number()
      .int()
      .min(1)
      .max(Math.ceil(maxBytes / partSize)),
  };
  const reference = { id, revision: digest, record: digest };
  const item = z.strictObject({
    ...reference,
    ...details,
    reviewedAt: z.string().max(40),
  });
  const records = z.array(z.strictObject(reference)).max(200);
  const empty = z.strictObject({});
  const target = z.strictObject({ id });
  const reply = { status: z.number().int(), error: z.string().optional() };
  const status = z.strictObject(reply);
  const handler = () => {
    throw new Error("The compact runtime supplies this method.");
  };
  const method = (
    name: string,
    description: string,
    effect: "read" | "write",
    input: z.ZodType,
    output: z.ZodType = status,
  ) =>
    defineAppMethod({
      description,
      effect,
      input,
      output,
      requires: [],
      ...(name === "lookupArtwork" ? {} : { hidden: true as const }),
      handler,
    });

  const review = z.strictObject({
    name: z.string().max(60),
    note: z.string().max(500),
    ids: z.array(z.string().max(128)).min(1).max(4),
    choice: z.string().max(128),
  });
  const boards = z.array(review).max(24);
  const reviewed = z.strictObject({
    ...reply,
    version: version.optional(),
    boards: boards.optional(),
  });

  const detailAddress = {
    id,
    index: z.number().int().min(0).max(745),
  };
  const detailSize = z.number().int().min(1).max(33554432);
  const sourcePart = { digest, index };
  const archiveBytes = z.string().min(4).max(60000);
  const archiveMethod = (
    name: string,
    description: string,
    effect: "read" | "write",
    input: z.ZodType,
    output: z.ZodType,
  ) =>
    defineAppMethod({
      description,
      effect,
      input,
      output,
      hidden: true,
      requires: [],
      handler,
    });

  const reactionFields = {
    id,
    revision: digest,
    liked: z.boolean(),
    less: z.boolean(),
  };
  const reviewFields = {
    vote: z.enum(["up", "down"]),
    quality: z.number().int().min(1).max(5).nullable(),
    note: z.string().trim().max(1000),
  };
  const reviewKey = { id, revision: digest };
  const reactionMethod = (write: boolean) =>
    defineAppMethod({
      hidden: true,
      requires: [],
      effect: write ? "write" : "read",
      description: write
        ? "Update your private artwork reactions."
        : "Read your private artwork reactions.",
      input: write
        ? z.union([
            z.strictObject({ ...reactionFields, version }),
            z.strictObject({
              ...reviewKey,
              version,
              action: z.literal("save"),
              ...reviewFields,
            }),
            z.strictObject({
              ...reviewKey,
              version,
              action: z.literal("remove"),
            }),
          ])
        : z.union([
            z.strictObject({ after: id.optional(), version: version.optional() }),
            z.strictObject({ ...reviewKey, action: z.literal("read") }),
          ]),
      output: z.strictObject({
        ...reply,
        item: z.strictObject(reviewFields).nullable().optional(),
        liked: z.boolean().optional(),
        version: version.optional(),
        items: z.array(z.strictObject(reactionFields)).max(64).optional(),
        after: id.optional(),
      }),
      handler,
    });

  const artEdit = {
    featured: z.boolean(),
    tags: z.array(z.string().max(48)).max(12),
  };
  const curationMethod = (write: boolean) =>
    defineAppMethod({
      hidden: true,
      requires: [],
      effect: write ? "write" : "read",
      description: write
        ? "Update featured artwork and tags as the Team owner."
        : "Read Team gallery curation.",
      input: write
        ? z.strictObject({
            ...reviewKey,
            ...artEdit,
            previous: z.strictObject(artEdit).nullable(),
          })
        : z.strictObject({ after: id.optional(), version: version.optional() }),
      output: z.strictObject({
        ...reply,
        owner: z.boolean().optional(),
        version: version.optional(),
        items: z.array(z.strictObject({ ...reviewKey, ...artEdit })).max(24).optional(),
        after: id.optional(),
      }),
      handler,
    });

  return defineAppBackend({
    methods: {
      library: method(
        "library",
        "List approved artwork and withdrawn IDs for this installation.",
        "read",
        empty,
        z.strictObject({
          ...reply,
          owner: z.boolean().optional(),
          items: z.array(item).optional(),
          withdrawn: z.array(id).optional(),
        }),
      ),
      beginArtwork: method(
        "beginArtwork",
        "Start a private upload for owner review.",
        "write",
        z.strictObject(details),
        z.strictObject({ ...reply, id: id.optional() }),
      ),
      putPart: method(
        "putPart",
        "Store a numbered image part for owner review.",
        "write",
        z.strictObject({ id, index, bytes }),
      ),
      approveArtwork: method(
        "approveArtwork",
        "Check the image and make it available to this installation.",
        "write",
        target,
      ),
      discardArtwork: method(
        "discardArtwork",
        "Delete an unfinished upload and its parts.",
        "write",
        target,
      ),
      withdrawArtwork: method(
        "withdrawArtwork",
        "Remove this exact revision and its stored file.",
        "write",
        z.strictObject({ id, revision: digest }),
      ),
      readPart: method(
        "readPart",
        "Read one image part at the selected revision.",
        "read",
        z.strictObject({ id, revision: digest, index }),
        z.strictObject({ ...reply, bytes: bytes.optional() }),
      ),
      lookupArtwork: method(
        "lookupArtwork",
        "Return metadata for a currently approved artwork by its live ID in this installation. Unknown or withdrawn IDs return 404. Image bytes and member shortlists are private.",
        "read",
        target,
        z.strictObject({ ...reply, item: item.optional() }),
      ),
      saveShelf: method(
        "saveShelf",
        "Save an ordered shortlist for the current member at the expected version.",
        "write",
        z.strictObject({ version, records }),
        z.strictObject({ ...reply, version: version.optional() }),
      ),

      loadReviews: method(
        "loadReviews",
        "Read your private named boards and decisions.",
        "read",
        empty,
        reviewed,
      ),
      addReviews: method(
        "addReviews",
        "Add private named artwork boards at the expected version.",
        "write",
        z.strictObject({ version, boards }),
        reviewed,
      ),
      removeReview: method(
        "removeReview",
        "Remove your exact saved board at the expected version.",
        "write",
        z.strictObject({ version, board: review }),
        reviewed,
      ),

      readDetailPart: defineAppMethod({
        description: "Read an installed public artwork preview or original.",
        effect: "read",
        hidden: true,
        requires: [],
        input: z.strictObject(detailAddress),
        output: z.strictObject({
          ...reply,
          bytes: archiveBytes.optional(),
          digest: digest.optional(),
          size: detailSize.optional(),
        }),
        handler,
      }),
      installDetailPart: defineAppMethod({
        description: "Restore a verified public artwork preview or original as owner.",
        effect: "write",
        hidden: true,
        requires: [],
        input: z.strictObject({ ...detailAddress, bytes: archiveBytes, digest, size: detailSize }),
        output: status,
        handler,
      }),
      archiveImages: archiveMethod(
        "archiveImages",
        "List installed public archive image checksums.",
        "read",
        empty,
        z.strictObject({
          ...reply,
          ready: z.array(digest).max(279).optional(),
          previews: z.string().max(3666).optional(),
        }),
      ),
      boardPreview: archiveMethod(
        "boardPreview",
        "Read one verified public board thumbnail part.",
        "read",
        z.strictObject(sourcePart),
        z.strictObject({ ...reply, bytes: archiveBytes.optional() }),
      ),
      archivePart: archiveMethod(
        "archivePart",
        "Read a checked part of a complete public archive image.",
        "read",
        z.strictObject(sourcePart),
        z.strictObject({ ...reply, bytes: archiveBytes.optional() }),
      ),
      installArchivePart: archiveMethod(
        "installArchivePart",
        "Restore an exact version of a published archive image as owner.",
        "write",
        z.strictObject({ ...sourcePart, bytes: archiveBytes }),
        status,
      ),
      readCuration: curationMethod(false),
      saveCuration: curationMethod(true),
      readReactions: reactionMethod(false),
      saveReaction: reactionMethod(true),
      loadShelf: method(
        "loadShelf",
        "Open the current member’s saved shortlist and version.",
        "read",
        empty,
        z.strictObject({
          ...reply,
          version: version.optional(),
          records: records.optional(),
        }),
      ),
    },
  });
}

export const appBackend = {
  get methods() { cached ??= buildBackend(); return cached.methods; },
  get gills() { cached ??= buildBackend(); return cached.gills; },
  get sync() { cached ??= buildBackend(); return cached.sync; },
  get toolFamily() { cached ??= buildBackend(); return cached.toolFamily; },
  get events() { cached ??= buildBackend(); return cached.events; },
};
