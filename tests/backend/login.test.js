import { describe, expect, it } from "vitest";
import { createUser, send, Utente, tokenFor, signupBody } from "./setup.js";
describe("POST /login", () => {
  /*
   * Mini documentazione black-box
   * Classe: username esistente e password corretta.
   * Precondizioni: utente creato con password "password123".
   * Input: username e password corretti.
   * Output atteso: HTTP 200 e token JWT non vuoto.
   * Postcondizione: nessuna modifica ai dati persistenti.
   * Classi coperte: autenticazione riuscita.
   */
  it("restituisce un token con credenziali valide", async () => {
    await createUser();
    const response = await send("/login", {
      method: "POST",
      body: { username: "utente1", password: "password123" }
    });

    expect(response.status).toBe(200);
    expect(typeof response.data).toBe("string");
    expect(response.data.length).toBeGreaterThan(0);
  });

  /*
   * Mini documentazione black-box
   * Classe: username esistente, password errata.
   * Precondizioni: esiste "utente1" con password "password123".
   * Input: password differente.
   * Output atteso: HTTP 401 e messaggio di credenziali non valide.
   * Postcondizione: nessuna modifica ai dati persistenti.
   * Classi coperte: credenziali errate.
   */
  it("rifiuta una password errata", async () => {
    await createUser();
    const response = await send("/login", {
      method: "POST",
      body: { username: "utente1", password: "password-sbagliata" }
    });

    expect(response.status).toBe(401);
    expect(response.data.error).toMatch(/Credenziali non valide/);
  });

  /*
   * Mini documentazione black-box
   * Classe: username non esistente.
   * Precondizioni: database vuoto.
   * Input: coppia username/password sintatticamente valida ma sconosciuta.
   * Output atteso: HTTP 401.
   * Postcondizione: nessun utente viene creato.
   * Classi coperte: account inesistente.
   */
  it("rifiuta un username inesistente", async () => {
    const response = await send("/login", {
      method: "POST",
      body: { username: "inesistente", password: "password123" }
    });

    expect(response.status).toBe(401);
  });

  it("rifiuta il login di un utente bannato", async () => {
    const user = await createUser();
    await user.update({ is_banned: true });

    const response = await send("/login", {
      method: "POST",
      body: { username: "utente1", password: "password123" }
    });

    expect(response.status).toBe(403);
    expect(response.data.error).toMatch(/bannato/i);
  });

  /*
   * Mini documentazione black-box
   * Classe: username mancante o di tipo errato.
   * Precondizioni: database con un utente valido.
   * Input: username numerico.
   * Output atteso: HTTP 401, senza errore runtime.
   * Postcondizione: dati invariati.
   * Classi coperte: richiesta login con tipo non stringa.
   */
  it("rifiuta credenziali con username non stringa", async () => {
    await createUser();
    const response = await send("/login", {
      method: "POST",
      body: { username: 42, password: "password123" }
    });

    expect(response.status).toBe(401);
  });

  /*
   * Mini documentazione black-box
   * Classe: password obbligatoria omessa.
   * Precondizioni: utente valido presente.
   * Input: username valido senza password.
   * Output atteso: HTTP 401.
   * Postcondizione: nessuna modifica persistente.
   * Classi coperte: credenziale obbligatoria mancante.
   */
  it("rifiuta il login senza password", async () => {
    await createUser();
    const response = await send("/login", {
      method: "POST",
      body: { username: "utente1" }
    });

    expect(response.status).toBe(401);
  });
});
