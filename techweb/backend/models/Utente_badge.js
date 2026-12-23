import {Datatypes} from "sequelize";

export function createModel(database){
    database.define("Utente_badge", {
        id_utente:{
            type: Datatypes.INTEGER,
            primaryKey: true
        },
        id_badge:{
            type: Datatypes.INTEGER,
            primaryKey: true
        },
        data_ottenimento:{
            type: Datatypes.DATE,
            allowNull: false
        }
    })
}