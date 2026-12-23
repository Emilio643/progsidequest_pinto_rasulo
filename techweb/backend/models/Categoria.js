import {DataTypes} from "sequelize";

export function createModel(database) {
    database.define("Catagoria", {
        nome:{
            type: DataTypes.STRING,
            primaryKey: true
        }
    })
}