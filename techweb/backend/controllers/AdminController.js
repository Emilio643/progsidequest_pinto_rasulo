import { Utente } from "../models/Database.js";
import { isNonEmptyString } from "../utils/validation.js";

export class AdminController {
  static async checkAdmin(username) {
    if (!isNonEmptyString(username)) return false;

    const utente = await Utente.findOne({
      attributes: ["is_admin"],
      where: { username }
    });

    return utente?.is_admin === true;
  }
  
  static async viewAllUsers(page = 1){ //visualizza 50 alla volta
    const limit = 50;
    const rows = await Utente.findAll({
        attributes: { exclude: ["password"] },
        order: [["id_utente", "ASC"]],
        limit: limit + 1,
        offset: (page - 1) * limit
    });

    return {
        users: rows.slice(0, limit).map(user => user.toJSON()), //trasforma ogni utente in json fino a 50 utenti
        hasMore: rows.length > limit //per sapere se ce ne sono altri
    };
  }

  //TODO: ban utenti e annullamento di tutte le eventuali missioni create
  //TODO: invalidare missioni
}