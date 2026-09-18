# User Flow (Customer-Facing)

## Design Direction

Overall: modern, premium, fashion-focused, clean, minimal, spacious, strong product photography, rounded cards, subtle shadows, large typography, clear CTAs. Avoid making the storefront look like a generic dashboard — it should feel like a real fashion brand, while the admin panel (`06-admin-panel.md`) can be more utility-focused.

The site should work on mobile, tablet, laptop, desktop, and large desktop, with priority mobile → tablet → desktop. The shopping experience should be particularly optimized for mobile.

## Complete Customer Flow

```text
LANDING PAGE
     ↓
BROWSE PRODUCTS
     ↓
SEARCH / FILTER
     ↓
PRODUCT DETAILS
     ↓
SELECT SIZE
     ↓
SELECT COLOR
     ↓
SELECT QUANTITY
     ↓
ADD TO CART
     ↓
CART
     ↓
CHECKOUT
     ↓
DELIVERY DETAILS
     ↓
ORDER SUMMARY
     ↓
PAYSTACK
     ↓
PAYMENT VERIFICATION
     ↓
ORDER CONFIRMED
     ↓
ORDER TRACKING
     ↓
DELIVERED
     ↓
REVIEW PRODUCT
```

## Homepage

### Header

```text
Logo

Shop
Men
Women
New Arrivals
Collections

Search

Account
Wishlist
Cart
```

Mobile:

```text
Logo       Search    Cart
──────────────────────────
Home Shop Categories Account
```

### Hero Section

```text
NEW SEASON COLLECTION

Elevate Your Everyday Style

Premium T-shirts, trousers,
joggers and everyday essentials.

[Shop Collection]
```

Hero image should showcase the clothing. Admin should be able to change the hero image, heading, description, and button text/link (see `06-admin-panel.md` § Homepage Management).

### Featured Categories

```text
Shop By Category

[ T-Shirts ]  [ Trousers ]  [ Joggers ]  [ Shorts ]  [ Hoodies ]  [ Shirts ]
```

Each category tile shows an image, category name, and number of products.

### New Arrivals

```text
New Arrivals

┌───────────┐ ┌───────────┐ ┌───────────┐
│   Image   │ │   Image   │ │   Image   │
│ T-Shirt   │ │ Joggers   │ │ Trousers  │
│ GH₵ 120   │ │ GH₵ 150   │ │ GH₵ 180    │
│ ★★★★★     │ │ ★★★★☆     │ │ ★★★★★     │
└───────────┘ └───────────┘ └───────────┘
```

### Best Sellers

Calculated automatically from `salesCount` rather than manually curated by admin.

### Promotional Banner

```text
UP TO 30% OFF

Selected Fashion Essentials

[Shop Now]
```

## Product Listing Page

```text
Shop

Home / Shop

[Search products...]

Filters
────────────────────
Category
☐ T-Shirts ☐ Trousers ☐ Joggers ☐ Hoodies

Size
☐ XS ☐ S ☐ M ☐ L ☐ XL ☐ XXL

Color
○ Black ○ White ○ Grey ○ Blue

Price
GH₵ 0 ───────── GH₵ 500

Sort:
[Newest ▼]
```

### Product Card

Every card shows: image, name, price, previous price if discounted, discount %, rating, wishlist button, quick view, availability.

```text
┌────────────────────┐
│        ♡           │
│      PRODUCT       │
│       IMAGE        │
├────────────────────┤
│ Oversized T-Shirt  │
│ GH₵ 120            │
│ ★★★★★              │
│ Available          │
└────────────────────┘
```

### Search

Search should query name, description, category, brand, and tags:

```text
GET /api/products?search=black+tshirt
```

Supports free-form queries like `black t-shirt`, `oversized t-shirt`, `cargo trousers`, `men's trousers`. Use MongoDB text indexes for a larger catalog (see `02-database-schema.md`).

### Filtering

- **Category:** T-shirts, Trousers, Joggers, Shorts, Hoodies, Shirts, Jeans, Jackets
- **Size:** XS, S, M, L, XL, XXL, XXXL
- **Color:** Black, White, Grey, Brown, Blue, Red, Green, Beige, etc.
- **Price:** min/max
- **Availability:** in stock / out of stock
- **Collection:** new arrivals, best sellers, sale, featured

