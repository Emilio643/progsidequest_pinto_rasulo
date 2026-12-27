import express from "express";
import { ModifyUserInfoController } from "../controllers/ModifyUserInfoController.js";
import { enforceAuthentication } from "../middleware/authorization.js";

export const updateInfoRouter = express.Router();

updateInfoRouter.post("/updateInfos", enforceAuthentication, async (req, res, next) => {
  ModifyUserInfoController.changeInfos(req).then((response) =>{
    res.status(200).json({message: response});
  }).catch((err) =>{
     
    if(err.name === "SequelizeUniqueConstraintError"){
        return next({status: 409, message: "L'email inserita è già in uso, riprova."});
    }
    if(err.name === "SequelizeValidationError"){
        return next({status: 422, message: "L'email inserita non è valida, riprova."});
    }
    return next({status: 422, message: err.message});
    
  })
});


updateInfoRouter.post("/updatePassword", enforceAuthentication, async (req, res, next) => {
  ModifyUserInfoController.changePassword(req).then((response) =>{
    res.status(200).json({message: response});
  }).catch((err) =>{
        return next({status: 422, message: err.message}); 
    })
});