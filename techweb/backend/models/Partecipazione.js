import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Partecipazione", {
        id_partecipazione:{
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        id_utente:{
            type: DataTypes.INTEGER,
            allowNull: false
        },
        id_missione:{
            type: DataTypes.INTEGER,
            allowNull: false
        },
        data_inizio:{
            type: DataTypes.DATE,
            allowNull: false
        },
        data_scadenza_timer:{
            type: DataTypes.DATE
        },
        data_fine:{
            type: DataTypes.DATE
        },
        avanzamento:{
            type: DataTypes.ENUM('in_corso', 'annullata', 'completata'),
            allowNull: false
        },
        esito:{
            type: DataTypes.ENUM('approvata', 'rifiutata')
        },
        punteggio_ottenuto:{
            type: DataTypes.INTEGER,
            allowNull: false
        }
    })
}