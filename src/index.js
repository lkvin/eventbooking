
import "dotenv/config";
import express from "express";
import { evenRouter } from "./routes/event.route.js";

import { testConnection } from "./config/dbConnection.js";

import { authRouter } from "./routes/auth.route.js";
import { eventRouter } from "./routes/events.route.js";
import { eventZoneRouter } from "./routes/eventZone.route.js";
import { orderRoute } from "./routes/order.route.js";
import venueRoutes from "./routes/venue.route.js";

const PORT = process.env.SERVER_PORT || 3000;

const app = express();
app.use(express.json());
app.use("/api/event",evenRouter);

testConnection();

app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/venues", venueRouter);
app.use("/api/events-zone", eventZoneRouter);
app.use('/api/auth',authRouter);
app.use('/api/order',orderRoute);
app.use("/api/venue", venueRoutes);

app.listen(PORT,()=>{
    console.log("Server if Running on PORT",PORT); 
})
