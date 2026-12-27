import { AdminController } from "../controllers/AdminController.js"

export async function isAdmin(req, res, next){
    try{
        const isAdmin = await AdminController.checkAdmin(req.username);
        if(isAdmin){
            next();
        }
        else{
            next({ status: 403, message: "Non sei autorizzato." });
            return;
        }
    }
    catch(err){
        return next({status: 500, message: "Errore nella verifica dei permessi."});
    }
}