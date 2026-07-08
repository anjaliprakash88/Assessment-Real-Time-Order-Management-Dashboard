from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.routers.auth import router as auth_router
from app.routers.order import router as order_router
from app.routers.websocket import router as websocket_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Order Management API",
    description="A comprehensive order management system with real-time updates",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(order_router)
app.include_router(websocket_router)

@app.on_event("startup")
async def startup_event():
    logger.info("Starting Order Management API")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Shutting down Order Management API")