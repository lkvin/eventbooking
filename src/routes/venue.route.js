import express from "express";
import {
    createVenueController,
    getVenuesController,
    getVenueByIdController,
    updateVenueController,
    deleteVenueController,
} from "../controller/venue.controller.js"; // Adjust path to match your file

const router = express.Router();

router.post("/", createVenueController);
router.get("/", getVenuesController);
router.get("/:id", getVenueByIdController);
router.put("/:id", updateVenueController);
router.delete("/:id", deleteVenueController);

export default router;
