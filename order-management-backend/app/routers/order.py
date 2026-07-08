from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import logging

from app.database.database import get_db
from app.models.order import Order
from app.schemas.order import (
    OrderCreate,
    OrderResponse,
    OrderUpdate,
)
from app.auth.security import get_current_user
from app.services.currency import CurrencyService
from app.websocket.manager import manager

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)

@router.post(
    "",
    response_model=OrderResponse
)
def create_order(
    order: OrderCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    logger.info(f"Creating order for customer: {order.customer_name}")
    new_order = Order(
        customer_name=order.customer_name,
        amount=order.amount
    )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    logger.info(f"Order created successfully with ID: {new_order.id}")
    return new_order


@router.get(
    "",
    response_model=list[OrderResponse]
)
async def get_orders(
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    logger.info(f"Fetching all orders for user: {current_user}")
    orders = db.query(Order).all()
    
    # Try to convert amounts to USD using external API
    for order in orders:
        usd_amount = await CurrencyService.convert_to_usd(order.amount)
        order.usd_amount = usd_amount
    
    logger.info(f"Retrieved {len(orders)} orders")
    return orders


@router.get(
    "/{order_id}",
    response_model=OrderResponse
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    logger.info(f"Fetching order with ID: {order_id}")
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        logger.warning(f"Order not found with ID: {order_id}")
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    logger.info(f"Successfully retrieved order with ID: {order_id}")
    return order


@router.put(
    "/{order_id}",
    response_model=OrderResponse
)
async def update_order(
    order_id: int,
    order_data: OrderUpdate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    logger.info(f"Updating order {order_id} status to: {order_data.status}")
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        logger.warning(f"Order not found with ID: {order_id}")
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    old_status = order.status
    order.status = order_data.status

    db.commit()
    db.refresh(order)

    logger.info(f"Order {order_id} status updated from {old_status} to {order.status}")

    # Broadcast status change via WebSocket
    await manager.broadcast({
        "type": "order_update",
        "order_id": order.id,
        "old_status": old_status,
        "new_status": order.status,
        "customer_name": order.customer_name,
        "amount": order.amount,
    })

    logger.info(f"Broadcasted update for order {order_id} to WebSocket clients")
    return order