import {Datatypes} from "sequelize";

export function createModel(database){
    database.define("Progresso_obiettivo", {
        id_partecipazione:{
            type: Datatypes.INTEGER,
            primaryKey: true
        },
        id_obiettivo:{
            type: Datatypes.INTEGER,
            primaryKey: true
        },
        completato:{
            type: Datatypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        prova_testo:{
            type: Datatypes.STRING,
        },
        prova_foto:{
            type: Datatypes.STRING,
        },
        data_completamento:{
            type: Datatypes.DATE
        }
    })
}