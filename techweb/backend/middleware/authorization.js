import { AuthenticationController } from "../controllers/AuthenticationController.js";

//verifica che venga passato un token alla richiesta
export async function enforceAuthentication(req, res, next) {
    const authHeader = req.headers['authorization']
    const token = authHeader?.split(' ')[1];
    if (!token) {
        next({ status: 403, message: "Non sei autorizzato." });
        return;
    }
    AuthenticationController.isTokenValid(token, async (err, decodedToken) => {
        if (err) {
            return next({ status: 403, message: "Non sei autorizzato." });
        }

        req.username = decodedToken.user;

        try { //controllo ban
            const banned = await AuthenticationController.checkBan(req.username);

            if (banned) {
                return next({ status: 403, message: "L'utente è bannato." });
            }
            return next();
        } catch (error) {
            return next(error);
        }
    });
}