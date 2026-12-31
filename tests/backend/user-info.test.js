import { describe, expect, it, vi } from "vitest";
import { createUser, send, tokenFor, Utente } from "./setup.js";

describe("GET /getInfos", () => {
  /*
   * Mini documentazione black-box
   * Classe: token valido che identifica un utente presente.
   * Precondizioni: profilo utente salvato nel DB.
   * Input: GET /getInfos con bearer token dell'utente.
   * Output atteso: HTTP 200 con i campi profilo previsti e senza password.
   * Postcondizione: DB invariato.
   * Classi coperte: username del token valido; utente esistente.
   */
  it("restituisce le informazioni del proprietario del token", async () => {
    await createUser({ username: "utente1" });
    const response = await send("/getInfos", { token: tokenFor("utente1") });

    expect(response.status).toBe(200);
    expect(response.data).toMatchObject({
      email: "utente1@example.com",
      nome: "Nome",
      cognome: "Cognome",
      bio: "Bio iniziale",
      avatar: "base_user.png",
      punti: 0
    });
    expect(response.data).not.toHaveProperty("password");
  });

  it("nega un token valido se il proprietario è stato bannato", async () => {
    const user = await createUser({ username: "utente1" });
    const token = tokenFor("utente1");
    await user.update({ is_banned: true });

    const response = await send("/getInfos", { token });

    expect(response.status).toBe(403);
    expect(response.data.description).toMatch(/bannato/i);
  });

  it("nega la richiesta se la verifica del ban fallisce", async () => {
    await createUser({ username: "utente1" });
    const findOne = vi.spyOn(Utente, "findOne").mockRejectedValueOnce(new Error("DB unavailable"));
    try {
      const response = await send("/getInfos", { token: tokenFor("utente1") });
      expect(response.status).toBe(500);
    } finally {
      findOne.mockRestore();
    }
  });

  /*
   * Mini documentazione black-box
   * Classe: header Authorization assente.
   * Precondizioni: esiste un utente, ma il client non invia il token.
   * Input: GET /getInfos senza Authorization.
   * Output atteso: HTTP 403.
   * Postcondizione: nessun dato profilo restituito.
   * Classi coperte: token mancante.
   */
  it("nega la richiesta senza token", async () => {
    await createUser({ username: "utente1" });
    const response = await send("/getInfos");

    expect(response.status).toBe(403);
  });

  /*
   * Mini documentazione black-box
   * Classe: bearer presente ma non è un JWT valido.
   * Precondizioni: nessuna, la firma viene verificata prima della query utente.
   * Input: GET /getInfos con token malformato.
   * Output atteso: HTTP 403.
   * Postcondizione: nessun dato profilo restituito.
   * Classi coperte: token non valido.
   */
  it("nega la richiesta con token non valido", async () => {
    const response = await send("/getInfos", { token: "token-non-valido" });

    expect(response.status).toBe(403);
  });

  /*
   * Mini documentazione black-box
   * Classe: token valido con username che non corrisponde a nessun utente.
   * Precondizioni: nessun utente chiamato "inesistente".
   * Input: GET /getInfos con JWT firmato per "inesistente".
   * Output atteso: HTTP 404.
   * Postcondizione: nessun dato profilo restituito.
   * Classi coperte: username valido come stringa ma account inesistente.
   */
  it("restituisce 404 se il token identifica un utente inesistente", async () => {
    const response = await send("/getInfos", { token: tokenFor("inesistente") });

    expect(response.status).toBe(404);
    expect(response.data.description).toBe("Utente inesistente.");
  });

  /*
   * Mini documentazione black-box
   * Classe: JWT valido con username vuoto.
   * Precondizioni: token firmato dal server; nessun account con username vuoto.
   * Input: GET /getInfos con tokenFor("").
   * Output atteso: HTTP 400.
   * Postcondizione: nessun dato profilo restituito.
   * Classi coperte: username presente nel token ma stringa vuota.
   */
  it("rifiuta un username vuoto nel token", async () => {
    const response = await send("/getInfos", { token: tokenFor("") });

    expect(response.status).toBe(400);
    expect(response.data.description).toBe("Username non valido.");
  });
});
