import { DataTypes } from "sequelize";

export function createModel(database){
    database.define("Badge", {
        id_badge: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nome: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        descrizione: {
            type: DataTypes.STRING(300),
            allowNull: false,
        },
        foto: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        moltiplicatore: {
            type: DataTypes.INTEGER,
            allowNull: false,
        }
    })
}