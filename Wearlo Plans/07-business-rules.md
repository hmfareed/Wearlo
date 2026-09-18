# Business Rules

## Core Principle

**Never trust data coming from the browser.** Don't let the frontend determine `finalPrice`, `paymentStatus`, `userRole`, `stock`, or `orderStatus` — these must always be validated or computed server-side.

## Product Rules

A product cannot be purchased when:

```text
status != ACTIVE
```

or:

```text
stock <= 0
```

## Variant Rules

Customers must select all required variant attributes (size = required, color = required, where applicable) before a product can be added to the cart.

## Cart Rules

When adding to cart:

```text
Check product exists
        ↓
Check variant exists
        ↓
Check stock
        ↓
Add/update cart
```

If stock is insufficient:

```text
Only 3 items are available.
```

## Inventory Rules

When an order is successfully paid:

```text
stock = stock - quantity
```

This must happen on the backend, not the client.

## Prevent Overselling

This is critical. Imagine `Black T-Shirt / M` has `stock = 1` and two customers attempt to purchase it simultaneously — the backend must guarantee only one of them can succeed. Inventory updates should be atomic/transaction-safe wherever practical (e.g. a MongoDB session/transaction around the stock decrement and order status update).

## Order Creation Rule

Recommended approach:

```text
Create order
status = PENDING
paymentStatus = PENDING
```

After successful, **verified** payment:

```text
paymentStatus = PAID
orderStatus = CONFIRMED
```

Then deduct inventory. (Full payment flow in `08-payment.md`.)

## Delivery Rules

Delivery zones and fees are admin-configurable (see `06-admin-panel.md` § Delivery Zone Management). Each zone carries a fee, an estimated delivery time, and a status (active/inactive). The delivery fee applied to an order must be resolved server-side from the customer's selected zone, not sent from the client.
