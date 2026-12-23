import {DataTypes} from "sequelize";

export function createModel(database) {
    database.define("Categoria", {
        nome:{
            type: DataTypes.STRING,
            primaryKey: true
        }
    })
}