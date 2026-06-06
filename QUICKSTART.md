# Quick Start Guide

Get your e-commerce platform running in 5 minutes!

## 1. Setup Environment Variables

Copy the example and add your credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with:
- **Stripe Keys**: Get from https://dashboard.stripe.com/apikeys
- **Telegram Bot Token & Chat ID**: See [TELEGRAM_SETUP.md](./TELEGRAM_SETUP.md)
- **Database URL**: Use the Neon connection string from your integration

## 2. Start with Docker Compose (Recommended)

```bash
# Start PostgreSQL and Spring Boot
docker-compose up

# In another terminal, start Next.js frontend
pnpm install
pnpm dev
```

Open http://localhost:3000

## 3. Without Docker

### Setup PostgreSQL

```bash
# Create database
createdb ecommerce_db

# Load schema
psql -U postgres -d ecommerce_db -f schema.sql
```

### Start Spring Boot Backend

```bash
cd backend
mvn clean package
mvn spring-boot:run
```

### Start Next.js Frontend

```bash
pnpm install
pnpm dev
```

## 4. Test the Application

1. **Browse Products**: Homepage shows luxury items from the database
2. **Add to Cart**: Click the shopping bag icon on any product
3. **Checkout**: Proceed to checkout and enter shipping info
4. **Pay with Stripe**: Use test card `4242 4242 4242 4242`
   - Expiry: Any future date
   - CVC: Any 3 digits
5. **Receive Notification**: Check Telegram for order notification

## Test Stripe Cards

- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **3D Secure**: 4000 0025 0000 3155

## Troubleshooting

### Products Not Loading
```bash
# Check backend is running
curl http://localhost:8080/api/products

# Check frontend has correct API URL in .env.local
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### Payment Fails
```bash
# Verify Stripe key
echo $STRIPE_SECRET_KEY

# Check test mode is enabled in Stripe Dashboard
```

### No Telegram Notifications
```bash
# Test bot token
curl -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
  -d "chat_id=${TELEGRAM_ADMIN_CHAT_ID}" \
  -d "text=Test"
```

### Database Connection Error
```bash
# Check PostgreSQL is running
psql -U postgres -d ecommerce_db

# Verify DATABASE_URL format
postgresql://user:password@localhost:5432/ecommerce_db
```

## File Structure

```
.
├── app/                    # Next.js frontend
├── backend/               # Spring Boot API
├── components/            # React components
├── lib/                   # Utilities
├── docker-compose.yml     # Docker setup
├── .env.local            # Environment variables
└── README.md             # Full documentation
```

## Next Steps

1. **Customize Products**:
   ```sql
   INSERT INTO products (name, description, price, stock_quantity)
   VALUES ('Your Product', 'Description', 99.99, 10);
   ```

2. **Add Custom Styling**: Update `app/globals.css` with your brand colors

3. **Deploy**:
   - Frontend → Vercel
   - Backend → Docker, Heroku, AWS, or similar
   - Database → Neon PostgreSQL

## Documentation

- **Full Setup**: See [README.md](./README.md)
- **Backend API**: See [backend/README.md](./backend/README.md)
- **Telegram Bot**: See [TELEGRAM_SETUP.md](./TELEGRAM_SETUP.md)
- **Docker**: See [DOCKER_SETUP.md](./DOCKER_SETUP.md)

## Support

If you encounter issues:

1. Check the troubleshooting sections in respective docs
2. Review application logs:
   ```bash
   # Backend logs
   docker logs backend
   
   # Frontend console
   # Open browser DevTools (F12) → Console
   ```
3. Verify all environment variables are set correctly
4. Check service ports aren't already in use

Happy selling!
