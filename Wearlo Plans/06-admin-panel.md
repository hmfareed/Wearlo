# Admin Panel

## Complete Admin Flow

```text
ADMIN LOGIN
     ↓
DASHBOARD
     ↓
MANAGE PRODUCTS
     ↓
MANAGE INVENTORY
     ↓
CUSTOMER PLACES ORDER
     ↓
ADMIN RECEIVES NOTIFICATION
     ↓
VIEW ORDER
     ↓
CONFIRM ORDER
     ↓
PROCESS ORDER
     ↓
PACK ORDER
     ↓
SHIP ORDER
     ↓
UPDATE DELIVERY STATUS
     ↓
DELIVERED
```

## Admin Order Workflow

```text
NEW ORDER
    ↓
PAYMENT CONFIRMED
    ↓
CONFIRMED
    ↓
PROCESSING
    ↓
PACKED
    ↓
SHIPPED
    ↓
OUT FOR DELIVERY
    ↓
DELIVERED
```

(Full status list including cancellation/return terminal states is in `09-order-cancellation.md`.)

## Dashboard

URL: `/admin`

```text
Admin Dashboard

Revenue
Orders
Customers
Products

Today's Sales
Weekly Sales
Monthly Sales

Recent Orders
Low Stock
Top Products
```

### Admin Dashboard Analytics

```text
Total Revenue      GH₵ 42,500
Orders             238
Customers          1,284
Products           146
```

Charts: revenue over time, orders over time, top categories, top products.

## Sidebar

```text
Dashboard

Catalog
  Products
  Categories
  Collections
  Inventory

Orders
  All Orders
  Pending
  Processing
  Shipped
  Delivered
  Returns

Customers

Marketing
  Discounts
  Coupons
  Promotions
  Banners

Reviews

Analytics

Notifications

Settings
```

## Product Management

Actions: create, edit, delete, duplicate, archive.

Fields: name, slug, description, category, collection, brand, images, variants, sizes, colors, price, sale price, SKU, stock, tags, featured, status.

Status values: `DRAFT`, `ACTIVE`, `OUT_OF_STOCK`, `ARCHIVED`.

## Category Management

Categories: T-Shirts, Trousers, Joggers, Shorts, Hoodies, Shirts, Jeans, Jackets.

Fields per category: name, slug, description, image, SEO title, SEO description, status.

## Inventory Management

| Product | Variant | SKU | Stock | Status |
|---|---|---|---:|---|
| T-Shirt | Black / M | TS-BM | 20 | In Stock |
| T-Shirt | Black / L | TS-BL | 3 | Low Stock |
| Joggers | Grey / XL | JG-GXL | 0 | Out |
| Trousers | Black / 34 | TR-B34 | 12 | In Stock |

### Low Stock Alerts

Admin configures a threshold, e.g. `lowStockThreshold = 5`. When `stock <= threshold`, generate a notification (see `11-in-app-notifications.md`):

```text
Low Stock

Black Oversized T-Shirt — Size L
Only 3 remaining.
```

### Inventory Transactions

Record every stock movement for auditability:

```text
STOCK_ADDED
STOCK_REMOVED
ORDER_PLACED
ORDER_CANCELLED
RETURNED
MANUAL_ADJUSTMENT
```

Example log:

```text
Product: Black T-Shirt
Variant: L

+20 Stock Added
-2 Order #NM10293
-1 Order #NM10294
+1 Returned
```

## Customer Management

Admin can view: name, email, phone, registration date, number of orders, total spent, account status.

Actions: view customer, disable/enable account, view orders, view customer activity.

## Discounts

Types: percentage discount, fixed amount discount, product discount, category discount, order-wide discount.

```text
BLACKFRIDAY30

30% OFF
Minimum purchase: GH₵200
Maximum discount: GH₵100
```

## Coupon System

Fields: `code`, `type`, `value`, `minimumOrder`, `maximumDiscount`, `usageLimit`, `usedCount`, `startDate`, `endDate`, `applicableProducts`, `applicableCategories`, `status`.

## Homepage Management

Admin should be able to manage hero banners, featured categories, featured products, new arrivals, best sellers, promotional sections, and announcements — so normal content changes don't require a developer.

## Delivery Zone Management

Admin defines delivery zones, each with a fee, estimated delivery time, and status:

| Location | Delivery Fee |
|---|---:|
| Accra | GH₵ 20 |
| Tema | GH₵ 25 |
| Kumasi | GH₵ 30 |
| Tamale | GH₵ 25 |

(The underlying delivery-fee business rule lives in `07-business-rules.md`.)
