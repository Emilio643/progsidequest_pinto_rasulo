import express from "express";
import morgan from "morgan"; 
import cors from "cors";
import rateLimit from "express-rate-limit";
import swaggerUI from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";
import { enforceAuthentication } from "./middleware/authorization.js";
import {authenticationRouter} from "./routes/authenticationRouter.js";
import { updateInfoRouter } from "./routes/updateInfoRouter.js";
import { adminRouter } from "./routes/adminRoutes.js";
import { AuthenticationController } from "./controllers/AuthenticationController.js";
import { userRouter } from "./routes/userRouter.js";


const app = express();
const PORT = process.env.PORT;

app.use(morgan('dev'));

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, //15 minuti
  limit: 100, //max 100 richieste ogni 15 minuti per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Troppe richieste, riprova più tardi."
  }
});


const allowedOrigins = [
  `http://localhost:${PORT}`, //se stesso
  process.env.FRONTEND_URL//porta del frontend (??? dovrebbe essere questa)
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(globalLimiter);

app.use(express.json());

//TODO: fare documentazioni swagger api


app.use(authenticationRouter);
app.use(updateInfoRouter);
app.use(adminRouter)
app.use(userRouter);
app.use(enforceAuthentication);


//error handler
app.use( (err, req, res, next) => {
  console.log(err.stack);
  res.status(err.status || 500).json({
    code: err.status || 500,
    description: err.message || "Si è verificato un errore, riprova."
  });
});

/*AuthenticationController.saveUser({body: {
  username: "admin",
  email: "admin@admin.it",
  password: "admin",
  nome: "mario",
  cognome: "rossi",
  bio: "Sono l'admin Mario Rossi.",
  avatar: "base_user.png",
  punti: 0,
  is_admin: true,
  is_banned: false
}})*/

app.listen(PORT);   
