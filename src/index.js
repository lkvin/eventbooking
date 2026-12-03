import "dotenv/config"
import { testConnection } from "./config/dbConnection.js"
import express from "express";
import { authRouter } from "./routes/auth.route.js";
import { orderRoute } from "./routes/order.route.js";

const PORT = process.env.SERVER_PORT;
testConnection();

const app = express();
app.use(express.json());

app.use('/api/auth',authRouter);
app.use('/api/order',orderRoute);

app.listen(PORT,()=>{
    console.log("Server if Running on PORT",PORT); 
})