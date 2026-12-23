import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Notifiche", { //preset di notifiche
        id_notifica: {
            type: DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement: true
        },
        id_utente: {
            type: DataTypes.INTEGER,
            allownull: false
        },
        testo: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        data_ora: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }
    })
}