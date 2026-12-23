import {Datatypes} from "sequelize";

export function createModel(database){
    database.define("Partecipazione", {
        id_partecipazione:{
            type: Datatypes.INTEGER,
            primaryKey: true
        },
        id_utente:{
            type: Datatypes.INTEGER,
            allowNull: false
        },
        id_missione:{
            type: Datatypes.INTEGER,
            allowNull: false
        },
        data_inizio:{
            type: Datatypes.DATE,
            allowNull: false
        },
        data_scadenza_timer:{
            type: Datatypes.DATE
        },
        data_fine:{
            type: Datatypes.DATE
        },
        avanzamento:{
            type: Datatypes.ENUM('in_corso', 'annullata', 'completata'),
            allowNull: false
        },
        esito:{
            type: Datatypes.ENUM('approvata', 'rifiutata')
        },
        punteggio_ottenuto:{
            type: Datatypes.INTEGER,
            allowNull: false
        }
    })
}