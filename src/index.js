
import "dotenv/config";
import express from "express";
import cors from "cors";

import { testConnection } from "./config/dbConnection.js";
import { authRouter } from "./routes/auth.route.js";
import { eventsRouter } from "./routes/events.route.js";
import { eventZoneRouter } from "./routes/eventZone.route.js";
import { venueRouter } from "./routes/venue.route.js";

// 1. Create Express App
const app = express();

// 2. Set Port
const PORT = process.env.SERVER_PORT || 3000;

// 3. Middleware
app.use(cors({
    origin: "http://localhost:5174"
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Static Files
app.use("/uploads", express.static("public/uploads"));

// 5. Routes
app.use("/api/auth", authRouter);
app.use("/api/events", eventsRouter);
app.use("/api/events-zone", eventZoneRouter);
app.use("/api/venues", venueRouter);

// 6. Start Server
app.listen(PORT, () => {
    console.log("Server is running on PORT", PORT);
    testConnection();
});
