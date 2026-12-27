import {Utente} from "../models/Database.js";
import { isNonEmptyString } from "../utils/validation.js";

export class UserInfoController{
    static async retrieveInfos(username){
        if(isNonEmptyString(username) && username.trim()){
            let infos = await Utente.findOne({
                attributes: ["email", "nome", "cognome", "bio", "avatar", "punti"],
                where: {username: username}
            });

            if(infos){
                return infos.toJSON();
            }
            else {
                const err = new Error("Utente inesistente.");
                err.status = 404;
                throw err;
            }
        }
        else{
            const err = new Error("Username non valido.");
            err.status = 400;
            throw err;        
        }

    }
}
