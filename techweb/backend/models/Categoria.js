import {Datatypes} from "sequelize";

export function createModel(database) {
    database.define("Catagoria", {
        nome:{
            type: Datatypes.STRING,
            primaryKey: true
        }
    })
}