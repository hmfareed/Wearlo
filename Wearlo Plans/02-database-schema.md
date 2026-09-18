# Database Schema

## Collections

```text
users
products
categories
orders
payments
reviews
wishlists
carts
coupons
promotions
notifications
addresses
inventoryTransactions
settings
banners
```

## User

```text
User

_id
name
email
phone
passwordHash
role            # CUSTOMER | ADMIN
avatar
addresses
isActive
emailVerified
createdAt
updatedAt
```

## Product

```text
Product

_id
name
slug
description
category
brand
images
variants
tags
featured
status          # DRAFT | ACTIVE | OUT_OF_STOCK | ARCHIVED
salesCount
viewCount
createdAt
updatedAt
```

### Product Variants (concept)

A product supports variations by color and size, with inventory tracked at the variant level:

```text
Product: Oversized T-Shirt

Color: Black, White, Brown
Sizes: S, M, L, XL, XXL

Black / M = 20
Black / L = 15
Black / XL = 8
White / M = 10
White / L = 20
```

### Variant Model

```text
Variant

_id
productId
sku
size
color
price
compareAtPrice
stock
image
status
```

Example:

```json
{
  "sku": "TS-BLK-L-001",
  "color": "Black",
  "size": "L",
  "price": 120,
  "stock": 25
}
```

## Category

```text
Category

_id
name
slug
description
image
parentCategory
isActive
createdAt
updatedAt
```

## Order

```text
Order

_id
orderNumber
customerId
items
customer
shippingAddress
subtotal
discount
deliveryFee
total
paymentStatus
paymentMethod
orderStatus
trackingNumber
notes
createdAt
updatedAt
```

### Order Item

Each order item should preserve the exact product information at purchase time (products can later be edited or deleted):

```text
OrderItem

productId
productName
variantId
sku
size
color
image
quantity
unitPrice
totalPrice
```

## Payment

```text
Payment

_id
orderId
reference
provider
amount
currency
status
channel
paidAt
metadata
createdAt
```

Example:

```text
provider: PAYSTACK
currency: GHS
status: SUCCESS
```

## Review

```text
Review

_id
productId
customerId
orderId
rating
title
comment
images
status          # PENDING | APPROVED | REJECTED
createdAt
updatedAt
```

## Wishlist

```text
Wishlist

_id
customerId
products[]
createdAt
updatedAt
```

## Address

```text
Address

_id
userId
fullName
phone
region
city
area
street
landmark
latitude
longitude
isDefault
```

## Cart Architecture

For logged-in customers:

```text
User → Cart → Cart Items → Product Variants
```

For guests, maintain the cart in browser `localStorage` or a temporary session. When a guest logs in:

```text
Guest Cart → Merge → Customer Cart
```

## Database Indexes

```text
Product.slug
Product.category
Product.status
Product.createdAt
Product.salesCount
Product.tags
Order.orderNumber
Order.customerId
Order.createdAt
Payment.reference
User.email
User.phone
```

For search, `Product.name`, `Product.description`, and `Product.tags` should be indexed appropriately (text index).
