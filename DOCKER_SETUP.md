# Docker Setup Guide

This guide explains how to build and run the entire e-commerce application using Docker and Docker Compose.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+

**Installation:**
- Mac/Windows: Download [Docker Desktop](https://www.docker.com/products/docker-desktop)
- Linux: Follow [official Docker installation](https://docs.docker.com/engine/install/)

Verify installation:
```bash
docker --version
docker-compose --version
```

## Quick Start with Docker Compose

The easiest way to run the entire application:

```bash
# Navigate to project root
cd /path/to/project

# Start all services (builds if needed)
docker-compose up

# Stop services
docker-compose down

# Stop and remove volumes (cleans database)
docker-compose down -v
```

This starts:
- **PostgreSQL** on `localhost:5432`
- **Spring Boot API** on `localhost:8080`
- **Next.js Frontend** on `localhost:3000` (run separately with `pnpm dev`)

## Docker Compose Configuration

The `docker-compose.yml` includes:

### PostgreSQL Service
```yaml
postgres:
  image: postgres:15-alpine
  environment:
    POSTGRES_USER: ecommerce
    POSTGRES_PASSWORD: ecommerce_password
    POSTGRES_DB: ecommerce_db
  ports:
    - "5432:5432"
```

### Spring Boot Service
```yaml
backend:
  build: ./backend
  ports:
    - "8080:8080"
  environment:
    DATABASE_URL: postgresql://postgres:ecommerce_password@postgres:5432/ecommerce_db
    STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
    TELEGRAM_BOT_TOKEN: ${TELEGRAM_BOT_TOKEN}
```

## Building Docker Images Manually

### Build Backend Image

```bash
cd backend

# Build image
docker build -t ecommerce-api:latest .

# Run container
docker run -p 8080:8080 \
  -e DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce_db" \
  -e STRIPE_SECRET_KEY="sk_test_..." \
  -e TELEGRAM_BOT_TOKEN="123456:ABC-DEF..." \
  ecommerce-api:latest
```

### Build with Custom Tag

```bash
# Tag for Docker Hub
docker build -t username/ecommerce-api:1.0 .

# Tag for AWS ECR
docker build -t 123456789.dkr.ecr.us-east-1.amazonaws.com/ecommerce-api:latest .
```

## Running Individual Services

### PostgreSQL Only

```bash
docker run -d \
  --name postgres \
  -e POSTGRES_PASSWORD=ecommerce \
  -p 5432:5432 \
  postgres:15-alpine

# Connect with psql
docker exec -it postgres psql -U postgres -d ecommerce_db
```

### Spring Boot Only (with External Database)

```bash
docker run -d \
  --name backend \
  -p 8080:8080 \
  -e DATABASE_URL="postgresql://user:pass@host:5432/db" \
  -e STRIPE_SECRET_KEY="sk_test_..." \
  -e TELEGRAM_BOT_TOKEN="..." \
  ecommerce-api:latest
```

## Docker Networking

When using Docker Compose, services communicate via service names:

**From Spring Boot to PostgreSQL:**
```
DATABASE_URL=postgresql://postgres:5432/ecommerce_db
```

Note: Use service name `postgres` instead of `localhost` (only works inside Docker network).

## Volume Mounting

For development, mount source code to container:

```bash
docker run -v /path/to/backend:/app \
  -e DATABASE_URL="..." \
  ecommerce-api:latest
```

In `docker-compose.yml`:
```yaml
backend:
  volumes:
    - ./backend/src:/app/src
```

## Environment Variables in Docker

### Pass via CLI
```bash
docker run -e STRIPE_SECRET_KEY="sk_test_..." ecommerce-api
```

### Pass via File
```bash
# Create .env file
STRIPE_SECRET_KEY=sk_test_...
TELEGRAM_BOT_TOKEN=123456:ABC...

# Use with docker-compose
docker-compose --env-file .env up
```

### Pass via docker-compose.yml
```yaml
environment:
  STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
  TELEGRAM_BOT_TOKEN: ${TELEGRAM_BOT_TOKEN}
```

Then set variables before running:
```bash
export STRIPE_SECRET_KEY="sk_test_..."
docker-compose up
```

## Database Migration in Docker

### Initialize Database on Startup

The schema is created automatically when PostgreSQL starts (via `schema.sql`).

Add to docker-compose.yml:
```yaml
postgres:
  volumes:
    - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql
```

### Run SQL Against Container

```bash
# Copy SQL file
docker cp schema.sql postgres:/tmp/schema.sql

# Execute
docker exec postgres psql -U postgres -d ecommerce_db -f /tmp/schema.sql
```

## Docker Hub

### Push Image to Docker Hub

```bash
# Login
docker login

# Build and tag
docker build -t username/ecommerce-api:1.0 .

# Push
docker push username/ecommerce-api:1.0
```

## AWS ECR

### Push Image to AWS ECR

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com

# Build and tag
docker build -t ecommerce-api .
docker tag ecommerce-api:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/ecommerce-api:latest

# Push
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/ecommerce-api:latest
```

## Container Health Checks

Add health check to Dockerfile:

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:8080/api/products || exit 1
```

Check health:
```bash
docker ps --format "table {{.Names}}\t{{.Status}}"
```

## Debugging Docker Containers

### View Logs

```bash
# Real-time logs
docker logs -f backend

# Last 100 lines
docker logs --tail 100 backend
```

### Access Container Shell

```bash
docker exec -it backend /bin/bash
```

### Inspect Container

```bash
docker inspect backend

# Check network
docker inspect backend | grep -A 5 '"Networks"'
```

## Performance Optimization

### Multi-Stage Build (Already in Dockerfile)

Reduces image size by using separate build and runtime stages.

### Caching Layers

Order Dockerfile commands from least to most frequently changed:

```dockerfile
# Good: Cache dependencies first
COPY pom.xml .
RUN mvn dependency:resolve

# Then: Cache compiled code
COPY src ./src
RUN mvn clean package
```

### Image Size

```bash
# Check image size
docker images ecommerce-api

# Reduce with alpine base images
FROM eclipse-temurin:17-jdk-alpine
```

## Production Deployment

### Docker Swarm

```bash
# Initialize
docker swarm init

# Deploy
docker stack deploy -c docker-compose.yml ecommerce
```

### Kubernetes

Convert docker-compose to k8s manifests:

```bash
# Install Kompose
curl -L https://github.com/kubernetes/kompose/releases/download/v1.28.0/kompose-linux-amd64 -o kompose
chmod +x kompose

# Convert
./kompose convert

# Deploy
kubectl apply -f *.yaml
```

### AWS ECS

Create ECS task definition from Docker image:

```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker logs backend

# Check port availability
lsof -i :8080
```

### Can't Connect to Database

```bash
# Verify network
docker network ls
docker inspect ecommerce_default

# Test connectivity
docker exec backend ping postgres
```

### Permission Denied Errors

```bash
# Run without sudo on Linux
sudo usermod -aG docker $USER
newgrp docker
```

### Out of Disk Space

```bash
# Clean up unused images
docker image prune

# Clean up volumes
docker volume prune

# Full cleanup
docker system prune -a
```

## Security Best Practices

1. **Use Secrets**:
   ```bash
   docker secret create stripe_key stripe_key.txt
   ```

2. **Don't Log Secrets**:
   - Remove sensitive info from logs
   - Use `--secret` flag instead of environment variables

3. **Run as Non-Root**:
   ```dockerfile
   RUN useradd -m appuser
   USER appuser
   ```

4. **Scan Images**:
   ```bash
   docker scan ecommerce-api
   ```

5. **Keep Images Updated**:
   ```bash
   docker pull postgres:15-alpine
   ```

## Resources

- Docker Documentation: https://docs.docker.com/
- Docker Compose: https://docs.docker.com/compose/
- Docker Hub: https://hub.docker.com/
- Dockerfile Reference: https://docs.docker.com/engine/reference/builder/
