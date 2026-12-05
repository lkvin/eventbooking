
import {
    createUser,
    findUserByPhoneNumber
} from "../model/user.model.js";

import { serviceSMS } from "../service/mockSMS.js";

import {
    errorResponse,
    successResponse
} from "../utils/response.js";

// REQUEST OTP
export const reqOTP = async (req, res) => {
    const { phoneNumber } = req.body;

    try {
        const requestOTP = await serviceSMS.sendOTP(phoneNumber);

        return successResponse(
            res,
            200,
            "OTP sent successfully",
            requestOTP
        );

    } catch (error) {
        return errorResponse(res, 400, error.message);
    }
};

// VERIFY OTP
export const verifyOTP = async (req, res) => {
    const { phoneNumber, otp, name, role } = req.body;

export const verifyOTP = async (req,res) =>{
    const {phoneNumber,otp,name} = req.body;
    try {
        const verify = await serviceSMS.verify(phoneNumber, otp);

        if (!verify.valid) {
            return errorResponse(res, 400, "Invalid OTP");
        }

        // Find existing user
        const user = await findUserByPhoneNumber(phoneNumber);

        // If user does not exist, create new user
        if (!user) {
            const randomNumber = Math.floor(
                1000 + Math.random() * 9000
            );

            const userPayload = {
                name : name||`User_${randomNumber}`,
                phoneNumber : phoneNumber
                }
            const user = await createUser(userPayload);
            console.log("user created");
            // return res.status(200).json({success:true,data:user});
            return successResponse(res,200,"New user created",user);
        }

        // Existing user login successfully
        return successResponse(
            res,
            200,
            "Successfully logged in",
            user
        );

    } catch (error) {
        return errorResponse(res, 400, error.message);
    }
};
