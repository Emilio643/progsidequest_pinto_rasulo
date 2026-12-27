import express from "express";
import { enforceAuthentication } from "../middleware/authorization.js";
import { UserInfoController } from "../controllers/UserInfoController.js";

export const userRouter = express.Router();

userRouter.get("/getInfos", enforceAuthentication, async (req,res,next)=>{
    try{
        const infos = await UserInfoController.retrieveInfos(req.username);
        res.status(200).json(infos);
    }
    catch(err){
        return next({status: err.status, message: err.message});
    }
});
