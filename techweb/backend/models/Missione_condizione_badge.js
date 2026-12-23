import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Missione_condizione_badge", {
        id_missione: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull:false
        },
        id_badge: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull:false
        },
    })
}