# E-Commerce API - Spring Boot Backend

A Spring Boot REST API for handling e-commerce operations including order processing, Stripe payment integration, and Telegram notifications.

## Features

- **Product Management**: REST API for fetching product catalog
- **Order Processing**: Create and manage customer orders
- **Stripe Integration**: Secure payment processing with Payment Intent API
- **Telegram Notifications**: Real-time admin notifications on new orders
- **PostgreSQL Database**: Persistent storage for products, orders, and items

## Prerequisites

- Java 17+
- Maven 3.9+
- PostgreSQL 13+
- Docker & Docker Compose (optional)

## Setup Instructions

### 1. Local Development Setup

Clone the repository and navigate to the backend directory:

```bash
cd backend
```

### 2. Configure Environment Variables

Create a `.env` file or export the following variables:

```bash
export DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce_db"
export STRIPE_SECRET_KEY="sk_test_your_secret_key"
export STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"
export TELEGRAM_BOT_TOKEN="your_telegram_bot_token"
export TELEGRAM_ADMIN_CHAT_ID="your_chat_id"
```

### 3. Update Application Configuration

Edit `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: ${DATABASE_URL}
```

### 4. Build and Run

```bash
# Build the project
mvn clean package

# Run the application
mvn spring-boot:run
```

The API will be available at `http://localhost:8080/api`

## Docker Setup

### Build Docker Image

```bash
docker build -t ecommerce-api .
```

### Run with Docker Compose

```bash
docker-compose up
```

This will start:
- Spring Boot API on port 8080
- PostgreSQL on port 5432

## API Endpoints

### Products

```bash
GET /api/products
GET /api/products/{id}
```

### Orders

```bash
POST /api/orders
  {
    "customerEmail": "user@example.com",
    "customerName": "John Doe",
    "items": [
      { "productId": 1, "quantity": 2 }
    ]
  }

GET /api/orders/{orderId}

POST /api/orders/{orderId}/confirm?paymentIntentId=pi_xxxxx
```

## Stripe Integration

1. Sign up at https://stripe.com
2. Get your Secret Key and Publishable Key from Dashboard
3. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`
4. Create a webhook endpoint pointing to `/api/webhooks/stripe`

## Telegram Bot Setup

1. Open Telegram and find @BotFather
2. Create a new bot and get your token
3. Send a message to your bot and use `/getid` command to get your chat ID
4. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_ADMIN_CHAT_ID`

## Database Schema

The application automatically creates the following tables:

- `products` - Product catalog
- `orders` - Customer orders
- `order_items` - Order line items

## Deployment

### AWS Elastic Beanstalk

```bash
# Build JAR
mvn package

# Deploy using EB CLI
eb create ecommerce-api-env
eb deploy
```

### Heroku

```bash
# Create app
heroku create ecommerce-api

# Set environment variables
heroku config:set DATABASE_URL=postgresql://...

# Deploy
git push heroku main
```

### Docker to Cloud

Push the Docker image to a container registry (AWS ECR, Docker Hub) and deploy to your cloud platform.

## Troubleshooting

### Database Connection Issues

- Verify `DATABASE_URL` is correct
- Check PostgreSQL is running: `psql -U user -d ecommerce_db`
- Ensure database user has correct permissions

### Stripe Payment Failures

- Verify `STRIPE_SECRET_KEY` is set correctly
- Check test cards: https://stripe.com/docs/testing
- Review Stripe dashboard for error details

### Telegram Notifications Not Sending

- Verify bot token and chat ID are correct
- Test with: `curl -X POST "https://api.telegram.org/botYOUR_TOKEN/sendMessage?chat_id=YOUR_CHAT_ID&text=Hello"`
- Check firewall allows outbound HTTPS

## Project Structure

```
backend/
├── src/main/java/com/ecommerce/
│   ├── model/          # JPA Entity classes
│   ├── repository/     # Spring Data repositories
│   ├── service/        # Business logic
│   ├── controller/     # REST controllers
│   ├── dto/            # Data transfer objects
│   └── config/         # Configuration classes
├── src/main/resources/
│   ├── application.yml # Spring configuration
├── pom.xml             # Maven configuration
└── Dockerfile          # Docker image definition
```

## License

MIT
