import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Utente_badge", {
        id_utente:{
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        id_badge:{
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        data_ottenimento:{
            type: DataTypes.DATE,
            allowNull: false
        }
    })
}