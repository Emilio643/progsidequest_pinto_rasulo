import { enforceAuthentication } from "../middleware/authorization.js";
import { isAdmin } from "../middleware/verifyAdmin.js";
import { AdminController } from "../controllers/AdminController.js";
import express from "express";


export const adminRouter = express.Router();

adminRouter.get("/admin/users/:page", enforceAuthentication, isAdmin, async (req, res, next) => {
    const page = Number(req.params.page);

    if(!Number.isInteger(page) || page < 1){
        return res.status(400).json({message: "Numero di pagina non valido."});
    }

    try{
        let result = await AdminController.viewAllUsers(page);
        if(result.users.length === 0){
            return res.status(404).json({message: "Pagina senza utenti."})
        }
        else{
            return res.status(200).json(result);
        }
    }
    catch(err){
        return next(err);
    }
});
