import express from "express";
import morgan from "morgan"; 
import cors from "cors";
import rateLimit from "express-rate-limit";
import swaggerUI from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";
import {Categoria} from "./models/Database.js" //test


//importare i router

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
//TODO: definire le routes

//error handler
app.use( (err, req, res, next) => {
  console.log(err.stack);
  res.status(err.status || 500).json({
    code: err.status || 500,
    description: err.message || "An error occurred"
  });
});
let user = await Categoria.create({
        nome: "test"
    })

console.log(user);

app.listen(PORT);   
