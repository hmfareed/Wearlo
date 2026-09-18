# Error Handling, Loading & Empty States

## Error Handling

Every important operation needs proper error handling. Examples:

```text
Product unavailable
Variant unavailable
Insufficient stock
Invalid coupon
Payment failed
Payment verification failed
Order not found
Unauthorized
Server error
```

Use user-friendly messages — don't expose raw database/server errors to the customer.

## Loading States

Every async interface should have a loading state, e.g.:

```text
Loading products...
Processing payment...
Adding to cart...
Updating quantity...
Saving product...
Uploading images...
```

Use skeleton loaders where appropriate.

## Empty States

### Empty cart

```text
Your cart is empty.

Discover something you'll love.

[Start Shopping]
```

### Empty wishlist

```text
No saved products yet.

[Browse Products]
```

### No search results

```text
No products found for "black joggers".

Try another search.
```
