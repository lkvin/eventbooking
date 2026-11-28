
import express from "express";

import {
    createEventZoneController,
    getAllEventZonesController,
    getEventZoneByIdController,
    getZonesByEventIdController,
    updateEventZoneController,
    deleteEventZoneController
} from "../controller/eventZone.controller.js";

const eventZoneRouter = express.Router();

eventZoneRouter.post("/", createEventZoneController);
eventZoneRouter.get("/", getAllEventZonesController);
eventZoneRouter.get("/event/:event_id", getZonesByEventIdController);
eventZoneRouter.get("/:id", getEventZoneByIdController);
eventZoneRouter.put("/:id", updateEventZoneController);
eventZoneRouter.delete("/:id", deleteEventZoneController);
export { eventZoneRouter };
