import express from "express";
import morgan from "morgan"; //popular logging middleware (http://expressjs.com/en/resources/middleware/morgan.html)
import cors from "cors";
import swaggerUI from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";

//importare i router

const app = express();
const PORT = process.env.PORT;

app.use(morgan('dev'));

const allowedOrigins = [
  `http://localhost:${PORT}`, //se stesso
  process.env.FRONTEND_URL//porta del frontend (??? dovrebbe essere questa)
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));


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


app.listen(PORT);   
