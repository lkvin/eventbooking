
import express from "express";

import {
    createEventZoneController,
    getEventZonesController,
    getEventZoneByIdController,
    getZonesByEventIdController,
    updateEventZoneController,
    deleteEventZoneController
} from "../controller/eventsZone.controller.js";

export const eventZoneRouter = express.Router();

// CREATE
eventZoneRouter.post("/", createEventZoneController);

// GET ALL + PAGINATION
eventZoneRouter.get("/", getEventZonesController);

// GET ZONES BY EVENT ID
eventZoneRouter.get("/event/:eventId", getZonesByEventIdController);

// GET BY ID
eventZoneRouter.get("/:id", getEventZoneByIdController);

// UPDATE
eventZoneRouter.put("/:id", updateEventZoneController);

// DELETE
eventZoneRouter.delete("/:id", deleteEventZoneController);
