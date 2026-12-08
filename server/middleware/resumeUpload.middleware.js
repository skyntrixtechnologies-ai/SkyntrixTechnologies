import fs from "fs";
import ApiError from "../utils/ApiError.js";

// Removes the temporary upload once the response is sent, and rejects files that
// only claim to be PDFs.
export const checkResume = (req, res, next) => {
  if (!req.file) return next();
  const { path } = req.file;
  res.once("close", () => fs.rm(path, { force: true }, () => {}));
  const header = Buffer.alloc(5);
  const fd = fs.openSync(path, "r");
  try {
    fs.readSync(fd, header, 0, 5, 0);
  } finally {
    fs.closeSync(fd);
  }
  return header.toString() === "%PDF-" ? next() : next(ApiError.badRequest("Only PDF resumes are allowed."));
};
