# Setup Checklist

Complete this checklist to get your e-commerce platform running.

## Phase 1: Prepare Credentials ✓

- [ ] **Stripe Account**
  - [ ] Sign up at https://stripe.com
  - [ ] Get Test Publishable Key (pk_test_...)
  - [ ] Get Test Secret Key (sk_test_...)
  - [ ] Copy keys to `.env.local`
  
- [ ] **Telegram Bot**
  - [ ] Search @BotFather on Telegram
  - [ ] Create new bot (`/newbot`)
  - [ ] Get bot token
  - [ ] Get your admin chat ID
  - [ ] Copy to `.env.local`

- [ ] **Database**
  - [ ] Get Neon PostgreSQL connection string
  - [ ] (Already set up in integration)
  - [ ] Copy DATABASE_URL to `.env.local`

## Phase 2: Configure Environment ✓

- [ ] Create `.env.local`:
  ```bash
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
  STRIPE_SECRET_KEY=sk_test_...
  NEXT_PUBLIC_API_URL=http://localhost:8080/api
  DATABASE_URL=postgresql://...
  TELEGRAM_BOT_TOKEN=123456:ABC-DEF...
  TELEGRAM_ADMIN_CHAT_ID=987654321
  ```

- [ ] Verify all keys are in `.env.local`
- [ ] **Never commit `.env.local` to Git**
- [ ] Add `.env.local` to `.gitignore`

## Phase 3: Setup Database ✓

- [ ] Database schema already created (schema.sql executed)
- [ ] Sample products seeded:
  - [ ] Luxury Watch ($2,999.99)
  - [ ] Designer Handbag ($1,899.99)
  - [ ] Silk Scarf ($499.99)
  - [ ] Diamond Ring ($8,999.99)
  - [ ] Cashmere Coat ($3,499.99)

## Phase 4: Start Backend ✓

Choose one method:

### Option A: Docker Compose (Easiest)
- [ ] Install Docker Desktop
- [ ] Run: `docker-compose up`
- [ ] Wait for "Tomcat started" message
- [ ] Backend running at http://localhost:8080

### Option B: Local Java
- [ ] Java 17 installed
- [ ] Maven 3.9 installed
- [ ] PostgreSQL running
- [ ] Run: `cd backend && mvn spring-boot:run`
- [ ] Backend running at http://localhost:8080

### Verify Backend
- [ ] Open http://localhost:8080/api/products
- [ ] See JSON array of 5 products
- [ ] No error messages

## Phase 5: Start Frontend ✓

- [ ] Node.js 18+ installed
- [ ] Run: `pnpm install`
- [ ] Run: `pnpm dev`
- [ ] Frontend running at http://localhost:3000

### Verify Frontend
- [ ] Open http://localhost:3000
- [ ] See "Luxury Collections" header
- [ ] See 5 products displayed
- [ ] Shopping cart icon visible

## Phase 6: Test Product Listing ✓

- [ ] Homepage loads without errors
- [ ] 5 luxury products visible
- [ ] Product names are correct
- [ ] Prices display correctly
- [ ] "Add to Cart" buttons present

## Phase 7: Test Shopping Cart ✓

- [ ] Click "Add to Cart" on a product
- [ ] Cart count increases (shows "1")
- [ ] Click shopping cart icon
- [ ] See "Order Summary" page
- [ ] Product appears with correct price
- [ ] Can update quantity
- [ ] Can remove items
- [ ] Total price updates correctly

## Phase 8: Test Checkout Flow ✓

- [ ] Click "Proceed to Checkout" from cart
- [ ] Enter full name: "John Doe"
- [ ] Enter email: "john@example.com"
- [ ] See card input field (Stripe)
- [ ] Enter test card: 4242 4242 4242 4242
- [ ] Enter any future date (e.g., 12/26)
- [ ] Enter any 3-digit CVC (e.g., 123)
- [ ] Click "Complete Purchase"
- [ ] See success message

## Phase 9: Verify Telegram Notification ✓

- [ ] Check your Telegram
- [ ] Received order notification from bot
- [ ] Notification shows:
  - [ ] Order ID
  - [ ] Customer name
  - [ ] Email address
  - [ ] Total amount
  - [ ] Order items with quantities

## Phase 10: Test Stripe Features ✓

### Test Successful Payment
- [ ] Use card: 4242 4242 4242 4242
- [ ] Payment succeeds
- [ ] See success page
- [ ] Telegram notification sent

### Test Failed Payment
- [ ] Use card: 4000 0000 0000 0002
- [ ] Payment fails with message
- [ ] Proper error handling shown
- [ ] No order created

### Test 3D Secure
- [ ] Use card: 4000 0025 0000 3155
- [ ] 3D Secure popup appears
- [ ] Can complete authentication
- [ ] Payment processes

