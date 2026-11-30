import express from "express";
import { createOrders } from "../controller/orders.controller.js";


const orderRoute = express.Router();


orderRoute.post('/createorder',createOrders);
orderRoute.get('/:id',()=>{})



export {orderRoute}