
import {
    addEventZone,
    getEventZones,
    getZonesByEventId,
    getEventZoneById,
    updateEventZone,
    deleteEventZone
} from "../model/eventZone.model.js";

import {
    successResponse,
    errorResponse
} from "../utils/response.js";

// CREATE EVENT ZONE
export const createEventZoneController = async (req, res) => {
    try {
        const eventID = req.body.eventID || req.body.event_id;
        const zone = req.body.zone;
        const price = req.body.price;
        const totalQuan = req.body.totalQuan ?? req.body.total_quan;

        if (
            !eventID ||
            !zone ||
            price === undefined ||
            totalQuan === undefined
        ) {
            return errorResponse(res, 400, "All fields are required");
        }

        const payload = {
            eventID,
            zone,
            price,
            totalQuan
        };

        const result = await addEventZone(payload);

        return successResponse(
            res,
            201,
            "Event Zone created successfully",
            result
        );

    } catch (error) {
        console.log("Create Event Zone Error:", error.message);
        return errorResponse(res, 500, error.message);
    }
};

// GET ALL EVENT ZONES
export const getEventZonesController = async (req, res) => {
    try {
        const result = await getEventZones();
        return successResponse(
            res, 200, "Event Zones retrieved successfully", result
        );
    } catch (error) {
        return errorResponse(res, 500, error.message);
    }
};

// GET ZONES BY EVENT ID
export const getZonesByEventIdController = async (req, res) => {
    try {
        const { eventID } = req.params;

        const result = await getZonesByEventId(eventID);

        return successResponse(
            res, 200, "Event Zones retrieved successfully", result
        );
    } catch (error) {
        return errorResponse(res, 500, error.message);
    }
};

// GET EVENT ZONE BY ID
export const getEventZoneByIdController = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await getEventZoneById(id);

        if (!result) {
            return errorResponse(res, 404, "Event Zone not found");
        }

        return successResponse(
            res, 200, "Event Zone retrieved successfully", result
        );
    } catch (error) {
        return errorResponse(res, 500, error.message);
    }
};

// UPDATE EVENT ZONE
export const updateEventZoneController = async (req, res) => {
    try {
        const { id } = req.params;

        const payload = {};

        const zone = req.body.zone;
        const price = req.body.price;
        const totalQuan = req.body.totalQuan ?? req.body.total_quan;

        if (zone !== undefined) payload.zone = zone;
        if (price !== undefined) payload.price = price;
        if (totalQuan !== undefined) payload.total_quan = totalQuan;

        if (Object.keys(payload).length === 0) {
            return errorResponse(res, 400, "No data provided for update");
        }

        const result = await updateEventZone(id, payload);

        if (!result) {
            return errorResponse(res, 404, "Event Zone not found");
        }

        return successResponse(
            res, 200, "Event Zone updated successfully", result
        );
    } catch (error) {
        return errorResponse(res, 500, error.message);
    }
};

// DELETE EVENT ZONE
export const deleteEventZoneController = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await deleteEventZone(id);

        if (result === 0) {
            return errorResponse(res, 404, "Event Zone not found");
        }

        return successResponse(
            res, 200, "Event Zone deleted successfully"
        );
    } catch (error) {
        return errorResponse(res, 500, error.message);
    }
};
