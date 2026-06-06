# Luxury E-Commerce Platform

A full-stack e-commerce application with a Next.js frontend, Spring Boot backend, PostgreSQL database, Stripe payment processing, and Telegram bot notifications.

## Architecture Overview

```
┌─────────────────────────┐
│   Next.js Frontend      │ (Port 3000)
│  - Product Listing     │
│  - Shopping Cart       │
│  - Stripe Checkout     │
└────────────┬────────────┘
             │ HTTP/API
┌────────────▼────────────┐
│  Next.js API Routes     │ (Proxy)
│  /api/products          │
│  /api/orders            │
│  /api/orders/confirm    │
└────────────┬────────────┘
             │ REST API
┌────────────▼────────────────────┐
│   Spring Boot Backend            │ (Port 8080)
│  - Product Service             │
│  - Order Service               │
│  - Stripe Service              │
│  - Telegram Service            │
└────────────┬────────────────────┘
             │ JDBC
┌────────────▼────────────────────┐
│     PostgreSQL Database          │ (Port 5432)
│  - products table              │
│  - orders table                │
│  - order_items table           │
└─────────────────────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- Java 17+
- Maven 3.9+
- PostgreSQL 13+
- Docker & Docker Compose (recommended)
- Stripe Account (https://stripe.com)
- Telegram Bot Token

### 1. Clone and Install

```bash
# Install frontend dependencies
npm install

# Navigate to backend
cd backend

# Backend has its own Maven configuration
```

### 2. Set Up Database

With Docker Compose:

```bash
docker-compose up
```

Or manually:

```bash
# Create PostgreSQL database
createdb ecommerce_db

# Run schema.sql
psql -U postgres -d ecommerce_db -f ../schema.sql
```

### 3. Configure Environment Variables

Create `.env.local` in the project root:

```bash
# Stripe Keys (from https://dashboard.stripe.com/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8080/api

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/ecommerce_db

# Telegram
TELEGRAM_BOT_TOKEN=your_token
TELEGRAM_ADMIN_CHAT_ID=your_chat_id
```

### 4. Start Backend

```bash
cd backend

# Build
mvn clean package

