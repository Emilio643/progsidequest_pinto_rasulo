import {Utente} from "../models/Database.js";
import Jwt from "jsonwebtoken";
import argon2 from "argon2";
import { isNonEmptyString, isOptionalString } from "../utils/validation.js";

export class AuthenticationController{
    static async checkCredentials(req){
        if(isNonEmptyString(req.body?.username) && isNonEmptyString(req.body?.password)){
            
            const user = await Utente.findOne({
                where: { username: req.body.username }
            });
            return user !== null && await argon2.verify(user.password, req.body.password);
        }
        else{return false;}
    }

    static async saveUser(req){
    
        if(
            isNonEmptyString(req.body?.username) &&
            isNonEmptyString(req.body?.password) &&
            isNonEmptyString(req.body?.email) &&
            isNonEmptyString(req.body?.nome) &&
            isNonEmptyString(req.body?.cognome) &&
            isOptionalString(req.body?.bio)
        ){
            const passwordHash = await argon2.hash(req.body.password);
            let user = new Utente({
                username: req.body.username,
                email: req.body.email, 
                password: passwordHash,
                nome: req.body.nome,
                cognome: req.body.cognome,
                bio: req.body.bio,
                /* se l'utente carica un immagine di profilo all'invio verrà salvata nella cartella
                 * images, altrimenti quella di default è selezionata */ 
                avatar: typeof req.file?.filename === "string" && req.file.filename.trim()
                    ? req.file.filename.trim()
                    : "base_user.png",
                punti: 0,
                is_admin: false,
                is_banned: false
            });
            return user.save(); 
        }
        else{
            throw new Error("Compila correttamente tutti i campi obbligatori.");
        }
    }

    static issueToken(username){
        return Jwt.sign({user: username}, process.env.TOKEN_SECRET, {expiresIn: `${24*60*60}s`});
    }

    static isTokenValid(token, callback){
        Jwt.verify(token, process.env.TOKEN_SECRET, callback);
    }
}
