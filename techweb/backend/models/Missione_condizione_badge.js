import {DataTypes} from "sequelize";

export function createModel(database){
    database.define("Missione_Condizione_Badge", {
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