import { describe, expect, it } from "vitest";
import { createUser, send, Utente, tokenFor, signupBody } from "./setup.js";
describe("POST /signup", () => {
  /*
   * Mini documentazione black-box
   * Classe: tutti i campi obbligatori sono stringhe non vuote, email valida,
   * username ed email non ancora presenti.
   * Precondizioni: database senza l'utente "nuovo".
   * Input: body signupBody() completo.
   * Output atteso: HTTP 200 e JSON dell'utente creato.
   * Postcondizione: l'utente esiste e può essere recuperato dal database.
   * Classi coperte: registrazione valida, bio stringa opzionale, password non
   * inclusa nella risposta pubblica.
   */
  it("crea un utente con dati validi", async () => {
    const response = await send("/signup", { method: "POST", body: signupBody() });

    expect(response.status).toBe(200);
    expect(response.data.username).toBe("nuovo");
    expect(response.data).not.toHaveProperty("password");
    expect(await Utente.findOne({ where: { username: "nuovo" } })).not.toBeNull();
  });

  /*
   * Mini documentazione black-box
   * Classe: campo opzionale bio assente; tutti i campi obbligatori sono validi.
   * Precondizioni: database senza l'utente "nuovo".
   * Input: body signup senza proprietà bio.
   * Output atteso: HTTP 200.
   * Postcondizione: account creato con bio nulla/assente.
   * Classi coperte: bio opzionale omessa.
   */
  it("accetta la registrazione senza il campo bio opzionale", async () => {
    const body = signupBody();
    delete body.bio;
    const response = await send("/signup", { method: "POST", body });

    expect(response.status).toBe(200);
    expect(await Utente.findOne({ where: { username: "nuovo" } })).not.toBeNull();
  });

  /*
   * Mini documentazione black-box
   * Classe: password con meno di 8 caratteri.
   * Precondizioni: database senza l'utente "nuovo".
   * Input: body valido con password di 7 caratteri.
   * Output atteso: HTTP 400.
   * Postcondizione: nessun account creato.
   * Classi coperte: password sotto la lunghezza minima.
   */
  it("rifiuta una password di meno di 8 caratteri", async () => {
    const response = await send("/signup", {
      method: "POST",
      body: signupBody({ password: "corta7!" })
    });

    expect(response.status).toBe(400);
    expect(await Utente.count()).toBe(0);
  });

  /*
   * Mini documentazione black-box
   * Classe: campo obbligatorio omesso.
   * Precondizioni: database vuoto.
   * Input: body signup privo di username, con gli altri dati validi.
   * Output atteso: HTTP 400.
   * Postcondizione: nessun account creato.
   * Classi coperte: campo obbligatorio mancante.
   */
  it("rifiuta la registrazione senza username", async () => {
    const body = signupBody();
    delete body.username;
    const response = await send("/signup", { method: "POST", body });

    expect(response.status).toBe(400);
    expect(await Utente.count()).toBe(0);
  });

  /*
   * Mini documentazione black-box
   * Classe: almeno un campo obbligatorio è mancante oppure non è una stringa.
   * Precondizioni: database senza l'utente "nuovo".
   * Input: username numerico nel body; gli altri campi sono validi.
   * Output atteso: HTTP 400 con descrizione di input non valido.
   * Postcondizione: nessun utente viene creato.
   * Classi coperte: tipo errato per un campo obbligatorio; registrazione rifiutata.
   */
  it("rifiuta un campo obbligatorio di tipo non stringa", async () => {
    const response = await send("/signup", {
      method: "POST",
      body: signupBody({ username: 42 })
    });

    expect(response.status).toBe(400);
    expect(await Utente.count()).toBe(0);
  });

  /*
   * Mini documentazione black-box
   * Classe: campo opzionale presente ma non stringa.
   * Precondizioni: database senza l'utente "nuovo".
   * Input: bio numerica, con gli altri dati di registrazione validi.
   * Output atteso: HTTP 400.
   * Postcondizione: nessun utente viene creato.
   * Classi coperte: bio opzionale con tipo non ammesso.
   */
  it("rifiuta una bio non stringa in registrazione", async () => {
    const response = await send("/signup", {
      method: "POST",
      body: signupBody({ bio: 12 })
    });

    expect(response.status).toBe(400);
    expect(await Utente.count()).toBe(0);
  });

  /*
   * Mini documentazione black-box
   * Classe: username già presente (violazione del vincolo unique).
   * Precondizioni: esiste già "nuovo".
   * Input: registrazione valida con lo stesso username.
   * Output atteso: HTTP 409.
   * Postcondizione: resta un solo utente con quello username.
   * Classi coperte: username duplicato.
   */
  it("rifiuta uno username duplicato", async () => {
    await createUser({ username: "nuovo", email: "altro@example.com" });
    const response = await send("/signup", { method: "POST", body: signupBody() });

    expect(response.status).toBe(409);
    expect(await Utente.count({ where: { username: "nuovo" } })).toBe(1);
  });

  /*
   * Mini documentazione black-box
   * Classe: email già presente, username nuovo.
   * Precondizioni: esiste un utente con l'email "usata@example.com".
   * Input: body valido che riutilizza quell'email.
   * Output atteso: HTTP 409 (il router tratta entrambi i vincoli unique come conflitto).
   * Postcondizione: la registrazione non aggiunge un secondo utente.
   * Classi coperte: email duplicata.
   */
  it("rifiuta un indirizzo email già usato", async () => {
    await createUser({ username: "esistente", email: "usata@example.com" });
    const response = await send("/signup", {
      method: "POST",
      body: signupBody({ email: "usata@example.com" })
    });

    expect(response.status).toBe(409);
    expect(await Utente.count()).toBe(1);
  });

  /*
   * Mini documentazione black-box
   * Classe: campi presenti e stringhe, ma email non conforme al formato email.
   * Precondizioni: database senza l'utente "nuovo".
   * Input: email "non-email".
   * Output atteso: HTTP 422.
   * Postcondizione: nessun utente viene creato.
   * Classi coperte: errore di validazione Sequelize per email.
   */
  it("rifiuta un indirizzo email malformato", async () => {
    const response = await send("/signup", {
      method: "POST",
      body: signupBody({ email: "non-email" })
    });

    expect(response.status).toBe(422);
    expect(await Utente.count()).toBe(0);
  });
});
