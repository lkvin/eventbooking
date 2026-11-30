# 🎟️ Event Booking System API

A backend REST API for booking event tickets, built with **Node.js**, **Express**, **Knex.js** and **MySQL**. It follows an MVC-style structure and uses a local, mocked SMS agent for phone-number OTP authentication, so you can develop without a real SMS provider.

![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Knex](https://img.shields.io/badge/Knex.js-3-D26B38)
![MySQL](https://img.shields.io/badge/MySQL-mysql2-4479A1?logo=mysql&logoColor=white)
![License](https://img.shields.io/badge/license-ISC-blue)

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Scripts](#scripts)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

- 📱 Passwordless sign-in with a phone number and a 6-digit OTP (single use, 5-minute lifetime)
- 🧪 Local mock SMS agent: OTP codes are printed to the server console, so no SMS provider is needed in development
- 🛒 Order creation inside a database transaction: stock is locked per ticket zone, checked, decremented, and the order and its tickets are written together or not at all
- ↩️ Order cancellation that restocks the tickets (pending orders only)
- 💰 Price snapshot per ticket (`price_at_purchase`), so later price changes never affect past orders
- 🧱 Data-access layer (models) for users, venues, events, ticket zones and orders, with pagination
- 🌱 Seed data for local development (users, venues, events, zones and sample orders)
- 🗄️ Versioned database migrations with Knex, UUID primary keys on every table

## Tech Stack

| Layer         | Technology                                    |
| ------------- | --------------------------------------------- |
| Runtime       | Node.js (ES modules)                          |
| Web framework | Express 5                                     |
| Query builder | Knex.js 3                                     |
| Database      | MySQL (via `mysql2`)                          |
| Auth          | Phone OTP (mock SMS), `jsonwebtoken` included |
| Config        | `dotenv`                                      |
| Dev tooling   | `nodemon`                                     |

## Project Structure

```
eventbooking/
├── db/
│   ├── migrations/          # Knex migrations (schema history)
│   └── seeds/               # Sample data for local development
├── src/
│   ├── config/              # Database connection
│   ├── controller/          # Request handlers (auth, orders)
│   ├── middleware/          # Express middleware
│   ├── model/               # Data access (users, venues, events, zones, orders)
│   ├── routes/              # Route definitions (auth, orders)
│   ├── service/             # Services (mock SMS / OTP)
│   ├── utils/               # Shared helpers (response formatting)
│   └── index.js             # App entry point
├── .env.example             # Environment variable template
├── .http                    # Ready-to-run sample requests
├── knexfile.js              # Knex configuration
└── package.json
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- [MySQL](https://www.mysql.com/) (or a compatible server such as MariaDB), running locally or remotely
- npm (bundled with Node.js)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/lkvin/eventbooking.git
   cd eventbooking
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Create the database**

   ```sql
   CREATE DATABASE eventbooking;
   ```

4. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Then fill in `.env` with your own values (see [Environment Variables](#environment-variables)).

5. **Run the migrations**

   ```bash
   npm run update-database
   ```

6. **(Optional) Load sample data**

   ```bash
   npx knex seed:run
   ```

   > ⚠️ The seed script clears every table before inserting, so only run it against a development database.

7. **Start the dev server**

   ```bash
   npm run dev
   ```

   On startup you should see `Database connected successfully` in the console, followed by the port the server is listening on.

## Environment Variables

Copy `.env.example` to `.env` and set:

| Variable            | Description                                           | Example              |
| ------------------- | ----------------------------------------------------- | -------------------- |
| `DATABASE_HOST`     | MySQL host (falls back to `127.0.0.1` when unset)     | `127.0.0.1`          |
| `DATABASE_PORT`     | MySQL port                                            | `3306`               |
| `DATABASE_USER`     | MySQL user                                            | `root`               |
| `DATABASE_PASSWORD` | MySQL password                                        | `your-password`      |
| `DATABASE_NAME`     | Database name                                         | `eventbooking`       |
| `SERVER_PORT`       | Port the API listens on                               | `3000`               |
| `JWT_SECRET`        | Secret used to sign JSON Web Tokens                   | a long random string |

> **Note:** never commit your `.env` file. If you think a variable is missing from the template, please open a separate pull request that updates `.env.example`.

## API Reference

Base URL: `http://localhost:<SERVER_PORT>/api`

### Authentication

Sign-in is a two-step flow: request an OTP, then verify it.

#### `POST /api/auth/otp/send`

Generates an OTP for the phone number. In development the code is printed to the **server console** instead of being sent by SMS.

**Request body**

```json
{
  "phoneNumber": "098765432"
}
```

**Response** `200 OK`

```json
{
  "success": true,
  "message": "OTP has been sent"
}
```

Returns `400` with `{ "success": false, "message": "Phone number is required" }` if `phoneNumber` is missing.

#### `POST /api/auth/otp/verify`

Verifies the OTP and signs the user in. Codes expire after 5 minutes and can only be used once.

**Request body**

| Field         | Type   | Required | Description                                          |
| ------------- | ------ | -------- | ---------------------------------------------------- |
| `phoneNumber` | string | yes      | The phone number the OTP was sent to                 |
| `otp`         | string | yes      | The 6-digit code from the server console            |
| `name`        | string | no       | Display name for a new user (random name if omitted) |
| `role`        | string | no       | Role for a new user (defaults to `customer`)         |

```json
{
  "phoneNumber": "098765432",
  "otp": "900294"
}
```

Returns `400` with `"Invalid OTP"` if the code is wrong or expired.

### Orders

The order logic lives in `src/model/order.model.js` and `src/controller/orders.controller.js`, and the routes are defined in `src/routes/order.route.js`.

> 🚧 **Work in progress:** the order router is not mounted in `src/index.js` yet, so these endpoints are not reachable until `app.use(...)` is added for `orderRoute`. The paths below are relative to wherever you mount it.

#### `POST /createorder`

Creates an order for a user and issues one ticket (`order_item`) per unit purchased. The whole operation runs in a single transaction, so if any zone is missing or short on stock, nothing is saved.

**Request body**

| Field           | Type   | Required | Description                                 |
| --------------- | ------ | -------- | ------------------------------------------- |
| `userId`        | string | yes      | UUID of the user placing the order          |
| `paymentMethod` | string | yes      | e.g. `ABA Pay`, `KHQR`                      |
| `cartItem`      | array  | yes      | List of `{ zone_Id, quantity }` objects     |

```json
{
  "userId": "11111111-1111-4111-8111-111111111102",
  "paymentMethod": "KHQR",
  "cartItem": [
    { "zone_Id": "44444444-4444-4444-8444-444444444402", "quantity": 2 }
  ]
}
```

**Response** `201 Created` returns the new order (with `payment_status: "pending"`, the computed `total_amount` and its `item` list). Missing fields return `400`.

#### Order model functions

| Function                                  | Description                                                          |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `createOrder(payload, cartItem)`          | Locks zones, checks and decrements stock, creates order and tickets  |
| `getOrderByUserId(userId)`                | Lists a user's orders                                                |
| `getOrderDetail(orderId)`                 | Returns one order with its tickets                                   |
| `updateOrderPayment(orderId, status)`     | Updates the payment status                                           |
| `cancelOrder(orderId)`                    | Cancels an unpaid order and restores the stock                       |

### Trying it out

The repo includes a [`.http`](.http) file with ready-made requests. Open it in VS Code with the [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension, or use `curl`:

```bash
# 1. Request an OTP (then read the code from the server console)
curl -X POST http://localhost:3000/api/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"098765432"}'

# 2. Verify it
curl -X POST http://localhost:3000/api/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"098765432","otp":"<code from console>"}'
```

## Database Schema

```mermaid
erDiagram
    users ||--o{ orders : places
    venue ||--o{ events : hosts
    events ||--o{ events_zone : "has zones"
    orders ||--o{ order_item : contains
    events_zone ||--o{ order_item : "sold as"

    users {
        uuid id PK
        string name
        string phone_number UK
    }
    venue {
        uuid id PK
        string name
        string address
    }
    events {
        uuid id PK
        string name
        uuid venue_id FK
        date date
        time start_time
        string status "default: upcoming"
    }
    events_zone {
        uuid id PK
        uuid event_id FK
        string zone
        decimal price
        int total_quan
        int remaining
    }
    orders {
        uuid id PK
        uuid user_id FK
        string payment_method
        string payment_status
        int total_amount
    }
    order_item {
        uuid id PK
        uuid order_id FK
        uuid zone_id FK
        uuid event_id FK
        decimal price_at_purchase
        boolean is_used "default: false"
    }
```

Every table except `venue` also carries `created_at` / `updated_at` timestamps. Deleting a parent row cascades to its children. `order_item` references `events_zone` through a composite key (`zone_id` + `event_id`), which guarantees a ticket's zone really belongs to its event.

### Working with migrations

```bash
npx knex migrate:latest      # apply all pending migrations
npx knex migrate:rollback    # undo the last batch
npx knex migrate:make <name> # create a new migration
npx knex seed:run            # load sample data (wipes existing rows)
```

## Scripts

| Command                   | Description                                   |
| ------------------------- | --------------------------------------------- |
| `npm run dev`             | Start the server with auto-reload (`nodemon`) |
| `npm run update-database` | Run all pending Knex migrations               |

## Roadmap

- [x] Phone OTP authentication (mock SMS)
- [x] Order creation with transactional stock control
- [x] Order cancellation with restock
- [x] Seed data for local development
- [ ] Mount the order routes and add order lookup / cancel / payment endpoints
- [ ] REST routes for venues, events and ticket zones (models are already in place)
- [ ] Issue and verify JWTs after OTP verification, plus auth middleware and role-based access
- [ ] Payment integration and QR-code ticket generation
- [ ] Ticket check-in (`is_used`) endpoint
- [ ] Automated tests
- [ ] Replace the mock SMS agent with a real SMS provider for production

## Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push the branch: `git push origin feature/my-feature`
5. Open a pull request

Found a bug or have an idea? [Open an issue](https://github.com/lkvin/eventbooking/issues).

## License

Distributed under the ISC License.