# Run
mvn spring-boot:run
```

### 5. Start Frontend

In a new terminal:

```bash
pnpm dev
```

Visit http://localhost:3000

## Project Structure

```
project-root/
├── app/                          # Next.js App Router
│   ├── page.tsx                 # Main shopping page
│   ├── api/                     # API routes (proxy to backend)
│   │   ├── products/route.ts
│   │   ├── orders/route.ts
│   │   └── orders/confirm/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/                   # React components
│   ├── product-card.tsx
│   ├── cart.tsx
│   └── checkout-form.tsx
├── lib/
│   └── api-client.ts            # API client utility
├── backend/                      # Spring Boot Application
│   ├── src/
│   │   ├── main/java/com/ecommerce/
│   │   │   ├── model/           # JPA entities
│   │   │   ├── controller/      # REST controllers
│   │   │   ├── service/         # Business logic
│   │   │   ├── repository/      # Data access
│   │   │   └── dto/             # Data transfer objects
│   │   └── resources/
│   │       └── application.yml  # Spring config
│   ├── pom.xml
│   ├── Dockerfile
│   └── README.md
├── docker-compose.yml           # Docker setup
├── schema.sql                   # Database schema
├── .env.local                   # Environment variables
└── package.json
```

## Key Features

### Frontend (Next.js)
- **Product Listing**: Browse luxury products with images and descriptions
- **Shopping Cart**: Add/remove items, update quantities
- **Checkout**: Stripe payment integration with form validation
- **Order Confirmation**: Success page with order details
- **Responsive Design**: Works on desktop and mobile

### Backend (Spring Boot)
- **REST API**: Product and order endpoints
- **Order Processing**: Complete order creation and tracking
- **Stripe Integration**: Secure payment processing
- **Telegram Notifications**: Real-time admin alerts
- **Database**: PostgreSQL with JPA/Hibernate

## API Documentation

### Products

#### GET /api/products
Returns all products

**Response:**
```json
[
  {
    "id": 1,
    "name": "Luxury Watch",
    "description": "Premium stainless steel watch",
    "price": 2999.99,
    "imageUrl": "https://...",
    "stockQuantity": 25
  }
]
```

### Orders

#### POST /api/orders
Create a new order

**Request:**
```json
{
  "customerEmail": "user@example.com",
  "customerName": "John Doe",
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

**Response:**
```json
{
  "orderId": 123,
  "clientSecret": "pi_1234567890_secret",
  "totalAmount": 5999.98
}
```

#### POST /api/orders/{orderId}/confirm
Confirm payment and complete order

**Query Parameters:**
- `paymentIntentId`: Stripe PaymentIntent ID

**Response:**
```json
{
  "id": 123,
  "customerEmail": "user@example.com",
  "customerName": "John Doe",
  "totalAmount": 5999.98,
  "status": "completed",
  "items": [...]
}
```

## Payment Flow

1. User adds items to cart
2. Enters shipping information
3. Clicks "Complete Purchase"
4. **Next.js Frontend**:
   - Calls `POST /api/orders` to create order
   - Receives `clientSecret` from Stripe PaymentIntent
   - Collects card details with Stripe Elements
5. **Spring Boot Backend**:
   - Creates order in database
   - Returns Stripe client secret
6. **Stripe Processing**:
   - Validates card and processes payment
   - Returns payment status
7. **Confirmation**:
   - Calls `POST /api/orders/{orderId}/confirm` to finalize
   - Spring Boot sends Telegram notification
   - Frontend shows success page

## Deployment

### Frontend (Next.js to Vercel)

```bash
# Push to GitHub
git push origin main

# Deploy from Vercel dashboard
# Set environment variables in Project Settings
```

### Backend (Spring Boot)

#### Docker to AWS ECR
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin xxxxx.dkr.ecr.us-east-1.amazonaws.com

docker build -t ecommerce-api .
docker tag ecommerce-api:latest xxxxx.dkr.ecr.us-east-1.amazonaws.com/ecommerce-api:latest
docker push xxxxx.dkr.ecr.us-east-1.amazonaws.com/ecommerce-api:latest
```

#### Heroku
```bash
heroku create your-api-name
heroku config:set DATABASE_URL=postgresql://...
git push heroku main
```

## Environment Variables Reference

| Variable | Description | Required |
|----------|-----------|----------|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe public key | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `NEXT_PUBLIC_API_URL` | Backend API URL | Yes |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | Yes |
| `TELEGRAM_ADMIN_CHAT_ID` | Admin chat ID for notifications | Yes |

## Testing

### Test Stripe Cards

Stripe provides test cards for development:

- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **3D Secure**: 4000 0025 0000 3155

Use any future expiration date and any 3-digit CVC.

### Test Telegram Bot

Send a message to your bot and use `/getid` to get your chat ID.

## Troubleshooting

### Frontend Issues

**Products not loading:**
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify backend is running on port 8080
- Check browser console for CORS errors

**Stripe payment fails:**
- Verify `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- Check test card number and expiration
- Review Stripe dashboard for error details

### Backend Issues

**Database connection error:**
- Verify `DATABASE_URL` is correct
- Check PostgreSQL is running
- Ensure database and user exist

**Telegram notifications not sending:**
- Verify bot token is correct
- Check admin chat ID is numeric
- Test with curl command from backend README

## Security Considerations

- **Never commit `.env.local` to version control**
- Stripe keys should use test keys in development
- Telegram token should be kept secret
- Database password should be strong and unique
- Use HTTPS in production for sensitive data

## Support & Documentation

- **Stripe Docs**: https://stripe.com/docs
- **Spring Boot**: https://spring.io/projects/spring-boot
- **Next.js**: https://nextjs.org/docs
- **PostgreSQL**: https://www.postgresql.org/docs

## License

MIT
