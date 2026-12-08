import { cancelOrder, changeOrderItemStatus, createOrder, getOrderById, getOrderByUserId, getOrderDetail, updateOrderPayment } from "../model/order.model.js";
import { errorResponse, successResponse, unauthorizeRespond } from "../utils/response.js"



export const createOrders = async (req,res) =>{
    const {paymentMethod,cartItem} = req.body;
    const {userId} =req.user;
    try {
        if (!userId || !paymentMethod || !cartItem){
            return errorResponse(res,400,"Missing require field userId, paymentMethod, cartItem");
        }
        const orderPayload = {userId,paymentMethod};
        const order = await createOrder(orderPayload,cartItem);        
        return successResponse(res,201,"Successfully added order",order);

    } catch (error) {
        console.log(error);
        return errorResponse(res,500,"Failed to create order");
    }
}

export const getAllUserOrders = async (req,res) =>{
    const {userId} = req.user;

    try {
        const userOrder = await getOrderByUserId(userId);
        return successResponse(res,200,"Successfully retrieve order",userOrder);
    } catch (error) {
        return errorResponse(res,)
    }


}

export const getOrderItem = async (req,res) =>{
    const {orderId} = req.params;
    const {userId} = req.user;
    try {
        if(!orderId){
            return errorResponse(res,400,"Missing require field in the parameter : orderId");
        }
        const orderDetail = await getOrderDetail(orderId);
        if(!orderDetail){
            return errorResponse(res,404,"Order not found");
        }
        if(userId != orderDetail.user_id){
            return unauthorizeRespond(res,"Unauthorized : this order is belong to other user");
        }

        return successResponse(res,200,"Successfully retrieve order item",orderDetail);


    } catch (error) {
        console.log(error);
        
        return errorResponse(res,500)
    }
}

export const updatePayment = async (req,res) =>{
    const {orderId} = req.params;
    const {paymentStatus} = req.body;
    const allowStatus = ["pending","paid"]
    try {
        if(!orderId||!paymentStatus){
            return errorResponse(res,400,"Missing require field");
        }
        if(!allowStatus.includes(paymentStatus)){
            return errorResponse(res,400,"Invalid status")
        } 
        const order = await getOrderById(orderId);
        if(!order){
            return errorResponse(res,400,"Order not found");
        }
        if(order.payment_status == "paid"){
            return errorResponse(res,400,"Order already paid");
        }
        if(order.payment_status == "cancelled"){
            return errorResponse(res,400,"Cancelled orders cannot be paid");
        }
        const updated = await updateOrderPayment(orderId,paymentStatus);
        return successResponse(res,200,"Payment updated",updated);
    } catch (error) {
        return errorResponse(res,500,"Cannot update payment",error)
    }
}

export const cancelOrders = async(req,res) =>{
    const {orderId} = req.params;
    const {userId} = req.user;
    try {
        const order = await getOrderById(orderId);
        if(!order){
            return errorResponse(res,404,"Order not found");
        }
        if(userId != order.user_id){
            return unauthorizeRespond(res,"Unauthorized : this order is belong to other user")
        }
        if(order.payment_status == "paid"){
            return errorResponse(res,400,"Paid order cannot be cancelled");
        }
        if(order.payment_status == 'cancelled'){
            return errorResponse(res,400,"Order already cancelled");
        }
        const orderCancelled = await cancelOrder(orderId);
        successResponse(res,200,"Order cancelled successfully",orderCancelled);
    } catch (error) {
        return errorResponse(res,500,"Unable to cancel order",error);
    }

}
export const checkInTicket = async (req, res) => {
  const { ticketId, eventId } = req.body ?? {};

  if (!ticketId || !eventId) {
    return errorResponse(res, 400, "ticketId and eventId are required");
  }

  try {
    const updatedItem = await changeOrderItemStatus(ticketId, eventId);

    return successResponse(res, 200, "Ticket checked in successfully", {
      ticket: updatedItem,
    });
  } catch (error) {
    return errorResponse(res, 400, error.message || "Failed to check in ticket");
  }
};