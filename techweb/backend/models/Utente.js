import {DataTypes} from "sequelize";


export function createModel(database){
    database.define("Utente", {
        id_utente: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        username: {
            type: DataTypes.STRING(20),
            allowNull: false,
            unique: true
        },
        email: {
            type: DataTypes.STRING(20),
            allowNull: false,
            unique: true,
            validate: {isEmail : true} //validazione che sia un email lato backend
        },
        password:{
            type: DataTypes.STRING,
            allowNull: false,
        },
        nome: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        cognome: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        bio: {
            type: DataTypes.STRING(300),
            allowNull: true
        },
        avatar: {
            type: DataTypes.STRING(255),
            allowNull: true //è opzionale ma se non caricata viene messa una di default
        },
        punti: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        is_admin: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        is_banned: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    })
}