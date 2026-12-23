import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Missioni",{
        id_missione:{
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        id_autore:{
            type: DataTypes.INTEGER,
            allowNull: false
        },
        categoria_nome:{
            type: DataTypes.STRING,
            allowNull: false
        },
        titolo:{
            type: DataTypes.STRING,
            allowNull: false
        },
        descrizione:{
            type: DataTypes.STRING,
            allowNull: false
        },
        copertina:{
            type: DataTypes.STRING
        },
        coordinate_luogo:{
            type: DataTypes.STRING
        },
        raggio_coordinata_km:{
            type: DataTypes.INTEGER
        },
        modalita:{
            type: DataTypes.ENUM('normale', 'segreta a tempo'),
            allowNull: false
        },
        durata_missione:{
            type: DataTypes.INTEGER
        },
        stato:{
            type: DataTypes.ENUM('valida', 'invalida'),
            allowNull: false
        },
        data_creazione:{
            type: DataTypes.DATE,
            allowNull: false
        },
        data_scadenza:{
            type: DataTypes.DATE,
            allowNull: false
        }
    })
}