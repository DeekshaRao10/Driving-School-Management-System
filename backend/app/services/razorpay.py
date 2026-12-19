import base64
import hashlib
import hmac
import json
from decimal import Decimal
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import HTTPException

from app.core.config import settings


RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders"


def get_test_key_id() -> str:
    key_id = settings.RAZORPAY_KEY_ID
    key_secret = settings.RAZORPAY_KEY_SECRET
    if not key_id or not key_secret:
        raise HTTPException(
            status_code=503,
            detail="Razorpay is not configured. Set the test API credentials.",
        )
    if not key_id.startswith("rzp_test_"):
        raise HTTPException(
            status_code=503,
            detail="Test mode requires a Razorpay test key beginning with rzp_test_.",
        )
    return key_id


def create_order(total_amount: Decimal, receipt: str) -> dict:
    key_id = get_test_key_id()
    key_secret = settings.RAZORPAY_KEY_SECRET

    amount_paise = int(total_amount * 100)
    if amount_paise <= 0 or total_amount * 100 != amount_paise:
        raise HTTPException(status_code=400, detail="Payment amount must be in paise")

    credentials = base64.b64encode(
        f"{key_id}:{key_secret}".encode("utf-8")
    ).decode("ascii")
    body = json.dumps({
        "amount": amount_paise,
        "currency": "INR",
        "receipt": receipt,
    }).encode("utf-8")
    request = Request(
        RAZORPAY_ORDERS_URL,
        data=body,
        headers={
            "Authorization": f"Basic {credentials}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=15) as response:
            order = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Razorpay rejected the order request (HTTP {error.code}).",
        ) from error
    except URLError as error:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to Razorpay. Please try again.",
        ) from error
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise HTTPException(
            status_code=502,
            detail="Razorpay returned an unreadable order response.",
        ) from error

    if (
        not isinstance(order, dict)
        or not isinstance(order.get("id"), str)
        or order.get("amount") != amount_paise
    ):
        raise HTTPException(status_code=502, detail="Razorpay returned an invalid order")
    return order


def verify_checkout_signature(order_id: str, payment_id: str, signature: str) -> bool:
    if not settings.RAZORPAY_KEY_SECRET:
        raise HTTPException(
            status_code=503,
            detail="Razorpay is not configured. Set the test API credentials.",
        )
    expected = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
        f"{order_id}|{payment_id}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
