import express from "express";
import { AuthenticationController } from "../controllers/AuthenticationController.js";
import { uploadImage } from "../middleware/imageUpload.js";


export const authenticationRouter = express.Router();

authenticationRouter.post("/login", async (req, res) => {
  let isAuthenticated = await AuthenticationController.checkCredentials(req);
  if (isAuthenticated.status) {
    res.status(isAuthenticated.code);
    res.json(AuthenticationController.issueToken(req.body.username));
  } else {
    res.status(isAuthenticated.code);
    if(isAuthenticated.code === 401)
      res.json({ error: "Credenziali non valide, riprova." });
    else
      res.json({ error: "L'utente è stato bannato." });
  }
});

authenticationRouter.post("/signup", uploadImage.single("image"), (req, res, next) => {
  AuthenticationController.saveUser(req, res).then((user) => {
    const userResponse = {
    id_utente: user.id_utente,
    username: user.username,
    email: user.email,
    nome: user.nome,
    cognome: user.cognome,
    bio: user.bio,
    avatar: user.avatar
  };
  res.status(200).json(userResponse);
  
  }).catch((err) => {
    if (err.name === "SequelizeUniqueConstraintError") {
      next({ status: 409, message: "Questo username non può essere usato, inseriscine un altro." });
    }
    else if (err.name === "SequelizeValidationError") {
      next({ status: 422, message: "I dati inseriti non sono validi." });
    }
    else if (err.message) {
      next({ status: 400, message: err.message });
    }
    else{
      next({ status: 500, message: "Errore interno, riprova più tardi." });
    }
  })
});

