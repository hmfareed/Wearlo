# Refunds & Returns

Optional but highly recommended for a clothing store.

## Customer Flow

```text
Order
 ↓
Select product
 ↓
Request return
 ↓
Select reason
 ↓
Submit
```

Reasons:

```text
Wrong size
Wrong product
Damaged product
Product doesn't match description
Changed my mind
Other
```

## Admin Flow

```text
Review request
 ↓
Approve / Reject
 ↓
Return processing
 ↓
Refund / replacement
```

A returned item should transition the order (or the affected line items) toward `RETURN_REQUESTED → RETURNED → REFUNDED` (see `09-order-cancellation.md` for the full status list), and a `RETURNED` item should restore stock via an `InventoryTransaction` of type `RETURNED` (see `02-database-schema.md`).
