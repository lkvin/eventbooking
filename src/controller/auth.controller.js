import { createUser, findUserByPhoneNumber } from "../model/user.model.js";
import { serviceSMS } from "../service/mockSMS.js";
import { generateToken } from "../utils/jwtTokenService.js";
import { errorResponse, successResponse } from "../utils/response.js";

export const reqOTP = async(req , res) =>{
    const {phoneNumber} = req.body;
    try {
        const requestOTP = serviceSMS.sendOTP(phoneNumber);
        return res.status(200).json(requestOTP);
    } catch (error) {
        return res.status(400).json({success: false, message : error.message});
    }
}

export const verifyOTP = async (req,res) =>{
    const {phoneNumber,otp,name,role} = req.body;
    try {
        const verify = serviceSMS.verify(phoneNumber,otp);
        if(!verify.valid){
            // return res.status(400).json({success:false,message:"invalid OTP"});
            return errorResponse(res,400,"Invalid OTP")
        }
        const existedUser = await findUserByPhoneNumber(phoneNumber);
        let currentUser;
        let isNewUser = false;
        
        if(existedUser.length === 0){
            console.log("no user");
            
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
            currentUser = existedUser[0]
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
}