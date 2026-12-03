
const successResponse = (res, status, message, data = null) => {
    return res.status(status).json({
        response: {
            success: true,
            message,
            data
        }
    });
};

const errorResponse = (res, status, message) => {
    return res.status(status).json({
        response: {
            success: false,
            message
        }
    });
};

export { successResponse, errorResponse };
