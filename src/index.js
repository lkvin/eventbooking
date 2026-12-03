
import "dotenv/config";
import express from "express";

import { testConnection } from "./config/dbConnection.js";

import { authRouter } from "./routes/auth.route.js";
import { eventRouter } from "./routes/events.route.js";
import { venueRouter } from "./routes/venue.route.js";
import { eventZoneRouter } from "./routes/eventZone.route.js";

const PORT = process.env.SERVER_PORT || 3000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/venues", venueRouter);
app.use("/api/events-zone", eventZoneRouter);

app.get("/", (req, res) => {
    res.send("Event Booking API is running");
});

const startServer = async () => {
    try {
        await testConnection();

        app.listen(PORT, () => {
            console.log(`Server is running on PORT ${PORT}`);
        });

    } catch (error) {
        console.log("Database connection failed:", error.message);
    }
};

startServer();
