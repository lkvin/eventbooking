import "dotenv/config"
import { testConnection } from "./config/dbConnection.js"
import express from "express";
import { authRouter } from "./routes/auth.route.js";
import { orderRoute } from "./routes/order.route.js";
import venueRoutes from "./routes/venue.route.js";
import { generateToken, verifyJWTToken } from "./utils/jwtTokenService.js";

const PORT = process.env.SERVER_PORT;
testConnection();

// const token = generateToken({id:"123-12",role:"user"});
// console.log("token :",token);
// const decoded = verifyJWTToken(token);
// console.log("decoded :",decoded);



const app = express();
app.use(express.json());

app.use('/api/auth',authRouter);
app.use('/api/order',orderRoute);
app.use("/api/venue", venueRoutes);

app.listen(PORT,()=>{
    console.log("Server if Running on PORT",PORT); 
})