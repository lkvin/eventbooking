import { db } from "../config/dbConnection.js";

export const createOrder = async (orderPayload, cartItem) => {
    const { userId, paymentMethod } = orderPayload;
    try {
        return await db.transaction(async (trx) => {
            let totalAmount = 0;
            const orderItemToInsert = [];

            for (const item of cartItem) {
                const zone = await trx('events_zone')
                    .where({ id: item.zone_Id })
                    .forUpdate()
                    .first();
                if (!zone) {
                    throw new Error("Event zone not found");
                }
                if (zone.remaining <= item.quantity) {
                    throw new Error("Sold out! Not enough stock for zone");
                }
                await trx('events_zone')
                    .where({ id: item.zone_Id })
                    .decrement('remaining', item.quantity);
                const subtotal = item.quantity * Number(zone.price);
                totalAmount += subtotal;
                for (let i = 0; i < item.quantity; i++) {
                    orderItemToInsert.push({
                        id: crypto.randomUUID(),
                        zone_id: item.zone_Id,
                        price_at_purchase: zone.price,
                        event_id: zone.event_id
                    })
                }
            }

            const orderId = crypto.randomUUID();
            await trx('orders').insert({
                id: orderId,
                user_id: userId,
                total_amount: totalAmount,
                payment_method: paymentMethod,
                payment_status: "pending"
            })

            const finalOrderItem = orderItemToInsert.map(item => ({
                ...item,
                order_id: orderId
            }))
            await trx('order_item').insert(finalOrderItem);

            const fullOrder = await trx('orders')
                .where({ id: orderId })
                .first();
            const item = await trx('order_item')
                .where({ order_id: orderId });

            return { ...fullOrder, item };

        })
    } catch (error) {
        throw new Error(error.message);
    }
}

export const getOrderByUserId = async (userId) => {
    try {
        const order = await db('orders')
            .where({ user_id: userId });
        return order;
    } catch (error) {
        throw new Error(error.message);
    }
}

export const getOrderDetail = async (orderId) => {
    try {
        const order = await db('orders')
            .where({ id: orderId })
            .first();
        if( !order ){
            return null ;
        }
        const item = await db('order_item')
            .where({ order_id: orderId });

        return { ...order, item };
    } catch (error) {
        throw new Error(error.message);
    }
}

export const updateOrderPayment = async (orderId, paymentStatus) => {
    try {
        await db('orders')
            .where({ id: orderId })
            .update({ payment_status: paymentStatus });
        return await db('orders')
            .where({id: orderId})
            .first();
    } catch (error) {
        throw new Error(error.message);
    }
}

export const cancelOrder = async (orderId) => {
    try {
        return await db.transaction(async (trx) => {
            const order = await trx('orders')
                .where({ id: orderId })
                .forUpdate()
                .first();
            if (!order) {
                throw new Error("Order not found");
            }

            if (order.payment_status === "cancelled") {
                throw new Error("Order is already cancelled");
            }

            if (order.payment_status === "paid") {
                throw new Error("Paid order cannot be cancelled directly");
            }

            const items = await trx('order_item').where({ order_id: orderId });

            const restockByZone = new Map();
            for (const item of items) {
                const currentCount = restockByZone.get(item.zone_id) || 0;
                restockByZone.set(item.zone_id, currentCount + 1);
            }

            for (const [zoneId, qtyToRestore] of restockByZone.entries()) {
                await trx('events_zone')
                    .where({ id: zoneId })
                    .increment('remaining', qtyToRestore);
            }

            await trx('orders')
                .where({ id: orderId })
                .update({ payment_status: "cancelled" });

            return await trx('orders').where({ id: orderId }).first();
        });
    } catch (error) {
        console.log(error);
        throw new Error(error);
    }
};
export const getOrderById = async (orderId) =>{
    try {
        const order = await db('orders').where({id:orderId}).first();
        return order;
    } catch (error) {
        throw new Error(error.message);
    }
}


export const changeOrderItemStatus = async (orderItemId, eventId) => {
  const affectedRows = await db("order_item")
    .where({
      id: orderItemId,
      event_id: eventId,
      is_used: false,
    })
    .update({
      is_used: true,
      used_at: db.fn.now(), // Optional: remove if your table has no used_at column
    });

  if (affectedRows === 0) {
    const existing = await db("order_item").where({ id: orderItemId }).first();

    if (!existing) {
      throw new Error("Ticket not found");
    }
    if (existing.event_id !== eventId) {
      throw new Error("Ticket does not belong to this event");
    }
    if (existing.is_used) {
      throw new Error("Ticket has already been used");
    }

    throw new Error("Unable to check in ticket");
  }

  return db("order_item").where({ id: orderItemId }).first();
};