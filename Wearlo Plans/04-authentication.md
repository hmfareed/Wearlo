# Authentication & Security

## Customer Authentication

```text
Register
Login
Logout
Forgot Password
Reset Password
```

## Admin Authentication

Admin authentication should be separate from normal customer access, e.g. served at:

```text
/admin/login
```

Admin passwords must be securely hashed. Never store `password: "mypassword123"` — always store `passwordHash: "...hashed value..."`.

## Admin Security

Admin routes must be protected server-side. Do not rely only on `if (user.role === "ADMIN")` inside client-side components. Authorization must be enforced on:

- Server Actions
- API routes
- Server components
- Middleware where appropriate

## Critical Security Requirements

The application must include:

```text
Password hashing
Authentication
Role-based authorization
Protected admin routes
Input validation
Rate limiting
Secure payment verification
Webhook verification
MongoDB injection protection
XSS protection
CSRF protection where applicable
Secure cookies
Environment variable protection
File upload validation
Image upload restrictions
Server-side authorization
```

Most importantly: **never trust data coming from the browser.** For example, don't let the frontend determine `finalPrice`, `paymentStatus`, `userRole`, `stock`, or `orderStatus` — these must be validated or determined server-side. (See `07-business-rules.md` and `08-payment.md` for where this principle applies concretely.)
