import { createOrder, getOrderByUserId } from "../model/order.model.js";
import { errorResponse, successResponse } from "../utils/response.js"



export const createOrders = async (req,res) =>{
    const {userId,paymentMethod,cartItem} = req.body;
    
    try {
        if (!userId || !paymentMethod || !cartItem){
            return errorResponse(res,400,"Missing require field userId, paymentMethod, cartItem");
        }
        const orderPayload = {userId,paymentMethod};
        const order = await createOrder(orderPayload,cartItem);        
        return successResponse(res,201,"Successfully added order",order);

    } catch (error) {
        console.log(error);
        return errorResponse(res,400);
    }
}

export const getAllUserOrders = async (req,res) =>{
    const {userId} = req.body;

    try {
        const userOrder = await getOrderByUserId(userId);
        return successResponse(res,200,"Successfully retrieve order",userOrder);
    } catch (error) {
        return errorResponse(res,)
    }


}
