import express from "express";
import { cancelOrders, createOrders, getAllUserOrders, getOrderItem, updatePayment } from "../controller/orders.controller.js";


const orderRoute = express.Router();


orderRoute.post('/createorder',createOrders);
orderRoute.post('/',getAllUserOrders);
orderRoute.get('/:orderId',getOrderItem);
orderRoute.put('/:orderId/payment',updatePayment);
orderRoute.put('/:orderId/cancel',cancelOrders);


export {orderRoute}