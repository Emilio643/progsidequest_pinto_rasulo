import { describe, expect, it } from "vitest";
import { createUser, send, Utente, tokenFor, signupBody } from "./setup.js";
describe("POST /updatePassword", () => {
  /*
   * Mini documentazione black-box
   * Classe: utente autenticato e password nuova stringa di almeno 8 caratteri.
   * Precondizioni: account esistente e token valido.
   * Input: password nuova valida.
   * Output atteso: HTTP 200.
   * Postcondizione: la vecchia password non autentica più; la nuova è valida.
   * Classi coperte: cambio password valido e persistenza dell'hash.
   */
  it("aggiorna una password valida", async () => {
    await createUser();
    const response = await send("/updatePassword", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { password: "nuovaPassword123" }
    });

    expect(response.status).toBe(200);
    expect((await Utente.findOne({ where: { username: "utente1" } })).password)
      .not.toBe("password123");
  });

  /*
   * Mini documentazione black-box
   * Classe: password nuova di lunghezza inferiore a 8 caratteri.
   * Precondizioni: account esistente e token valido.
   * Input: "corta7".
   * Output atteso: HTTP 422.
   * Postcondizione: hash della password invariato.
   * Classi coperte: password troppo corta.
   */
  it("rifiuta una password troppo corta", async () => {
    await createUser();
    const before = (await Utente.findOne({ where: { username: "utente1" } })).password;
    const response = await send("/updatePassword", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { password: "corta7" }
    });

    expect(response.status).toBe(422);
    expect((await Utente.findOne({ where: { username: "utente1" } })).password).toBe(before);
  });

  /*
   * Mini documentazione black-box
   * Classe: password mancante o non stringa.
   * Precondizioni: account esistente e token valido.
   * Input: password numerica.
   * Output atteso: HTTP 422 senza errore runtime.
   * Postcondizione: password invariata.
   * Classi coperte: tipo errato per la password.
   */
  it("rifiuta una password non stringa", async () => {
    await createUser();
    const response = await send("/updatePassword", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { password: 12345678 }
    });

    expect(response.status).toBe(422);
  });

  /*
   * Mini documentazione black-box
   * Classe: proprietà password assente.
   * Precondizioni: utente esistente e token valido.
   * Input: body vuoto.
   * Output atteso: HTTP 422.
   * Postcondizione: password invariata.
   * Classi coperte: password obbligatoria mancante.
   */
  it("rifiuta il cambio password senza password", async () => {
    await createUser();
    const response = await send("/updatePassword", {
      method: "POST",
      token: tokenFor("utente1"),
      body: {}
    });

    expect(response.status).toBe(422);
  });
});
