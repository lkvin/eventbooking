
import {
    createUser,
    findUserByPhoneNumber
} from "../model/user.model.js";

import { serviceSMS } from "../service/mockSMS.js";
import { generateToken } from "../utils/jwtTokenService.js";
import { errorResponse, successResponse } from "../utils/response.js";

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
    const {phoneNumber,otp,name,role} = req.body;
    try {
        const verify = await serviceSMS.verify(phoneNumber, otp);

        if (!verify.valid) {
            return errorResponse(res, 400, "Invalid OTP");
        }
        const existedUser = await findUserByPhoneNumber(phoneNumber);
        let currentUser;
        let isNewUser = false;
        
        if(existedUser.length === 0){
            const randomNumber = Math.floor(1000+ Math.random()*9000);
            const userPayload = {
                name : name||`User_${randomNumber}`,
                phoneNumber : phoneNumber,
                role: role || "customer"
                };
            currentUser = await createUser(userPayload);
            isNewUser = true;
            // return res.status(200).json({success:true,data:user});
        }else{
            currentUser = existedUser
        }
        const jwtTokenGenerationPayload = {
            id : currentUser.id,
            role : currentUser.role
        }
        const token = generateToken(jwtTokenGenerationPayload);
        const message = isNewUser ? "New user created":"Login successfully";
        return successResponse(res,200,message,{token});
    } catch (error) {
        // return res.status(400).json(error.message);
        console.log("OTP verification error,",error.message);
        return errorResponse(res,500,error.message || "Internal server error");
    }
};
