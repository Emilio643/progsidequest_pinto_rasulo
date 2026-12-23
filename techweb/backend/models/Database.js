import { Sequelize } from "sequelize";
import 'dotenv/config.js';
import { createModel as createCategoria } from "./Categoria.js";
import { createModel as createUtente } from "./Utente.js";
import { createModel as createBadge } from "./Badge.js";
import { createModel as createMissioni } from "./Missioni.js";
import { createModel as createNotifiche } from "./Notifiche.js";
import { createModel as createObiettivi } from "./Obiettivi.js";
import { createModel as createPartecipazione } from "./Partecipazione.js";
import { createModel as createUtenteBadge } from "./Utente_badge.js";
import { createModel as createProgressoObiettivo } from "./Progresso_obiettivo.js";
import { createModel as createMissioneCondizioneBadge } from "./Missione_condizione_badge.js";


export const database = new Sequelize(process.env.DB_CONNECTION_URI, {
    dialect: process.env.DIALECT,
    define: {
        freezeTableName: true
    }
});

createCategoria(database);
createUtente(database);
createBadge(database);
createMissioni(database);
createNotifiche(database);
createObiettivi(database);
createPartecipazione(database);
createUtenteBadge(database);
createProgressoObiettivo(database);
createMissioneCondizioneBadge(database);

export const {
  Categoria,
  Utente,
  Badge,
  Missioni,
  Notifiche,
  Obiettivi,
  Partecipazione,
  Utente_badge,
  Progresso_obiettivo,
  Missione_condizione_badge
} = database.models;

// CATEGORIA (1) -> (0..N) MISSIONI
Categoria.hasMany(Missioni, {
  foreignKey: "categoria_nome",
  sourceKey: "nome",
  as: "missioni",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE"
});
Missioni.belongsTo(Categoria, {
  foreignKey: "categoria_nome",
  targetKey: "nome",
  as: "categoria"
});

// UTENTE (1) -> (0..N) MISSIONI (autore)
Utente.hasMany(Missioni, {
  foreignKey: "id_autore",
  as: "missioniCreate",
  onDelete: "CASCADE"
});
Missioni.belongsTo(Utente, {
  foreignKey: "id_autore",
  as: "autore"
});

// UTENTE (1) -> (0..N) NOTIFICHE
Utente.hasMany(Notifiche, {
  foreignKey: "id_utente",
  as: "notifiche",
  onDelete: "CASCADE"
});
Notifiche.belongsTo(Utente, {
  foreignKey: "id_utente",
  as: "utente"
});

// MISSIONI (1) -> (1..N) OBIETTIVI
Missioni.hasMany(Obiettivi, {
  foreignKey: "id_missione",
  as: "obiettivi",
  onDelete: "CASCADE"
});
Obiettivi.belongsTo(Missioni, {
  foreignKey: "id_missione",
  as: "missione"
});

// UTENTE (1) -> (0..N) PARTECIPAZIONE
Utente.hasMany(Partecipazione, {
  foreignKey: "id_utente",
  as: "partecipazioni",
  onDelete: "CASCADE"
});
Partecipazione.belongsTo(Utente, {
  foreignKey: "id_utente",
  as: "utente"
});

// MISSIONI (1) -> (0..N) PARTECIPAZIONE
Missioni.hasMany(Partecipazione, {
  foreignKey: "id_missione",
  as: "partecipazioni",
  onDelete: "CASCADE"
});
Partecipazione.belongsTo(Missioni, {
  foreignKey: "id_missione",
  as: "missione"
});

// 4. Associazioni N:M

// UTENTE <-> BADGE tramite UTENTE_BADGE
Utente.belongsToMany(Badge, {
  through: Utente_badge,
  foreignKey: "id_utente",
  otherKey: "id_badge",
  as: "badge"
});
Badge.belongsToMany(Utente, {
  through: Utente_badge,
  foreignKey: "id_badge",
  otherKey: "id_utente",
  as: "utenti"
});
Utente.hasMany(Utente_badge, {
  foreignKey: "id_utente",
  as: "badgePosseduti",
  onDelete: "CASCADE"
});
Utente_badge.belongsTo(Utente, { foreignKey: "id_utente", as: "utente" });
Badge.hasMany(Utente_badge, {
  foreignKey: "id_badge",
  as: "assegnazioni",
  onDelete: "CASCADE"
});
Utente_badge.belongsTo(Badge, { foreignKey: "id_badge", as: "badge" });

// PARTECIPAZIONE <-> OBIETTIVI tramite PROGRESSO_OBIETTIVO
Partecipazione.belongsToMany(Obiettivi, {
  through: Progresso_obiettivo,
  foreignKey: "id_partecipazione",
  otherKey: "id_obiettivo",
  as: "obiettiviSvolti"
});
Obiettivi.belongsToMany(Partecipazione, {
  through: Progresso_obiettivo,
  foreignKey: "id_obiettivo",
  otherKey: "id_partecipazione",
  as: "partecipazioni"
});
Partecipazione.hasMany(Progresso_obiettivo, {
  foreignKey: "id_partecipazione",
  as: "progressi",
  onDelete: "CASCADE"
});
Progresso_obiettivo.belongsTo(Partecipazione, {
  foreignKey: "id_partecipazione",
  as: "partecipazione"
});
Obiettivi.hasMany(Progresso_obiettivo, {
  foreignKey: "id_obiettivo",
  as: "progressi",
  onDelete: "CASCADE"
});
Progresso_obiettivo.belongsTo(Obiettivi, { foreignKey: "id_obiettivo", as: "obiettivo" });

// MISSIONI <-> BADGE tramite MISSIONE_CONDIZIONE_BADGE
Missioni.belongsToMany(Badge, {
  through: Missione_condizione_badge,
  foreignKey: "id_missione",
  otherKey: "id_badge",
  as: "badgeRichiesti"
});
Badge.belongsToMany(Missioni, {
  through: Missione_condizione_badge,
  foreignKey: "id_badge",
  otherKey: "id_missione",
  as: "missioniCheLoRichiedono"
});
Missioni.hasMany(Missione_condizione_badge, {
  foreignKey: "id_missione",
  as: "condizioniBadge",
  onDelete: "CASCADE"
});
Missione_condizione_badge.belongsTo(Missioni, {
  foreignKey: "id_missione",
  as: "missione"
});
Badge.hasMany(Missione_condizione_badge, {
  foreignKey: "id_badge",
  as: "condizioniMissioni",
  onDelete: "CASCADE"
});
Missione_condizione_badge.belongsTo(Badge, { foreignKey: "id_badge", as: "badge" });


await database.sync().then( () =>{
    console.log("DB sincronizzato");
}).catch(err => {
    console.error("Errore nella sinconizzazione del DB: " + err.message);
})