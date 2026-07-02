import multer from "multer";
import path from "path";
import fs from "fs";
import { randomBytes } from "crypto";
import { env } from "../config/env";

const UPLOAD_DIR = path.resolve(env.BASE_DIR, env.UPLOAD_DIR);
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_DOC_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.ms-excel",
];

function getStorage(entityPath: string) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.resolve(UPLOAD_DIR, entityPath);
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      const name = `${randomBytes(16).toString("hex")}${ext}`;
      cb(null, name);
    },
  });
}

export const photoUpload = multer({
  storage: getStorage("photos"),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      cb(new Error("Tipo de imagem não permitido. Use JPG, PNG ou WebP."));
      return;
    }
    cb(null, true);
  },
});

export const documentUpload = multer({
  storage: getStorage("documents"),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    const allAllowed = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOC_TYPES];
    if (!allAllowed.includes(file.mimetype)) {
      cb(new Error("Tipo de arquivo não permitido."));
      return;
    }
    cb(null, true);
  },
});

export const getUploadPath = (tenantId: string, entity: string) => {
  return path.resolve(UPLOAD_DIR, entity, tenantId);
};