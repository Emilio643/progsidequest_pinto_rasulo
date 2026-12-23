import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Obiettivi", {
        id_obiettivo: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        id_missione: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        nome: {
            type: DataTypes.INTEGER(100),
            allowNull: false
        },
        descrizione: {
            type: DataTypes.STRING(700),
            allowNull: false
        },
        punteggio: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        richiede_testo: {
            type: DataTypes.BOOLEAN,
            allowNull: false
        },
        richiede_foto: {
            type: DataTypes.BOOLEAN,
            allowNull: false
        }
    })
}