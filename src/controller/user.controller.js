import {
    changeUserName,
    changeUserPhoneNumber,
    changeUserRole,
} from "../model/user.model.js";

import { successResponse, errorResponse } from "../utils/response.js";

export const updateUserName = async (req, res) => {
    try {
        const { userId } = req.params;
        const { name } = req.body;

        const updatedUser = await changeUserName({ userId, name });
        return successResponse(res, 200, "User name updated successfully", updatedUser);
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return errorResponse(res, statusCode, error.message, error);
    }
};

export const updateUserPhoneNumber = async (req, res) => {
    try {
        const { userId } = req.params;
        const { phoneNumber } = req.body;

        const updatedUser = await changeUserPhoneNumber({ userId, phoneNumber });
        return successResponse(res, 200, "User phone number updated successfully", updatedUser);
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return errorResponse(res, statusCode, error.message, error);
    }
};

export const updateUserRole = async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;

        const updatedUser = await changeUserRole({ userId, role });
        return successResponse(res, 200, "User role updated successfully", updatedUser);
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return errorResponse(res, statusCode, error.message, error);
    }
};