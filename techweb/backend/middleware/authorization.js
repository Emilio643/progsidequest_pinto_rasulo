import { AuthenticationController } from "../controllers/AuthenticationController.js";

//  verifica che venga passato un token alla richiesta
export function enforceAuthentication(req, res, next) {
    const authHeader = req.headers['authorization']
    const token = authHeader?.split(' ')[1];
    if (!token) {
        next({ status: 403, message: "Non sei autorizzato." });
        return;
    }
    AuthenticationController.isTokenValid(token, (err, decodedToken) => {
        if (err) {
            next({ status: 403, message: "Non sei autorizzato." });
        } else {
            req.username = decodedToken.user;
            next();
        }
    });
}