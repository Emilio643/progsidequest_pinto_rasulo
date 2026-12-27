import { describe, expect, it } from "vitest";
import { createUser, send, Utente, tokenFor, signupBody } from "./setup.js";
describe("GET /admin/users/:page", () => {
  /*
   * Mini documentazione black-box
   * Classe: utente autenticato con is_admin=true, pagina positiva esistente.
   * Precondizioni: un admin e due utenti nel DB.
   * Input: token admin e GET /admin/users/1.
   * Output atteso: HTTP 200, lista senza password e hasMore=false.
   * Postcondizione: nessuna modifica al database.
   * Classi coperte: autorizzazione admin e pagina finale.
   */
  it("restituisce la prima pagina a un amministratore senza password", async () => {
    await createUser({ username: "admin", is_admin: true });
    await createUser({ username: "utente1" });
    const response = await send("/admin/users/1", { token: tokenFor("admin") });

    expect(response.status).toBe(200);
    expect(response.data.users).toHaveLength(2);
    expect(response.data.hasMore).toBe(false);
    expect(response.data.users.every((user) => !("password" in user))).toBe(true);
  });

  /*
   * Mini documentazione black-box
   * Classe: token valido di utente con is_admin=false.
   * Precondizioni: account normale presente.
   * Input: GET pagina 1 con token utente normale.
   * Output atteso: HTTP 403.
   * Postcondizione: nessun dato utente è restituito.
   * Classi coperte: utente autenticato ma privo del ruolo admin.
   */
  it("nega l'elenco a un utente non amministratore", async () => {
    await createUser({ username: "utente1" });
    const response = await send("/admin/users/1", { token: tokenFor("utente1") });

    expect(response.status).toBe(403);
  });

  /*
   * Mini documentazione black-box
   * Classe: richiesta senza token oppure con token JWT malformato.
   * Precondizioni: esiste un account admin.
   * Input: richiesta senza Authorization.
   * Output atteso: HTTP 403.
   * Postcondizione: elenco non accessibile.
   * Classi coperte: accesso anonimo (il token malformato usa lo stesso esito).
   */
  it("nega l'elenco senza token", async () => {
    await createUser({ username: "admin", is_admin: true });
    const response = await send("/admin/users/1");

    expect(response.status).toBe(403);
  });

  /*
   * Mini documentazione black-box
   * Classe: header bearer presente ma token JWT invalido.
   * Precondizioni: account admin presente.
   * Input: Authorization: Bearer token-non-valido.
   * Output atteso: HTTP 403.
   * Postcondizione: elenco utenti non restituito.
   * Classi coperte: token malformato o firma non valida.
   */
  it("nega l'elenco con un token non valido", async () => {
    await createUser({ username: "admin", is_admin: true });
    const response = await send("/admin/users/1", { token: "token-non-valido" });

    expect(response.status).toBe(403);
  });

  /*
   * Mini documentazione black-box
   * Classe: pagina non numerica, nulla, negativa o frazionaria.
   * Precondizioni: token admin valido.
   * Input: path /admin/users/abc (rappresentante della classe non intera).
   * Output atteso: HTTP 400.
   * Postcondizione: nessuna query paginata valida viene eseguita.
   * Classi coperte: numero non intero/non numerico; i casi 0 e frazionario
   * sono coperti dalla stessa condizione `Number.isInteger(page) || page < 1`.
   */
  it("rifiuta un parametro pagina non numerico", async () => {
    await createUser({ username: "admin", is_admin: true });
    const response = await send("/admin/users/abc", { token: tokenFor("admin") });

    expect(response.status).toBe(400);
    expect(response.data.message).toMatch(/pagina non valido/i);
  });

  /*
   * Mini documentazione black-box
   * Classe: parametro numerico non intero.
   * Precondizioni: token admin valido.
   * Input: pagina 1.5.
   * Output atteso: HTTP 400.
   * Postcondizione: nessuna query di pagina è eseguita.
   * Classi coperte: pagina frazionaria.
   */
  it("rifiuta una pagina frazionaria", async () => {
    await createUser({ username: "admin", is_admin: true });
    const response = await send("/admin/users/1.5", { token: tokenFor("admin") });

    expect(response.status).toBe(400);
  });

  /*
   * Mini documentazione black-box
   * Classe: numero intero valido ma minore di 1.
   * Precondizioni: token admin valido.
   * Input: pagina 0.
   * Output atteso: HTTP 400.
   * Postcondizione: nessun elenco restituito.
   * Classi coperte: limite inferiore non valido.
   */
  it("rifiuta una pagina minore di uno", async () => {
    await createUser({ username: "admin", is_admin: true });
    const response = await send("/admin/users/0", { token: tokenFor("admin") });

    expect(response.status).toBe(400);
  });

  /*
   * Mini documentazione black-box
   * Classe: pagina positiva oltre l'ultima pagina disponibile.
   * Precondizioni: admin presente, DB con meno di 51 utenti.
   * Input: GET pagina 2.
   * Output atteso: HTTP 404.
   * Postcondizione: nessuna modifica ai dati.
   * Classi coperte: pagina vuota/non esistente.
   */
  it("restituisce 404 per una pagina senza utenti", async () => {
    await createUser({ username: "admin", is_admin: true });
    const response = await send("/admin/users/2", { token: tokenFor("admin") });

    expect(response.status).toBe(404);
  });

  /*
   * Mini documentazione black-box
   * Classe: dataset con più di 50 utenti e pagina 1.
   * Precondizioni: admin e altri 50 utenti; ordinamento per id crescente.
   * Input: GET pagina 1, poi pagina 2, sempre con token admin.
   * Output atteso: 50 record e hasMore=true sulla prima pagina; 1 record e
   * hasMore=false sulla seconda, senza password.
   * Postcondizione: i due blocchi coprono tutti i 51 record senza sovrapporsi.
   * Classi coperte: pagina piena, pagina successiva, ultimo blocco parziale.
   */
  it("paginazione: restituisce 50 utenti e riprende dalla pagina successiva", async () => {
    await createUser({ username: "admin", is_admin: true });
    for (let index = 1; index <= 50; index += 1) {
      await createUser({ username: `utente${index}` });
    }

    const first = await send("/admin/users/1", { token: tokenFor("admin") });
    const second = await send("/admin/users/2", { token: tokenFor("admin") });

    expect(first.status).toBe(200);
    expect(first.data.users).toHaveLength(50);
    expect(first.data.hasMore).toBe(true);
    expect(second.status).toBe(200);
    expect(second.data.users).toHaveLength(1);
    expect(second.data.hasMore).toBe(false);
    expect(first.data.users.at(-1).id_utente)
      .toBeLessThan(second.data.users[0].id_utente);
    expect(second.data.users[0]).not.toHaveProperty("password");
  });
});
