const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const ALLOWED = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
const PUBLIC_DIR = path.join(__dirname, "../public");

// Saves an express-fileupload file under public/<folder>/ with a random name.
// Returns the public URL path, e.g. "/posts/<uuid>.jpg". Throws on bad type.
// ponytail: trusts the client-sent mimetype; sniff magic bytes (file-type) if that matters.
const saveImage = async (file, folder) => {
  const ext = ALLOWED[file.mimetype];
  if (!ext) {
    const err = new Error("Only JPEG, PNG, WEBP or GIF images are allowed");
    err.statusCode = 400;
    throw err;
  }
  const dir = path.join(PUBLIC_DIR, folder);
  fs.mkdirSync(dir, { recursive: true });
  const name = crypto.randomUUID() + ext;
  await file.mv(path.join(dir, name));
  return `/${folder}/${name}`;
};

// express-fileupload gives one object for a single file and an array for several.
const asArray = (v) => (v == null ? [] : [].concat(v));

module.exports = { saveImage, asArray };
