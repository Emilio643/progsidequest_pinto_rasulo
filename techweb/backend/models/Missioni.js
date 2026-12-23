import {Datatypes} from "sequelize";

export function createModel(database){
    database.define("Missioni",{
        id_missione:{
            type: Datatypes.INTEGER,
            primaryKey: true
        },
        id_autore:{
            type: Datatypes.INTEGER,
            allowNull: false
        },
        categoria_nome:{
            type: Datatypes.STRING,
            allowNull: false
        },
        titolo:{
            type: Datatypes.STRING,
            allowNull: false
        },
        descrizione:{
            type: Datatypes.STRING,
            allowNull: false
        },
        copertina:{
            type: Datatypes.STRING
        },
        coordinate_luogo:{
            type: Datatypes.STRING
        },
        raggio_coordinata_km:{
            type: Datatypes.INTEGER
        },
        modalita:{
            type: Datatypes.ENUM('normale', 'segreta a tempo'),
            allowNull: false
        },
        durata_missione:{
            type: Datatypes.INTEGER
        },
        stato:{
            type: Datatypes.ENUM('valida', 'invalida'),
            allowNull: false
        },
        data_creazione:{
            type: Datatypes.DATE,
            allowNull: false
        },
        data_scadenza:{
            type: Datatypes.DATE,
            allowNull: false
        }
    })
}