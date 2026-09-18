# Order Status & Cancellation

## Order Status (full lifecycle)

```text
PENDING
CONFIRMED
PROCESSING
PACKED
SHIPPED
OUT_FOR_DELIVERY
DELIVERED
CANCELLED
RETURN_REQUESTED
RETURNED
REFUNDED
```

Admin updates the status as the order progresses (see `06-admin-panel.md` § Admin Order Workflow for the happy-path sequence).

## Order Cancellation

Customers can request cancellation only while the order is still in a cancellable state, e.g.:

```text
PENDING
CONFIRMED
PROCESSING
```

Once the order reaches `SHIPPED` or `OUT_FOR_DELIVERY`, cancellation should no longer be allowed. This boundary is a configurable business rule admin controls, not a hardcoded client-side check — enforce it server-side.

On a successful cancellation before shipment, restore the reserved/deducted stock for the cancelled items (see `07-business-rules.md`).