## Phase 11: Verify Database ✓

- [ ] Connect to database:
  ```bash
  psql -U postgres -d ecommerce_db
  ```

- [ ] Check products table:
  ```sql
  SELECT * FROM products;
  ```
  Should show 5 products

- [ ] Check orders table:
  ```sql
  SELECT * FROM orders WHERE status = 'completed';
  ```
  Should show completed orders from testing

## Phase 12: Check API Endpoints ✓

### Test with curl

- [ ] **Get all products**:
  ```bash
  curl http://localhost:8080/api/products
  ```

- [ ] **Create order**:
  ```bash
  curl -X POST http://localhost:8080/api/products \
    -H "Content-Type: application/json" \
    -d '{"customerEmail":"test@test.com","customerName":"Test","items":[{"productId":1,"quantity":1}]}'
  ```

- [ ] **Get order**:
  ```bash
  curl http://localhost:8080/api/orders/1
  ```

## Phase 13: Review Code & Documentation ✓

- [ ] Read `README.md` - Full documentation
- [ ] Read `IMPLEMENTATION_SUMMARY.md` - What was built
- [ ] Read `backend/README.md` - Backend details
- [ ] Review project structure
- [ ] Understand API flow

## Phase 14: Deployment Preparation ✓

### Frontend Deployment (Vercel)
- [ ] Push code to GitHub
- [ ] Connect GitHub to Vercel
- [ ] Add environment variables:
  - [ ] NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  - [ ] NEXT_PUBLIC_API_URL
- [ ] Deploy

### Backend Deployment
Choose one:

#### Option A: AWS
- [ ] Create ECR repository
- [ ] Build and push Docker image
- [ ] Create ECS task/service
- [ ] Configure environment variables
- [ ] Set up load balancer

#### Option B: Heroku
- [ ] `heroku create your-api`
- [ ] `heroku config:set DATABASE_URL=...`
- [ ] `git push heroku main`

#### Option C: DigitalOcean
- [ ] Create droplet
- [ ] Install Docker
- [ ] Push image to registry
- [ ] Run with docker-compose

## Phase 15: Production Configuration ✓

- [ ] Switch to Stripe **Production Keys**
- [ ] Update `NEXT_PUBLIC_API_URL` to production backend
- [ ] Test with real test cards one more time
- [ ] Monitor Telegram notifications
- [ ] Check database for real orders

## Phase 16: Post-Launch Tasks ✓

- [ ] Monitor application logs
- [ ] Check Telegram notifications working
- [ ] Verify payments in Stripe Dashboard
- [ ] Test with a real small purchase
- [ ] Setup error monitoring (Sentry, etc.)
- [ ] Backup database regularly
- [ ] Monitor performance metrics

## Troubleshooting Checklist

If something doesn't work:

### Products Not Loading
- [ ] Backend running? Check `http://localhost:8080/api/products`
- [ ] Correct API URL in `.env.local`?
- [ ] No CORS errors in browser console?
- [ ] Database connection working?

### Payment Fails
- [ ] Stripe publishable key correct?
- [ ] Test mode enabled?
- [ ] Using test card? (4242 4242...)
- [ ] Card not expired?

### No Telegram Notifications
- [ ] Bot token correct?
- [ ] Chat ID correct?
- [ ] Started chat with bot?
- [ ] Check backend logs for errors

### Database Issues
- [ ] PostgreSQL running?
- [ ] DATABASE_URL correct?
- [ ] Database exists?
- [ ] Schema loaded?

## Quick Commands Reference

```bash
# Start everything (Docker)
docker-compose up

# Start frontend
pnpm dev

# View backend logs
docker logs backend

# Connect to database
psql -U postgres -d ecommerce_db

# Check if ports are open
lsof -i :3000  # Frontend
lsof -i :8080  # Backend
lsof -i :5432  # Database

# Kill a process using a port
kill -9 $(lsof -t -i:3000)
```

## Success Criteria

You've completed the setup when:

✓ Homepage loads with 5 products
✓ Can add items to cart
✓ Can proceed to checkout
✓ Stripe payment form appears
✓ Payment succeeds with test card
✓ See success confirmation page
✓ Receive Telegram notification
✓ Order appears in database

## Need Help?

1. Check relevant documentation:
   - General: `README.md`
   - Backend: `backend/README.md`
   - Telegram: `TELEGRAM_SETUP.md`
   - Docker: `DOCKER_SETUP.md`

2. Review application logs:
   - Frontend: Browser Console (F12)
   - Backend: Terminal output or `docker logs`

3. Test endpoints with curl:
   - Check if APIs are responding
   - Verify database connectivity

4. Verify environment variables:
   - All required vars in `.env.local`?
   - No typos in keys?

Good luck! 🚀
