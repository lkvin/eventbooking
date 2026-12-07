# 🎟️ Event Booking System API

A backend REST API for booking event tickets, built with **Node.js**, **Express**, **Knex.js** and **MySQL**. It follows an MVC-style structure, signs users in with a phone-number OTP (delivered by a local mock SMS agent), issues **JWTs**, and protects routes with **role-based access control** (customer, crew, admin).

![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Knex](https://img.shields.io/badge/Knex.js-3-D26B38)
![MySQL](https://img.shields.io/badge/MySQL-mysql2-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/license-ISC-blue)

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Authentication and Roles](#authentication-and-roles)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Scripts](#scripts)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

- 📱 Passwordless sign-in with a phone number and a 6-digit OTP (single use, 5-minute lifetime)
- 🔑 JWT sessions that carry the user id and role, verified by auth middleware
- 🛡️ Role-based access control: `customer`, `crew` and `admin`
- 🧪 Local mock SMS agent: OTP codes are printed to the server console, so no SMS provider is needed in development
- 🏟️ REST endpoints for venues, events and ticket zones, with pagination
- 🛒 Order creation inside a database transaction: stock is locked per ticket zone, checked, decremented, and the order and its tickets are written together or not at all
- ↩️ Order cancellation that restocks the tickets (pending orders only)
- 🙋 Customers can only view and cancel their own orders; payment status updates are admin-only
- 💰 Price snapshot per ticket (`price_at_purchase`), so later price changes never affect past orders
- 🌱 Seed data for local development (users, venues, events, zones and sample orders)
- 🗄️ Versioned database migrations with Knex, UUID primary keys on every table

## Tech Stack

| Layer         | Technology                                  |
| ------------- | ------------------------------------------- |
| Runtime       | Node.js (ES modules)                        |
| Web framework | Express 5                                   |
| Query builder | Knex.js 3                                   |
| Database      | MySQL (via `mysql2`)                        |
| Auth          | Phone OTP (mock SMS) + `jsonwebtoken` (JWT) |
| Config        | `dotenv`                                    |
| Dev tooling   | `nodemon`                                   |

## Project Structure

```
eventbooking/
├── db/
│   ├── migrations/          # Knex migrations (schema history)
│   └── seeds/               # Sample data for local development
├── src/
│   ├── config/              # Database connection
│   ├── controller/          # Request handlers (auth, events, event zones, orders, venues)
│   ├── middleware/          # auth.middleware.js: verifyToken, requireRole
│   ├── model/               # Data access (users, venues, events, zones, orders)
│   ├── routes/              # Route definitions (auth, events, event zones, orders, venues)
│   ├── service/             # Services (mock SMS / OTP)
│   ├── utils/               # Shared helpers (JWT service, response formatting)
│   └── index.js             # App entry point
├── .env.example             # Environment variable template
├── .http                    # Ready-to-run sample requests
├── knexfile.js              # Knex configuration
└── package.json
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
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

   Then open `.env`, make sure the variables are not commented out, and fill in your own values (see [Environment Variables](#environment-variables)).

5. **Run the migrations and (optionally) load sample data**

   ```bash
   npm run update-database
   npm run seed
   ```

   > ⚠️ The seed script clears every table before inserting, so only run it against a development database.

   To rebuild the database from scratch in one step, use `npm run reset-db`.

6. **Start the dev server**

   ```bash
   npm run dev
   ```

   On startup you should see `Database connected successfully` in the console, followed by the port the server is listening on.

## Environment Variables

Copy `.env.example` to `.env` and set:

| Variable            | Description                                       | Example              |
| ------------------- | ------------------------------------------------- | -------------------- |
| `DATABASE_HOST`     | MySQL host (falls back to `127.0.0.1` when unset) | `127.0.0.1`          |
| `DATABASE_PORT`     | MySQL port                                        | `3306`               |
| `DATABASE_USER`     | MySQL user                                        | `root`               |
| `DATABASE_PASSWORD` | MySQL password                                    | `your-password`      |
| `DATABASE_NAME`     | Database name                                     | `eventbooking`       |
| `SERVER_PORT`       | Port the API listens on (default `3000`)          | `3000`               |
| `JWT_SECRET`        | Secret used to sign and verify JSON Web Tokens    | a long random string |

> **Note:** never commit your `.env` file. If you think a variable is missing from the template, please open a separate pull request that updates `.env.example`.

## Authentication and Roles

1. Request an OTP with `POST /api/auth/otp/send` (the code appears in the server console).
2. Verify it with `POST /api/auth/otp/verify`. The response contains a JWT `token`.
3. Send the token on protected requests:

   ```
   Authorization: Bearer <token>
   ```

The token payload holds the user `id` and `role`. Missing or invalid tokens return `401`; a valid token without the required role returns `403`.

| Role       | Purpose                                                                     |
| ---------- | --------------------------------------------------------------------------- |
| `customer` | Default for every new signup. Browses events, places and cancels own orders |
| `crew`     | Event staff. Can manage venues and events                                   |
| `admin`    | Full access, including updating order payment status                        |

New users always start as `customer`. Admins and crew are assigned by an administrator or through the seed data, never through public signup.

**Seed accounts** (after `npm run seed`):

| Name      | Phone number   | Role       |
| --------- | -------------- | ---------- |
| Dara Sok  | `010203040` | `admin`    |
| Srey Leak | `010203041` | `customer` |

> Because the role is stored in the token, a role change takes effect the next time the user signs in.

## API Reference

Base URL: `http://localhost:<SERVER_PORT>/api`

The Access column shows what a route needs: **Public** needs no token, **Token** needs any valid token, and role names need a token with one of those roles.

### Authentication

| Method | Endpoint           | Access | Description                        |
| ------ | ------------------ | ------ | ---------------------------------- |
| POST   | `/auth/otp/send`   | Public | Generate an OTP for a phone number |
| POST   | `/auth/otp/verify` | Public | Verify the OTP and receive a JWT   |

**`POST /api/auth/otp/send`**

```json
{ "phoneNumber": "010203041" }
```

Returns `400` if `phoneNumber` is missing. In development the code is printed to the server console.

**`POST /api/auth/otp/verify`**

| Field         | Type   | Required | Description                                          |
| ------------- | ------ | -------- | ---------------------------------------------------- |
| `phoneNumber` | string | yes      | The phone number the OTP was sent to                 |
| `otp`         | string | yes      | The 6-digit code from the server console             |
| `name`        | string | no       | Display name for a new user (random name if omitted) |

Codes expire after 5 minutes and can only be used once. The response returns the JWT as `token`.

### Venues

| Method | Endpoint     | Access      | Description                        |
| ------ | ------------ | ----------- | ---------------------------------- |
| GET    | `/venues`     | Public      | List venues (`?page=1&limit=10`)   |
| GET    | `/venues/:id` | Public      | Get one venue                      |
| POST   | `/venues`     | admin, crew | Create a venue (`name`, `address`) |
| PUT    | `/venues/:id` | admin, crew | Update a venue                     |
| DELETE | `/venues/:id` | admin, crew | Delete a venue                     |

### Events

| Method | Endpoint      | Access  | Description                      |
| ------ | ------------- | ------- | -------------------------------- |
| GET    | `/events`     | Public  | List events (`?page=1&limit=10`) |
| GET    | `/events/:id` | Public  | Get one event                    |
| POST   | `/events`     | admin, crew | Create an event              |
| PUT    | `/events/:id` | admin, crew | Update an event              |
| DELETE | `/events/:id` | admin, crew | Delete an event              |

Create and update accept `name`, `venueID`, `date` and `startTime`.

### Ticket zones

| Method | Endpoint                      | Access  | Description                 |
| ------ | ----------------------------- | ------- | --------------------------- |
| GET    | `/events-zone`                | Public  | List all zones (paginated)  |
| GET    | `/events-zone/event/:eventId` | Public  | List the zones of one event |
| GET    | `/events-zone/:id`            | Public  | Get one zone                |
| POST   | `/events-zone`                | Public* | Create a zone               |
| PUT    | `/events-zone/:id`            | Public* | Update a zone               |
| DELETE | `/events-zone/:id`            | Public* | Delete a zone               |

Create accepts `eventID`, `zone`, `price` and `totalQuan`; a new zone starts with `remaining` equal to `totalQuan`.

> \* Ticket zone write routes are not restricted by role yet. Limiting them to `admin` and `crew` is on the roadmap.

### Orders

All order endpoints require a token. The user is taken from the token, never from the request body.

| Method | Endpoint                  | Access | Description                                          |
| ------ | ------------------------- | ------ | ---------------------------------------------------- |
| POST   | `/order/createorder`      | Token  | Create an order for the signed-in user               |
| GET    | `/order`                  | Token  | List the signed-in user's orders                     |
| GET    | `/order/:orderId`         | Token  | Get one order with its tickets (own orders only)     |
| PUT    | `/order/:orderId/cancel`  | Token  | Cancel an unpaid order and restock (own orders only) |
| PUT    | `/order/:orderId/payment` | admin  | Update the payment status                            |

**`POST /api/order/createorder`**

| Field           | Type   | Required | Description                             |
| --------------- | ------ | -------- | --------------------------------------- |
| `paymentMethod` | string | yes      | e.g. `ABA Pay`, `KHQR`                  |
| `cartItem`      | array  | yes      | List of `{ zone_Id, quantity }` objects |

```json
{
  "paymentMethod": "KHQR",
  "cartItem": [
    { "zone_Id": "44444444-4444-4444-8444-444444444402", "quantity": 2 }
  ]
}
```

The whole operation runs in a single transaction: zone rows are locked, stock is checked and decremented, and the order and one ticket (`order_item`) per unit are inserted. If any zone is missing or short on stock, nothing is saved. A successful call returns `201` with `payment_status: "pending"`, the computed `total_amount` and the ticket list.

### Trying it out

The repo includes a [`.http`](.http) file with ready-made requests. Open it in VS Code with the [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension, or use `curl`:

```bash
# 1. Request an OTP (then read the code from the server console)
curl -X POST http://localhost:3000/api/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"010203041"}'

# 2. Verify it and copy the token from the response
curl -X POST http://localhost:3000/api/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"010203041","otp":"<code from console>"}'

# 3. Call a protected endpoint
curl http://localhost:3000/api/order \
  -H "Authorization: Bearer <token>"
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
        string role "customer, crew or admin"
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

Add a new migration for every schema change instead of editing one that has already been applied.

## Scripts

| Command                   | Description                                    |
| ------------------------- | ---------------------------------------------- |
| `npm run dev`             | Start the server with auto-reload (`nodemon`)  |
| `npm run update-database` | Run all pending Knex migrations                |
| `npm run seed`            | Load sample data (wipes existing rows)         |
| `npm run reset-db`        | Roll back everything, migrate again and seed   |

## Roadmap

- [x] Phone OTP authentication (mock SMS)
- [x] JWT issuing, auth middleware and role-based access
- [x] Order creation with transactional stock control
- [x] Order lookup, cancellation with restock, and admin payment update
- [x] REST routes for venues, events and ticket zones
- [x] Seed data for local development
- [x] Restrict ticket zone write routes to admins and crew
- [x] Admin endpoint to promote users to `crew` or `admin`
- [ ] Ticket check-in for crew (using the `is_used` flag)
- [ ] QR-code ticket generation
- [ ] Payment integration
- [ ] Automated tests
- [ ] Replace the mock SMS agent with a real SMS provider for production

## Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push the branch: `git push origin feature/my-feature`
5. Open a pull request

Please keep each pull request focused on one feature and avoid editing files outside your assigned area. Found a bug or have an idea? [Open an issue](https://github.com/lkvin/eventbooking/issues).

## License

Distributed under the ISC License.
