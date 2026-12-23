import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Progresso_obiettivo", {
        id_partecipazione:{
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        id_obiettivo:{
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        completato:{
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        prova_testo:{
            type: DataTypes.STRING,
        },
        prova_foto:{
            type: DataTypes.STRING,
        },
        data_completamento:{
            type: DataTypes.DATE
        }
    })
}