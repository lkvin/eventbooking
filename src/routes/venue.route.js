import express from "express";
import {
    createVenueController,
    getVenuesController,
    getVenueByIdController,
    updateVenueController,
    deleteVenueController,
} from "../controller/venue.controller.js"; // Adjust path to match your file
import { requireRole, verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/",verifyToken,requireRole("admin","crew"), createVenueController);
router.get("/", getVenuesController);
router.get("/:id", getVenueByIdController);
router.put("/:id",verifyToken,requireRole("admin","crew"), updateVenueController);
router.delete("/:id",verifyToken,requireRole("admin","crew"), deleteVenueController);

export default router;
