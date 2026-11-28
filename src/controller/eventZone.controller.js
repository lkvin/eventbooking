
import {
    addEventZone,
    getAllEventZones,
    getEventZoneById,
    getZonesByEventId,
    updateEventZone,
    deleteEventZone
} from "../model/eventZone.model.js";

// RESPONSE
const successResponse = (res, status, message, data = null) => {
    return res.status(status).json({
        respone: {
            success: true,
            message,
            data
        }
    });
};

const errorResponse = (res, status, message) => {
    return res.status(status).json({
        respone: {
            success: false,
            message
        }
    });
};


// VALIDATE
const validateZone = (body) => {
    if (!body || typeof body !== "object") {
        return "Request body is missing";
    }

    const { event_id, zone, price, total_quan } = body;

    if (!event_id || !zone || price === undefined || total_quan === undefined) {
        return "Please provide all required fields";
    }

    if (!Number.isInteger(Number(price)) || Number(price) < 0) {
        return "Price must be a non-negative integer";
    }

    if (!Number.isInteger(Number(total_quan)) || Number(total_quan) < 0) {
        return "Total quantity must be a non-negative integer";
    }

    return null;
};


// CREATE
export const createEventZoneController = async (req, res) => {
    try {

        const validationError = validateZone(req.body);

        if (validationError) {
            return errorResponse(res, 400, validationError);
        }

        const zone = await addEventZone(req.body);

        return successResponse(
            res,
            201,
            "Event zone created successfully",
            zone
        );

    } catch (error) {

        console.log("CREATE ZONE ERROR:", error);

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return errorResponse(res, 400, "Event ID does not exist");
        }

        return errorResponse(res, 500, "Failed to create event zone");
    }
};


// GET ALL
export const getAllEventZonesController = async (req, res) => {
    try {
        const zones = await getAllEventZones();

        return successResponse(
            res,
            200,
            "Event zones retrieved successfully",
            zones
        );

    } catch (error) {
        console.log("GET ZONES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
            code: error.code,
            sqlMessage: error.sqlMessage
        });
    }
};


// GET BY ID
export const getEventZoneByIdController = async (req, res) => {
    try {

        const { id } = req.params;

        const zone = await getEventZoneById(id);

        if (!zone) {
            return errorResponse(res, 404, "Event zone not found");
        }

        return successResponse(
            res,
            200,
            "Event zone retrieved successfully",
            zone
        );

    } catch (error) {

        console.log("GET ZONE ERROR:", error);

        return errorResponse(res, 500, "Failed to retrieve event zone");
    }
};


// GET BY EVENT ID
export const getZonesByEventIdController = async (req, res) => {
    try {

        const { event_id } = req.params;

        const zones = await getZonesByEventId(event_id);

        return successResponse(
            res,
            200,
            "Event zones retrieved successfully",
            zones
        );

    } catch (error) {

        console.log("GET EVENT ZONES ERROR:", error);

        return errorResponse(res, 500, "Failed to retrieve event zones");
    }
};


// UPDATE


export const updateEventZoneController = async (req, res) => {
    console.log("METHOD:", req.method);
    console.log("URL:", req.originalUrl);
    console.log("CONTENT TYPE:", req.headers["content-type"]);
    console.log("BODY:", req.body);

    try {
        const { id } = req.params;

        const validationError = validateZone(req.body);

        if (validationError) {
            return errorResponse(res, 400, validationError);
        }

        const updated = await updateEventZone(id, req.body);

        if (!updated) {
            return errorResponse(res, 404, "Event zone not found");
        }

        const zone = await getEventZoneById(id);

        return successResponse(
            res,
            200,
            "Event zone updated successfully",
            zone
        );

    } catch (error) {
        console.log("UPDATE ZONE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
            code: error.code,
            sqlMessage: error.sqlMessage
        });
    }
};




// DELETE
export const deleteEventZoneController = async (req, res) => {
    try {

        const { id } = req.params;

        const deleted = await deleteEventZone(id);

        if (!deleted) {
            return errorResponse(res, 404, "Event zone not found");
        }

        return successResponse(
            res,
            200,
            "Event zone deleted successfully"
        );

    } catch (error) {

        console.log("DELETE ZONE ERROR:", error);

        return errorResponse(res, 500, "Failed to delete event zone");
    }
};
