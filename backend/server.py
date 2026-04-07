from fastapi import FastAPI, APIRouter, HTTPException, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Stripe setup
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, 
    CheckoutSessionResponse, 
    CheckoutStatusResponse, 
    CheckoutSessionRequest
)

STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', '')
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

# Event details (fixed pricing)
EVENT_PRICE = 99.00  # USD
EVENT_CURRENCY = "usd"
EVENT_NAME = "Parikshit Mukesh Roundtable - Futures Literacy & Foresight"

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class BookingRequest(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    company: Optional[str] = None
    origin_url: str

class BookingResponse(BaseModel):
    booking_id: str
    checkout_url: str
    session_id: str

class PaymentStatusResponse(BaseModel):
    booking_id: str
    status: str
    payment_status: str
    amount: float
    currency: str

class RazorpayOrderRequest(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    company: Optional[str] = None

class RazorpayOrderResponse(BaseModel):
    order_id: str
    booking_id: str
    amount: int
    currency: str
    key_id: str

class RazorpayVerifyRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    booking_id: str

# Routes
@api_router.get("/")
async def root():
    return {"message": "Parikshit Mukesh Roundtable API"}

@api_router.get("/event")
async def get_event_details():
    return {
        "name": EVENT_NAME,
        "price": EVENT_PRICE,
        "currency": EVENT_CURRENCY,
        "date": "16th April 2025",
        "time": "4:00 PM onwards",
        "venue": "Fairfield by Marriott Hotel, Ahmedabad",
        "speaker": "Parikshit Mukesh",
        "speaker_title": "4th Generation Entrepreneur",
        "topics": [
            "Futures Literacy & Foresight",
            "Sustainable Solutions for SMEs",
            "Building Bandwidth for Uncertain Times",
            "Global SME Research Program"
        ]
    }

# Stripe Payment Endpoints
@api_router.post("/booking/stripe", response_model=BookingResponse)
async def create_stripe_booking(request: Request, booking: BookingRequest):
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    booking_id = str(uuid.uuid4())
    
    # Create booking record
    booking_doc = {
        "booking_id": booking_id,
        "name": booking.name,
        "email": booking.email,
        "phone": booking.phone,
        "company": booking.company,
        "amount": EVENT_PRICE,
        "currency": EVENT_CURRENCY,
        "payment_method": "stripe",
        "payment_status": "pending",
        "status": "initiated",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Initialize Stripe
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Build success/cancel URLs from frontend origin
    success_url = f"{booking.origin_url}/booking/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{booking.origin_url}/booking/cancel"
    
    # Create checkout session
    checkout_request = CheckoutSessionRequest(
        amount=EVENT_PRICE,
        currency=EVENT_CURRENCY,
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "booking_id": booking_id,
            "email": booking.email,
            "name": booking.name,
            "event": EVENT_NAME
        }
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Update booking with session ID
    booking_doc["session_id"] = session.session_id
    await db.payment_transactions.insert_one(booking_doc)
    
    logger.info(f"Created Stripe booking {booking_id} with session {session.session_id}")
    
    return BookingResponse(
        booking_id=booking_id,
        checkout_url=session.url,
        session_id=session.session_id
    )

@api_router.get("/booking/status/{session_id}", response_model=PaymentStatusResponse)
async def get_payment_status(request: Request, session_id: str):
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    # Find booking
    booking = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Check if already processed
    if booking.get("payment_status") == "paid":
        return PaymentStatusResponse(
            booking_id=booking["booking_id"],
            status=booking["status"],
            payment_status=booking["payment_status"],
            amount=booking["amount"],
            currency=booking["currency"]
        )
    
    # Get status from Stripe
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update booking status
    new_status = "completed" if checkout_status.payment_status == "paid" else booking["status"]
    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {
            "status": new_status,
            "payment_status": checkout_status.payment_status,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    logger.info(f"Payment status for {session_id}: {checkout_status.payment_status}")
    
    return PaymentStatusResponse(
        booking_id=booking["booking_id"],
        status=new_status,
        payment_status=checkout_status.payment_status,
        amount=booking["amount"],
        currency=booking["currency"]
    )

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature", "")
    
    try:
        host_url = str(request.base_url).rstrip('/')
        webhook_url = f"{host_url}/api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {"$set": {
                    "status": "completed",
                    "payment_status": "paid",
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }}
            )
            logger.info(f"Webhook: Payment completed for session {webhook_response.session_id}")
        
        return {"status": "processed"}
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        return {"status": "error", "message": str(e)}

# Razorpay endpoints (ready for when credentials are added)
@api_router.post("/booking/razorpay", response_model=RazorpayOrderResponse)
async def create_razorpay_order(booking: RazorpayOrderRequest):
    if not RAZORPAY_KEY_ID or not RAZORPAY_KEY_SECRET:
        raise HTTPException(status_code=503, detail="Razorpay not configured yet. Please use Stripe for now.")
    
    import razorpay
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
    
    booking_id = str(uuid.uuid4())
    amount_paise = int(EVENT_PRICE * 100 * 83)  # Convert USD to INR (approx rate)
    
    # Create Razorpay order
    order_data = {
        "amount": amount_paise,
        "currency": "INR",
        "receipt": booking_id[:40],
        "payment_capture": 1
    }
    
    order = razorpay_client.order.create(data=order_data)
    
    # Save booking
    booking_doc = {
        "booking_id": booking_id,
        "order_id": order["id"],
        "name": booking.name,
        "email": booking.email,
        "phone": booking.phone,
        "company": booking.company,
        "amount": EVENT_PRICE,
        "amount_inr": amount_paise / 100,
        "currency": "INR",
        "payment_method": "razorpay",
        "payment_status": "pending",
        "status": "initiated",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(booking_doc)
    
    return RazorpayOrderResponse(
        order_id=order["id"],
        booking_id=booking_id,
        amount=amount_paise,
        currency="INR",
        key_id=RAZORPAY_KEY_ID
    )

@api_router.post("/booking/razorpay/verify")
async def verify_razorpay_payment(data: RazorpayVerifyRequest):
    if not RAZORPAY_KEY_ID or not RAZORPAY_KEY_SECRET:
        raise HTTPException(status_code=503, detail="Razorpay not configured")
    
    import razorpay
    import hmac
    import hashlib
    
    # Verify signature
    message = f"{data.razorpay_order_id}|{data.razorpay_payment_id}"
    generated_signature = hmac.new(
        RAZORPAY_KEY_SECRET.encode(),
        message.encode(),
        hashlib.sha256
    ).hexdigest()
    
    if generated_signature != data.razorpay_signature:
        raise HTTPException(status_code=400, detail="Invalid payment signature")
    
    # Update booking
    await db.payment_transactions.update_one(
        {"booking_id": data.booking_id},
        {"$set": {
            "status": "completed",
            "payment_status": "paid",
            "razorpay_payment_id": data.razorpay_payment_id,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {"status": "success", "booking_id": data.booking_id}

@api_router.get("/bookings", response_model=List[dict])
async def get_all_bookings():
    bookings = await db.payment_transactions.find({}, {"_id": 0}).to_list(1000)
    return bookings

# Legacy routes
@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
