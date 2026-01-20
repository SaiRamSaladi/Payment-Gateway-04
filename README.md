# Payment Gateway

A comprehensive payment gateway system with merchant onboarding, payment order management, multi-method payment processing (UPI and Cards), and a hosted checkout page.

## Features

- **Merchant Authentication**: API key and secret-based authentication
- **Order Management**: Create and retrieve payment orders
- **Payment Processing**: Support for UPI and Card payments
- **Validation Logic**: 
  - VPA validation for UPI
  - Luhn algorithm for card validation
  - Card network detection (Visa, Mastercard, Amex, RuPay)
  - Card expiry validation
- **Hosted Checkout**: Professional payment interface for customers
- **Transaction Dashboard**: View merchant transactions and statistics
- **Docker Deployment**: Complete containerized solution

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Port 8000, 3000, 3001, and 5432 available

### Running the Application

```bash
docker-compose up -d
```

This will start all services:
- **API**: http://localhost:8000
- **Dashboard**: http://localhost:3000
- **Checkout**: http://localhost:3001
- **Database**: PostgreSQL on port 5432

### Test Merchant Credentials

```
Email: test@example.com
API Key: key_test_abc123
API Secret: secret_test_xyz789
```

## API Endpoints

### Health Check
```
GET /health
```

### Orders
```
POST /api/v1/orders
GET /api/v1/orders/{order_id}
GET /api/v1/orders/{order_id}/public
```

### Payments
```
POST /api/v1/payments
GET /api/v1/payments/{payment_id}
POST /api/v1/payments/public
```

### Test
```
GET /api/v1/test/merchant
```

## Environment Variables

See `.env.example` for all configuration options.

## Project Structure

```
payment-gateway/
├── docker-compose.yml
├── README.md
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── index.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── services/
│   │   └── utils/
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
├── checkout-page/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
```

## API Authentication

All protected endpoints require:
```
X-Api-Key: <merchant_api_key>
X-Api-Secret: <merchant_api_secret>
```

## Payment Methods

### UPI
- Virtual Payment Address (VPA) validation
- Format: `username@bank` (e.g., `user@paytm`)
- 90% success rate in simulation

### Card
- Visa, Mastercard, Amex, RuPay support
- Luhn algorithm validation
- Last 4 digits stored, full number never stored
- 95% success rate in simulation

## Development

### Backend Setup
```bash
cd backend
npm install
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Database Schema

The database automatically creates the following tables:
- **merchants**: Merchant accounts and credentials
- **orders**: Payment orders
- **payments**: Payment transactions

Test merchant is automatically seeded on startup.

## 📸 Screenshots

Dashboard

- Login page: ![login](docs/Loginpage.png)
- Home dashboard: ![dashboard](docs/dashboard1.jpeg)
- Payment: ![transactions](docs/payment.png)
- Transaction statistics: ![transaction_statistics](docs/Transactions_list.png)
- Home dashboard: ![dashboard](docs/dashboard2.png)


## Testing

Use the test endpoints to verify system state:
```
GET /api/v1/test/merchant
```

## Deployment

All services are containerized and can be deployed using the provided docker-compose.yml file.
