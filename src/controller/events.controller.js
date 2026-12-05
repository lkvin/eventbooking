
import {
    createEvent,
    getEvent,
    getEventByID,
    updateEvent,
    deleteEvent
} from "../model/events.model.js";

import {
    successResponse,
    errorResponse
} from "../utils/response.js";

// CREATE EVENT
export const createEventController = async (req, res) => {
    try {
        const { name, venueID, date, startTime } = req.body;

        if (!name || !venueID || !date || !startTime) {
            return errorResponse(res, 400, "All fields are required");
        }

        const payload = {
            name,
            venueID,
            date,
            startTime
        };

        const result = await createEvent(payload);

        return successResponse(
            res, 201, "Event created successfully", result
        );

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// GET ALL EVENTS
export const getEventsController = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Number(req.query.limit) || 10);

        const result = await getEvent(page, limit);

        return successResponse(
            res, 200, "Events retrieved successfully", result
        );

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// GET EVENT BY ID
export const getEventByIDController= async (req, res) => {
    try {
        const { id } = req.params;

        const event = await getEventByID(id);

        if (!event) {
            return errorResponse(res, 404, "Event not found");
        }

        return successResponse(
            res, 200, "Event retrieved successfully", event
        );

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// UPDATE EVENT
export const updateEventController = async (req, res) => {
    try {
        const { id } = req.params;

        const payload = {};

        const { name, venueID, date, startTime } = req.body;

        if (name !== undefined) payload.name = name;
        if (venueID !== undefined) payload.venue_id = venueID;
        if (date !== undefined) payload.date = date;
        if (startTime !== undefined) payload.start_time = startTime;

        if (Object.keys(payload).length === 0) {
            return errorResponse(res, 400, "No data provided for update");
        }

        const updated = await updateEvent(id, payload);

        if (!updated) {
            return errorResponse(res, 404, "Event not found");
        }

        return successResponse(
            res, 200, "Event updated successfully", updated
        );

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// DELETE EVENT
export const deleteEventController = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await deleteEvent(id);

        if (!deleted) {
            return errorResponse(res, 404, "Event not found");
        }

        return successResponse(
            res, 200, "Event deleted successfully"
        );

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};
