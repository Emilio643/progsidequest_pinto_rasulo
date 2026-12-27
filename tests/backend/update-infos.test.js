import { describe, expect, it } from "vitest";
import { createUser, send, Utente, tokenFor, signupBody } from "./setup.js";
describe("POST /updateInfos", () => {
  /*
   * Mini documentazione black-box
   * Classe: richiesta senza bearer token.
   * Precondizioni: esiste un account; nessun token viene fornito.
   * Input: body di aggiornamento valido, header Authorization assente.
   * Output atteso: HTTP 403 secondo enforceAuthentication attuale.
   * Postcondizione: profilo invariato.
   * Classi coperte: accesso non autenticato.
   */
  it("rifiuta la modifica senza token", async () => {
    await createUser();
    const response = await send("/updateInfos", {
      method: "POST",
      body: { email: "nuova@example.com", nome: "Nuovo", cognome: "Nome" }
    });

    expect(response.status).toBe(403);
    expect((await Utente.findOne({ where: { username: "utente1" } })).email)
      .toBe("utente1@example.com");
  });

  /*
   * Mini documentazione black-box
   * Classe: utente autenticato invia tutti i campi validi.
   * Precondizioni: esiste "utente1" e il token è firmato dal server.
   * Input: email, nome, cognome e bio validi.
   * Output atteso: HTTP 200 con messaggio di successo.
   * Postcondizione: i campi del solo utente autenticato risultano aggiornati.
   * Classi coperte: aggiornamento valido; identità ricavata dal token.
   */
  it("aggiorna le informazioni dell'utente autenticato", async () => {
    await createUser();
    const response = await send("/updateInfos", {
      method: "POST",
      token: tokenFor("utente1"),
      body: {
        email: "aggiornata@example.com",
        nome: "NuovoNome",
        cognome: "NuovoCognome",
        bio: "Bio aggiornata"
      }
    });

    expect(response.status).toBe(200);
    const user = await Utente.findOne({ where: { username: "utente1" } });
    expect(user.email).toBe("aggiornata@example.com");
    expect(user.nome).toBe("NuovoNome");
    expect(user.cognome).toBe("NuovoCognome");
  });

  /*
   * Mini documentazione black-box
   * Classe: body tenta di indicare un altro username, ma il token appartiene
   * a "utente1". Il target dell'update deve provenire dal token.
   * Precondizioni: esistono "utente1" e "utente2".
   * Input: token di utente1 e body con username utente2.
   * Output atteso: HTTP 200.
   * Postcondizione: cambia utente1; utente2 resta invariato.
   * Classi coperte: tentativo di alterare l'identità nel body.
   */
  it("ignora lo username nel body e modifica solo il proprietario del token", async () => {
    await createUser({ username: "utente1" });
    await createUser({ username: "utente2" });
    const response = await send("/updateInfos", {
      method: "POST",
      token: tokenFor("utente1"),
      body: {
        username: "utente2",
        email: "proprietario@example.com",
        nome: "Proprietario",
        cognome: "Token"
      }
    });

    expect(response.status).toBe(200);
    expect((await Utente.findOne({ where: { username: "utente1" } })).email)
      .toBe("proprietario@example.com");
    expect((await Utente.findOne({ where: { username: "utente2" } })).email)
      .toBe("utente2@example.com");
  });

  /*
   * Mini documentazione black-box
   * Classe: almeno un campo obbligatorio manca o ha tipo non stringa.
   * Precondizioni: utente esistente e token valido.
   * Input: nome numerico, gli altri campi validi.
   * Output atteso: HTTP 422.
   * Postcondizione: profilo invariato.
   * Classi coperte: tipo errato nei dati di profilo.
   */
  it("rifiuta campi profilo obbligatori di tipo errato", async () => {
    await createUser();
    const response = await send("/updateInfos", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { email: "nuova@example.com", nome: 7, cognome: "Cognome" }
    });

    expect(response.status).toBe(422);
    expect((await Utente.findOne({ where: { username: "utente1" } })).email)
      .toBe("utente1@example.com");
  });

  /*
   * Mini documentazione black-box
   * Classe: campo obbligatorio email omesso.
   * Precondizioni: utente esistente e token valido.
   * Input: body senza email.
   * Output atteso: HTTP 422.
   * Postcondizione: il profilo resta invariato.
   * Classi coperte: campo obbligatorio mancante durante update.
   */
  it("rifiuta l'aggiornamento senza email", async () => {
    await createUser();
    const response = await send("/updateInfos", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { nome: "Nome", cognome: "Cognome" }
    });

    expect(response.status).toBe(422);
    expect((await Utente.findOne({ where: { username: "utente1" } })).email)
      .toBe("utente1@example.com");
  });

  /*
   * Mini documentazione black-box
   * Classe: campo opzionale bio presente con tipo diverso da stringa.
   * Precondizioni: utente esistente e token valido.
   * Input: bio numerica; gli altri campi profilo sono validi.
   * Output atteso: HTTP 422.
   * Postcondizione: email e profilo persistiti restano invariati.
   * Classi coperte: bio opzionale non valida durante update.
   */
  it("rifiuta una bio non stringa durante l'aggiornamento", async () => {
    await createUser();
    const response = await send("/updateInfos", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { email: "nuova@example.com", nome: "Nome", cognome: "Cognome", bio: 12 }
    });

    expect(response.status).toBe(422);
    expect((await Utente.findOne({ where: { username: "utente1" } })).email)
      .toBe("utente1@example.com");
  });

  /*
   * Mini documentazione black-box
   * Classe: campi tipizzati correttamente, ma email non valida.
   * Precondizioni: utente esistente e token valido.
   * Input: email malformata.
   * Output atteso: HTTP 422.
   * Postcondizione: email persistita invariata.
   * Classi coperte: validazione formato email su update.
   */
  it("rifiuta un'email malformata durante l'aggiornamento", async () => {
    await createUser();
    const response = await send("/updateInfos", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { email: "no-email", nome: "Nome", cognome: "Cognome" }
    });

    expect(response.status).toBe(422);
    expect((await Utente.findOne({ where: { username: "utente1" } })).email)
      .toBe("utente1@example.com");
  });

  /*
   * Mini documentazione black-box
   * Classe: email formalmente valida ma già assegnata a un altro utente.
   * Precondizioni: due utenti con email diverse e token del primo.
   * Input: il primo tenta di usare l'email del secondo.
   * Output atteso: HTTP 409.
   * Postcondizione: entrambi conservano le email precedenti.
   * Classi coperte: conflitto unique durante update.
   */
  it("rifiuta un'email già appartenente a un altro utente", async () => {
    await createUser({ username: "utente1" });
    await createUser({ username: "utente2" });
    const response = await send("/updateInfos", {
      method: "POST",
      token: tokenFor("utente1"),
      body: { email: "utente2@example.com", nome: "Nome", cognome: "Cognome" }
    });

    expect(response.status).toBe(409);
    expect((await Utente.findOne({ where: { username: "utente1" } })).email)
      .toBe("utente1@example.com");
  });
});