## Product Detail Page

URL: `/products/[slug]`, e.g. `/products/oversized-black-t-shirt`

```text
┌──────────────────────┬──────────────────────────┐
│                      │ T-Shirt Name             │
│                      │ ★★★★★                    │
│      PRODUCT         │                          │
│       IMAGE          │ GH₵ 120                  │
│                      │                          │
│                      │ Color: Black             │
│                      │                          │
│                      │ Size                     │
│                      │ S M L XL XXL              │
│                      │                          │
│                      │ Quantity                 │
│                      │ [-] 1 [+]                │
│                      │                          │
│                      │ [Add to Cart]            │
│                      │ [Buy Now]                │
└──────────────────────┴──────────────────────────┘
```

### Product Images

Products support multiple images (front, back, side, detail). Admin can upload, reorder, delete, and select the primary image. Cloudinary is recommended over storing images inside MongoDB.

### Size Selection

The system must not allow purchase of an unavailable size:

```text
Size

S       M       L       XL
Available Available Available Sold Out
```

Sold-out sizes are disabled in the UI. (See `07-business-rules.md` for the underlying validation rule.)

### Color Selection

Selecting a color updates product images, available sizes, stock information, and price if applicable.

### Product Description

Each product should show material, fit, style, care instructions, available sizes, and available colors.

### Size Guide

| Size | Chest | Waist | Length |
|---|---:|---:|---:|
| S | 36 | 30 | 27 |
| M | 38 | 32 | 28 |
| L | 40 | 34 | 29 |
| XL | 42 | 36 | 30 |
| XXL | 44 | 38 | 31 |

Admin should be able to configure size charts per product/category.

## Wishlist

```text
Account → Wishlist → Saved Products
```

Actions: remove, add to cart, view product.

## Shopping Cart

```text
Cart

Oversized Black T-Shirt
Size: L
Color: Black

[-] 2 [+]

GH₵ 240

────────────────

Subtotal       GH₵ 240
Delivery       GH₵ 20
Total          GH₵ 260

[Checkout]
```

(Add/update validation rules live in `07-business-rules.md`.)

## Guest Checkout

Customers can purchase without an account. Required fields: full name, phone number, email, delivery address, region, city, area, additional address information.

After a successful guest purchase:

```text
Your order has been placed.

Create an account to:
✓ Track your orders
✓ Save your address
✓ Checkout faster
✓ View order history

[Create Account]
[Continue Without Account]
```

## Checkout Flow

```text
Cart
 ↓
Checkout
 ↓
Customer Information
 ↓
Delivery Information
 ↓
Delivery Fee
 ↓
Order Summary
 ↓
Payment
 ↓
Payment Verification
 ↓
Order Confirmation
```

## Delivery Address (customer input)

Customer provides: region, city, area, street/landmark, optional GPS coordinates ("Use my current location" → captures latitude/longitude), and phone number. (Delivery zones and fees are configured by admin — see `07-business-rules.md`.)

## Order Confirmation

```text
Order Confirmed

Thank you for your order.

Order #: NM10293

Estimated delivery:
2–3 business days

[Track Order]
[Continue Shopping]
```

Customer also receives confirmation by email/SMS where configured (`11-in-app-notifications.md`).

## Order Tracking

```text
Order #NM10293

✓ Order placed
✓ Payment confirmed
✓ Order confirmed
✓ Being prepared
● Out for delivery
○ Delivered
```

## Customer Account

```text
Welcome back

Recent Orders
Wishlist
Saved Addresses

Orders
Wishlist
Addresses
Profile
Notifications
Settings
Logout
```

### Customer Orders (list)

```text
#NM10293
12 Sep 2026
3 Items
GH₵ 340
Paid
Processing

[View Order]
```

### Order Details

Displays: order information, customer information, delivery address, products, quantity, variants, subtotal, delivery, discount, total, payment, tracking.

## Customer Reviews

Only customers who purchased a product may review it. Fields: rating (1–5), title, comment, images. Admin can moderate (see `06-admin-panel.md`).
