import {Utente} from "../models/Database.js";
import { isNonEmptyString, isOptionalString } from "../utils/validation.js";
import argon2 from "argon2";

export class ModifyUserInfoController{
    static async changeInfos(req){
        if(
            isNonEmptyString(req.body?.email) &&
            isNonEmptyString(req.body?.nome) &&
            isNonEmptyString(req.body?.cognome) &&
            isOptionalString(req.body?.bio)
        ){
            await Utente.update(
                {email: req.body.email, nome: req.body.nome, cognome: req.body.cognome, bio: req.body.bio},
                {where: {username: req.username}}
            );
            return "Le informazioni sono state aggiornate.";
        }
        else{ 
            throw new Error("Alcuni campi sono vuoti, riempili");
        }
    }

    static async changePassword(req){
        if(isNonEmptyString(req.body?.password) && req.body.password.trim().length >= 8){
            
            let hashedPassword = await argon2.hash(req.body.password);
            await Utente.update(
                {password: hashedPassword},
                {where: {username: req.username}}
            );
            return "La password è stata aggiornata.";
        }
        else{ 
            throw new Error("Password non valida oppure troppo corta (minimo 8 caratteri).");
        }
    }

}
