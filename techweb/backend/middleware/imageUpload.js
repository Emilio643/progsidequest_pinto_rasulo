import multer from 'multer';
import path from 'path';
import { fileURLToPath } from "node:url";

//TODO aggiungere controller e route per visualizzazione di immagini



const currentDir = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(currentDir, "..", "images");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    //gli assegna nome casuale e "unico"
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
    //filtra in modo da accettare solo file con mime di tipo image per consentire il caricamento solo di immagini
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb({ status: 400, message: 'Sono consentiti solo file immagine' }, false);
  }
};

export const uploadImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
