# 🎟️ Event Booking System API

A backend REST API for selling event tickets safely. People sign in with a phone-number OTP, browse venues, events and ticket zones, and place orders. Every order runs inside a database transaction that locks the ticket stock, so a zone is never oversold, even when many buyers order at the same moment. Access is controlled with **JWT** sessions and **role-based permissions** (customer, crew, admin).

Built with **Node.js**, **Express 5**, **Knex.js** and **MySQL** by a team working through feature branches and pull requests.

![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Knex](https://img.shields.io/badge/Knex.js-3-D26B38)
![MySQL](https://img.shields.io/badge/MySQL-mysql2-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/license-ISC-blue)

## Table of Contents

- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Authentication and roles](#authentication-and-roles)
- [API reference](#api-reference)
- [Database schema](#database-schema)
- [How overselling is prevented](#how-overselling-is-prevented)
- [Scripts](#scripts)
- [Testing the API](#testing-the-api)
- [Known issues](#known-issues)
- [Roadmap](#roadmap)
- [Team and workflow](#team-and-workflow)
- [License](#license)

## What it does

- 📱 **Passwordless sign-in:** request a one-time code for a phone number, verify it, and receive a JWT. A new phone number creates an account automatically.
- 🏟️ **Venues, events and ticket zones:** browse with pagination; admins and crew manage them.
- 🛒 **Orders:** buy tickets from one or more zones in a single request. The user comes from the token, never from the request body.
- 🔒 **No overselling:** stock is locked, checked and decremented inside one transaction, and the order and its tickets are saved together or not at all.
- ↩️ **Cancellation:** a customer can cancel their own unpaid order, and the tickets return to stock.
- 💰 **Price snapshot:** each ticket stores the price paid, so later price changes never rewrite past orders.
- 🛡️ **Role-based access:** customers, crew and admins get different permissions.
- 👤 **Profile management:** users can change their own name and phone number; admins can change a user's role.
- 🧪 **Mock SMS agent:** OTP codes are printed to the server console, so no SMS provider is needed for development.
- 🌱 **Migrations and seed data** for a repeatable local setup.

## Tech stack

| Layer         | Technology                                  |
| ------------- | ------------------------------------------- |
| Runtime       | Node.js (ES modules)                        |
| Web framework | Express 5                                   |
| Query builder | Knex.js 3 (queries, transactions, migrations, seeds) |
| Database      | MySQL (via `mysql2`)                        |
| Auth          | Phone OTP (mock SMS) + `jsonwebtoken`       |
| Config        | `dotenv`                                    |
| Dev tooling   | `nodemon`, `.http` request files            |

## Project structure

```
eventbooking/
├── .github/CODEOWNERS       # Review ownership
├── db/
│   ├── migrations/          # Knex migrations (schema history)
│   └── seeds/               # Sample data for local development
├── src/
│   ├── config/              # Database connection
│   ├── controller/          # Request handlers (auth, user, venue, events, zones, orders)
│   ├── middleware/          # auth.middleware.js: verifyToken, requireRole
│   ├── model/               # Data access through Knex
│   ├── routes/              # Route definitions and their guards
│   ├── service/             # Mock SMS / OTP service
│   ├── utils/               # JWT service, response helpers
│   └── index.js             # App entry point
├── .env.example             # Environment variable template
├── .http, event.http, eventZone.http, user.http   # Ready-to-run sample requests
├── knexfile.js              # Knex configuration
└── package.json
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer (verified with Node.js 22)
- [MySQL](https://www.mysql.com/) or a compatible server such as MariaDB (verified with MariaDB 10.11)
- npm

### Installation

1. **Clone and install**

   ```bash
   git clone https://github.com/lkvin/eventbooking.git
   cd eventbooking
   npm install
   ```

2. **Create the database**

   ```sql
   CREATE DATABASE eventbooking;
   ```

3. **Configure the environment**

   ```bash
   cp .env.example .env
   ```

   Open `.env`, remove the leading `#` from each variable line (the template ships with them commented out), and fill in your values. See [Environment variables](#environment-variables).

4. **Create the tables and load sample data**

   ```bash
   npm run update-database
   npm run seed
   ```

   > ⚠️ The seed script clears every table before inserting. Run it only against a development database. `npm run reset-db` rolls everything back, migrates again and seeds in one step.

5. **Start the server**

   ```bash
   npm run dev
   ```

   You should see `Database connected successfully` and the port the server listens on (default `3000`).

## Environment variables

| Variable            | Description                                    | Example         |
| ------------------- | ---------------------------------------------- | --------------- |
| `DATABASE_HOST`     | MySQL host                                     | `127.0.0.1`     |
| `DATABASE_PORT`     | MySQL port                                     | `3306`          |
| `DATABASE_USER`     | MySQL user                                     | `root`          |
| `DATABASE_PASSWORD` | MySQL password                                 | `your-password` |
| `DATABASE_NAME`     | Database name                                  | `eventbooking`  |
| `SERVER_PORT`       | Port the API listens on (default `3000`)       | `3000`          |
| `JWT_SECRET`        | Secret used to sign and verify JSON Web Tokens | a long random string |

Never commit your real `.env` file.

## Authentication and roles

1. `POST /api/auth/otp/send` with a phone number. The code is printed in the server console.
2. `POST /api/auth/otp/verify` with the phone number and code. The response contains the JWT in `data.token`.
3. Send the token on protected requests:

   ```
   Authorization: Bearer <token>
   ```

The token carries the user `id` and `role`. A missing or invalid token returns `401`; a valid token without the required role returns `403`.

| Role       | Can do                                                                                  |
| ---------- | --------------------------------------------------------------------------------------- |
| `customer` | Browse events, create orders, view and cancel their own orders, edit their own profile  |
| `crew`     | Everything a customer can, plus create, edit and delete venues, events and ticket zones |
| `admin`    | Everything crew can, plus update payment status and change any user's role              |

Because the role is stored in the token, a role change applies the next time the user signs in.

**Seed accounts** (after `npm run seed`):

| Name         | Phone number | Role       |
| ------------ | ------------ | ---------- |
| Dara Sok     | `010203040`  | `admin`    |
| Srey Leak    | `010203041`  | `customer` |
| Vannak Chan  | `010203042`  | `customer` |

## API reference

Base URL: `http://localhost:<SERVER_PORT>/api`

Responses use one shape: `{ "success": true|false, "message": "...", "data": ... }`.

### Authentication, `/auth`

| Method | Endpoint       | Access | Description                         |
| ------ | -------------- | ------ | ----------------------------------- |
| POST   | `/otp/send`    | Public | Generate an OTP for a phone number  |
| POST   | `/otp/verify`  | Public | Verify the OTP and receive a JWT    |

`/otp/send` body: `{ "phoneNumber": "010203041" }`
`/otp/verify` body: `phoneNumber`, `otp`, and optionally `name` for a new account. A code can be used once.

### Users, `/user`

| Method | Endpoint          | Access | Body              | Description                          |
| ------ | ----------------- | ------ | ----------------- | ------------------------------------ |
| PUT    | `/name`           | Token  | `name`            | Change your own name                 |
| PUT    | `/phone-number`   | Token  | `phoneNumber`     | Change your own phone number         |
| PUT    | `/:userId/role`   | admin  | `role`            | Change a user's role                 |

### Venues, `/venues`

| Method | Endpoint | Access      | Description                        |
| ------ | -------- | ----------- | ---------------------------------- |
| GET    | `/`      | Public      | List venues (`?page=1&limit=10`)   |
| GET    | `/:id`   | Public      | Get one venue                      |
| POST   | `/`      | admin, crew | Create a venue (`name`, `address`) |
| PUT    | `/:id`   | admin, crew | Update a venue                     |
| DELETE | `/:id`   | admin, crew | Delete a venue                     |

### Events, `/events`

| Method | Endpoint | Access      | Description                                                    |
| ------ | -------- | ----------- | -------------------------------------------------------------- |
| GET    | `/`      | Public      | List events (`?page=1&limit=10`)                               |
| GET    | `/:id`   | Public      | Get one event                                                  |
| POST   | `/`      | admin, crew | Create an event (`name`, `venueID`, `date`, `startTime`)       |
| PUT    | `/:id`   | admin, crew | Update an event                                                |
| DELETE | `/:id`   | admin, crew | Delete an event                                                |

### Ticket zones, `/events-zone`

| Method | Endpoint           | Access      | Description                                                      |
| ------ | ------------------ | ----------- | ---------------------------------------------------------------- |
| GET    | `/`                | Public      | List zones (paginated)                                           |
| GET    | `/event/:eventId`  | Public      | List the zones of one event                                      |
| GET    | `/:id`             | Public      | Get one zone                                                     |
| POST   | `/`                | admin, crew | Create a zone (`eventID`, `zone`, `price`, `totalQuan`)          |
| PUT    | `/:id`             | admin, crew | Update a zone                                                    |
| DELETE | `/:id`             | admin, crew | Delete a zone                                                    |

### Orders, `/order`

All order endpoints need a token. The user is always taken from the token.

| Method | Endpoint                 | Access | Description                                          |
| ------ | ------------------------ | ------ | ---------------------------------------------------- |
| POST   | `/createorder`           | Token  | Create an order for the signed-in user               |
| GET    | `/`                      | Token  | List your orders                                     |
| GET    | `/:orderId`              | Token  | Get one of your orders with its tickets              |
| PUT    | `/:orderId/cancel`       | Token  | Cancel your unpaid order and restock the tickets     |
| PUT    | `/:orderId/payment`      | admin  | Update an order's payment status                     |

`POST /order/createorder` body:

```json
{
  "paymentMethod": "KHQR",
  "cartItem": [
    { "zone_Id": "<zone id>", "quantity": 2 }
  ]
}
```

A successful call returns `201` with the order (`payment_status` is `pending`), the server-computed `total_amount` and the list of tickets. If any zone is missing or lacks stock, nothing is saved.

## Database schema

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
        string role "default: customer"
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

All tables use UUID primary keys, and every table except `venue` has `created_at` and `updated_at`. Deleting a parent row cascades to its children. `order_item` references `events_zone` through a composite key (`zone_id` + `event_id`), so a ticket's zone always belongs to its event.

Useful migration commands:

```bash
npx knex migrate:latest       # apply pending migrations
npx knex migrate:rollback     # undo the last batch
npx knex migrate:make <name>  # create a new migration
```

Add a new migration for every schema change instead of editing one that has already been applied.

## How overselling is prevented

Creating an order runs in one transaction:

1. Lock the requested zone rows (`FOR UPDATE`).
2. Check that enough tickets remain.
3. Decrement `remaining`.
4. Insert the order and one `order_item` per ticket, with `price_at_purchase`.
5. Commit. If anything fails, roll back and save nothing.

Two buyers ordering the same zone at the same time are processed one after the other, so the second sees the updated stock. In a test with 50 simultaneous buyers and 10 tickets, stock never went below zero and no ticket was sold twice (see [Known issues](#known-issues) for the last-ticket boundary).

## Scripts

| Command                   | Description                                       |
| ------------------------- | ------------------------------------------------- |
| `npm run dev`             | Start the server with auto-reload (`nodemon`)     |
| `npm run update-database` | Run all pending Knex migrations                   |
| `npm run seed`            | Load sample data (wipes existing rows)            |
| `npm run reset-db`        | Roll back, migrate again and seed                 |

## Testing the API

The repo includes ready-made request files: `.http` (auth and orders), `event.http`, `eventZone.http` and `user.http`. Open them in VS Code with the [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension and click **Send Request**, or use `curl`:

```bash
# 1. Request an OTP, then read the code from the server console
curl -X POST http://localhost:3000/api/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"010203041"}'

# 2. Verify it and copy data.token from the response
curl -X POST http://localhost:3000/api/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"010203041","otp":"<code from console>"}'

# 3. Call a protected endpoint
curl http://localhost:3000/api/order \
  -H "Authorization: Bearer <token>"
```

There is no automated test suite yet.

## Known issues

These were found while running the final version against a seeded database.

- **Role at signup:** `POST /auth/otp/verify` accepts a `role` field, so a new account can choose its own role. Roles should only be set by the server.
- **Role names:** the role endpoint accepts `customer`, `admin` and `staff`, while the route guards check `crew`. Until they match, a user cannot be made `crew` through the API.
- **Creating zones:** `POST /events-zone` fails with a server error because `remaining` is not set on insert.
- **Last tickets:** an order for exactly the remaining quantity is rejected (the stock check uses `<=`). Stock is never oversold, but the final ticket of a zone cannot be bought.
- **OTP expiry:** the expiry time is saved as `expireAt` but checked as `expiresAt`, so codes never expire.
- **Phone number change:** it is not re-verified with an OTP.
- **Environment template:** `.env.example` has every variable commented out.
- **Tokens** last 30 days and carry the role.

## Roadmap

- [x] Phone OTP login with a mock SMS agent
- [x] JWT sessions and role-based access control
- [x] Transactional ordering with row locking
- [x] Order lookup, cancellation with restock, admin payment update
- [x] Venue, event and ticket zone management
- [x] User profile and role endpoints
- [x] Ticket check-in for crew (using `order_item.is_used`)
- [ ] QR-code tickets
- [ ] Real SMS provider and payment gateway
- [ ] Automated tests
- [ ] Web front end and Swagger documentation
- [ ] Deployment with a hosted MySQL database

## Team and workflow

The project leader assigns each teammate a module, reviews every pull request and merges into `main`. Work happens on feature branches (`feature/auth`, `feature/orders`, `feature/venue`, `feature/events`, `feature/jwt-implementation`, `feature/user` and others) and reaches `main` through numbered pull requests; a `CODEOWNERS` file defines the reviewer. Contributors only change files in their assigned module, and a pull request that touches unrelated files or breaks working code is not merged. See all [contributors](https://github.com/lkvin/eventbooking/graphs/contributors).

To contribute: create a branch (`git checkout -b feature/my-feature`), commit, push, and open a pull request. Report bugs through [issues](https://github.com/lkvin/eventbooking/issues).

## License

Distributed under the ISC License.
