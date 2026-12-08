import express from "express";
import { cancelOrders, checkInTicket, createOrders, getAllUserOrders, getOrderItem, updatePayment } from "../controller/orders.controller.js";
import { requireRole, verifyToken } from "../middleware/auth.middleware.js";


const orderRoute = express.Router();


orderRoute.post('/createorder',verifyToken,createOrders);
orderRoute.get('/',verifyToken,getAllUserOrders);
orderRoute.get('/:orderId',verifyToken,getOrderItem);
orderRoute.put('/:orderId/cancel',verifyToken,cancelOrders);
orderRoute.put('/:orderId/payment',verifyToken,requireRole("admin"),updatePayment);
orderRoute.put('/checkin',verifyToken,requireRole("admin","crew"),checkInTicket)

export {orderRoute}