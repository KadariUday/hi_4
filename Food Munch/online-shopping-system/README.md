# Online Shopping and Order Management System

A Java 21, Spring Boot, MySQL and vanilla JavaScript shopping demo. It includes a responsive catalog, search and category filters, a persistent browser cart, stock-aware checkout, and REST endpoints for products and orders.

## Run locally with Docker

Requirements: Docker Desktop with Docker Compose enabled.

1. Copy `.env.example` to `.env` and replace both placeholder values with local passwords. Do not commit `.env`.
2. From this folder, run:

   ```powershell
   docker compose up --build
   ```

3. Open `http://localhost:8080`.
4. Stop with `Ctrl+C`, or run `docker compose down`. To also delete the local database volume, run `docker compose down -v`.

The app seeds sample products on first start. Docker Compose keeps MySQL data in the `mysql_data` volume.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/products` | List products and current stock |
| `GET` | `/api/products/{id}` | Get one product |
| `POST` | `/api/orders` | Validate and place an order |
| `GET` | `/api/orders/{id}` | Get an order and its line items |

Example order request:

```json
{
  "customerName": "Taylor Customer",
  "email": "taylor@example.com",
  "shippingAddress": "10 Market Street",
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

Order placement validates the request, locks inventory rows while checking stock, calculates prices on the server, decrements stock and saves the customer, order and line items in one transaction. Duplicate product lines are combined before inventory checks. API errors use a JSON object with `timestamp`, `status`, `error` and `message`.

## Run tests

Tests use an in-memory H2 database and do not require MySQL. With Maven installed:

```powershell
mvn test
```

The integration tests cover catalog retrieval, successful checkout and inventory updates, stock conflicts and invalid email input.

## Limitations

This is a portfolio/demo foundation, not a production-ready commerce system. It intentionally has no login, payment provider, shipment tracking, administrative product editor, email delivery or newsletter backend. Order lookup is unauthenticated and is not suitable for real customer data. Before production, add authentication and authorization, protect customer/order endpoints, configure secrets securely, use database migrations, add idempotent order requests, TLS, logging/monitoring and real payment/order fulfillment integrations. Product photography, Bootstrap and web fonts are loaded from external CDNs.
