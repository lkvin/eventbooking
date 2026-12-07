
import express from "express";

import {
    createEventZoneController,
    getEventZonesController,
    getEventZoneByIdController,
    getZonesByEventIdController,
    updateEventZoneController,
    deleteEventZoneController
} from "../controller/eventsZone.controller.js";
import { verifyToken, requireRole } from "../middleware/auth.middleware.js";

export const eventZoneRouter = express.Router();

// CREATE
eventZoneRouter.post("/", verifyToken,requireRole("admin","crew"),createEventZoneController);

// GET ALL + PAGINATION
eventZoneRouter.get("/", getEventZonesController);

// GET ZONES BY EVENT ID
eventZoneRouter.get("/event/:eventId", getZonesByEventIdController);

// GET BY ID
eventZoneRouter.get("/:id", getEventZoneByIdController);

// UPDATE
eventZoneRouter.put("/:id", verifyToken,requireRole("admin","crew"),updateEventZoneController);

// DELETE
eventZoneRouter.delete("/:id",verifyToken,requireRole("admin","crew"), deleteEventZoneController);
