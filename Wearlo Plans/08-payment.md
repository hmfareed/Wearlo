# Payment

## Flow

```text
Frontend
   ↓
Backend creates order
   ↓
Paystack initialization
   ↓
Payment
   ↓
Paystack webhook
   ↓
Backend verifies payment
   ↓
Mark order PAID
   ↓
Deduct stock
```

Expanded:

```text
Customer clicks Pay
        ↓
Create pending order
        ↓
Initialize Paystack transaction
        ↓
Customer pays
        ↓
Paystack processes payment
        ↓
Payment callback/webhook
        ↓
Verify transaction
        ↓
Update order
        ↓
Reduce inventory
        ↓
Send confirmation
```

**Never rely only on the frontend payment-success response** (e.g. a `?payment=success` query param) — the backend must independently verify the transaction with Paystack before marking anything paid.

## Payment Status

```text
PENDING
PROCESSING
PAID
FAILED
REFUNDED
CANCELLED
```

## Payment Security

- Backend creates the order before redirecting to Paystack.
- Paystack webhook is the source of truth, not the browser redirect.
- Verify the webhook signature before trusting its payload.
- Confirm the paid amount matches the order total before marking `PAID`.
- Stock deduction happens in the same operation as the `PAID` transition (see `07-business-rules.md` § Prevent Overselling).

## Failed Payment

If payment fails:

```text
paymentStatus = FAILED
```

The customer should be able to retry:

```text
Payment unsuccessful.

[Retry Payment]
```
