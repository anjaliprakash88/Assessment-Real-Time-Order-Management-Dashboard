from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class OrderCreate(BaseModel):
    customer_name: str
    amount: float


class OrderResponse(BaseModel):
    id: int
    customer_name: str
    amount: float
    usd_amount: Optional[float] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class OrderUpdate(BaseModel):
    status: str