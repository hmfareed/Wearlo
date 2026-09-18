# Structure

## Site Map

```text
/
├── Home
├── Shop
├── Categories
├── Product
├── Search
├── Cart
├── Checkout
├── Order Confirmation
├── Track Order
├── Login
├── Register
├── Forgot Password
├── Account
│   ├── Dashboard
│   ├── Orders
│   ├── Wishlist
│   ├── Addresses
│   ├── Profile
│   └── Settings
└── Contact
```

## API Routes

```text
/api/auth
/api/products
/api/products/[id]
/api/categories
/api/cart
/api/wishlist
/api/orders
/api/orders/[id]
/api/payments
/api/payments/verify
/api/payments/webhook
/api/reviews
/api/customers
/api/admin/products
/api/admin/orders
/api/admin/customers
/api/admin/analytics
/api/admin/inventory
```

## Recommended Folder Architecture

```text
src/
│
├── app/
│   ├── (store)/
│   │   ├── page.tsx
│   │   ├── shop/
│   │   ├── category/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── orders/
│   │
│   ├── account/
│   │   ├── page.tsx
│   │   ├── orders/
│   │   ├── wishlist/
│   │   ├── addresses/
│   │   └── settings/
│   │
│   ├── auth/
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   │
│   ├── admin/
│   │   ├── login/
│   │   └── (dashboard)/
│   │       ├── page.tsx
│   │       ├── products/
│   │       ├── categories/
│   │       ├── inventory/
│   │       ├── orders/
│   │       ├── customers/
│   │       ├── discounts/
│   │       ├── reviews/
│   │       ├── analytics/
│   │       └── settings/
│   │
│   └── api/
│       ├── auth/
│       ├── products/
│       ├── orders/
│       ├── payments/
│       └── webhooks/
│
├── components/
├── lib/
├── models/
├── actions/
├── hooks/
├── types/
└── utils/
```

## Important Components (Storefront)

```text
Navbar
MobileNavbar
SearchBar
ProductCard
ProductGrid
ProductCarousel
CategoryCard
PriceDisplay
RatingStars
SizeSelector
ColorSelector
QuantitySelector
AddToCartButton
BuyNowButton
WishlistButton
CartDrawer
CartItem
CheckoutForm
AddressForm
PaymentButton
OrderCard
OrderTimeline
Footer
Modal
Toast
Dialog
Pagination
FilterSidebar
MobileFilterDrawer
```

## Admin Components

```text
AdminSidebar
AdminHeader
StatsCard
SalesChart
OrderTable
ProductTable
CustomerTable
InventoryTable
ProductForm
VariantForm
ImageUploader
CategoryForm
CouponForm
OrderDetails
NotificationPanel
```

## Environment Variables

```env
MONGODB_URI=

NEXTAUTH_SECRET=

NEXT_PUBLIC_APP_URL=

PAYSTACK_SECRET_KEY=
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RESEND_API_KEY=
```

Never expose `MONGODB_URI`, `PAYSTACK_SECRET_KEY`, `CLOUDINARY_API_SECRET`, or `NEXTAUTH_SECRET` to the browser.
