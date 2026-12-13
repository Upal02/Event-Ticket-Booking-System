# EVENTSPACE – Event Ticket Booking System

**Eventspace** is a full-stack web application designed to make discovering events and booking tickets easier.

The platform connects three types of users: **Customers, Vendors (Event Organisers), and Administrators**. Customers can explore events and book tickets, vendors can submit and manage their events, and administrators can manage the entire platform.

The project demonstrates a complete event booking workflow, from user registration and event creation to event approval, ticket booking, payment processing, and booking management.

---

## 1. Project Objectives

The main objectives of this project are:

- Provide customers with a convenient platform to discover and book events.
- Allow event organisers to submit events and manage their event requests.
- Provide administrators with complete control over users, vendors, events, and bookings.
- Implement secure authentication and role-based access control.
- Maintain accurate ticket availability and prevent overbooking.
- Demonstrate practical integration between frontend, backend, and database technologies.

## 2. Main Features

### Customer Portal

Customers can:

- Register and log in using email or phone number.
- Verify their registration through OTP verification.
- Select a city to discover available events.
- Browse movies, concerts, and private events.
- Search and explore events.
- View event descriptions, venue details, and ticket availability.
- Select ticket categories and quantities.
- Book tickets through the checkout process.
- Complete simulated payments and receive booking confirmation.
- View booking history.
- Manage their wishlist and profile information.

### Vendor Portal

Vendors (event organisers) can:

- Register and log in to their dedicated portal.
- Access a dashboard displaying important statistics.
- Submit new event requests for administrator approval.
- Provide event information, posters, schedules, venues, and ticket categories.
- Track pending, approved, and rejected event requests.
- View administrator remarks on reviewed requests.
- View approved and published events.
- Monitor ticket sales.
- Manage their business profile.

### Administrator Portal

Administrators have access to the main platform management system.

They can:

- View dashboard statistics and reports.
- View and manage registered customers.
- View and manage registered vendors.
- Activate or suspend customer and vendor accounts.
- Review event requests submitted by vendors.
- Approve or reject requests with remarks.
- Publish approved events.
- Create, edit, publish, cancel, and delete events.
- View all customer bookings.
- Cancel bookings and manage refund status.
- Monitor the overall activity of the platform.

**Note:** Event approval and event publishing are two separate operations. An administrator must approve a vendor's request before publishing it.

---

## 3. Technology Stack

The application is developed using the following technologies:

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Routing | React Router |
| State Management | Redux Toolkit, React Redux |
| API Communication | Axios |
| Styling | Tailwind CSS |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma ORM 7 |
| Authentication | JWT, bcrypt |
| Validation | Joi |
| Testing | Vitest, Supertest |

### Frontend

The frontend is developed using React and TypeScript.

Redux Toolkit is used for managing application state, while Axios handles communication with the backend APIs.

The application includes separate interfaces and protected routes for customers, vendors, and administrators.

### Backend

The backend is built using Node.js, Express, and TypeScript.

It follows a structured architecture with separate routes, controllers, services, middleware, validators, and utility functions.

The backend handles authentication, authorization, event management, ticket inventory, bookings, and payments.

### Database

PostgreSQL is used to store application data.

Prisma ORM manages database operations, schema definitions, and migrations.

The database includes records for users, customer profiles, vendor profiles, cities, venues, events, event requests, ticket categories, bookings, payments, and wishlists.

---

## 4. How the Application Works

### User Registration and Authentication

Customers and vendors can register through their respective registration forms.

The backend validates registration details and uses OTP verification before creating the account.

Passwords are hashed using bcrypt, and successful authentication generates a JWT used for protected API requests.

Administrators do not have a public registration option. Their accounts are created through the database seed or admin provisioning process.

### Event Submission and Approval

The vendor and administrator workflows are connected.

1. A vendor submits an event request.
2. The request is stored with a pending status.
3. The administrator reviews the request.
4. The administrator approves or rejects it with remarks.
5. Once approved, the administrator can publish the event.
6. Published events become available to customers for booking.

This process ensures that vendors cannot directly publish events without administrator approval.

### Ticket Booking and Payment

The customer booking process works as follows:

1. Customers select an event and choose their preferred ticket category.
2. They select the number of tickets they want to book.
3. The backend checks ticket availability and calculates the booking amount.
4. A pending booking is created.
5. The customer proceeds to the simulated payment process.
6. On successful payment, the booking is confirmed and ticket inventory is updated.
7. Customers can view their booking confirmation and booking history.

The backend uses database transactions and conditional inventory updates to prevent overselling.

If payment fails, the booking remains pending and ticket inventory is not reduced.

---

## 5. Project Structure

The repository is organised into two main directories:

```text
Event-Ticket-Booking-System/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── scripts/
│   │
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   └── types/
│   │
│   ├── .env.example
│   └── package.json
│
└── README.md
```

### Important Directories

- `frontend/src/components/` – Reusable UI components.
- `frontend/src/pages/` – Application pages for different user roles.
- `frontend/src/services/` – Axios configuration and API service functions.
- `frontend/src/store/` – Redux store and state management slices.
- `backend/src/routes/` – API route definitions.
- `backend/src/controllers/` – Request handling.
- `backend/src/services/` – Main application business logic.
- `backend/src/middleware/` – Authentication and authorization.
- `backend/src/validators/` – Request validation using Joi.
- `backend/prisma/` – Database schema, migrations, and seed data.
- `backend/tests/` – Backend automated tests.

---

## 6. Installation and Setup

Follow the steps below to run the application locally.

### Prerequisites

Install the following before starting:

- Node.js 20 or above
- npm
- PostgreSQL 14 or above
- Git

### Step 1: Clone the Repository

Open your terminal and run:

```powershell
git clone https://github.com/Upal02/Event-Ticket-Booking-System.git

cd Event-Ticket-Booking-System
```

### Step 2: Create the Database

Open PostgreSQL using pgAdmin or the PostgreSQL terminal.

Create a new database:

```sql
CREATE DATABASE event_ticket_booking;
```

Make sure your PostgreSQL server is running.

### Step 3: Backend Setup

Open a terminal inside the project directory.

Navigate to the backend:

```powershell
cd backend
```

Install the required packages:

```powershell
npm install
```

Create your backend environment file:

```powershell
Copy-Item .env.example .env
```

Open `backend/.env` and configure the environment variables.

#### Example Backend Environment Configuration

Below is an example of how your `backend/.env` file should look:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/event_ticket_booking"
JWT_SECRET="your_super_secret_random_jwt_key_change_this"
JWT_EXPIRES_IN="1d"
PORT=5000
FRONTEND_URL="http://localhost:5173"
DEV_OTP="0000"
```

**Understanding the configuration:**

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@localhost:5432/event_ticket_booking` |
| `JWT_SECRET` | Secret used for signing authentication tokens | A long random secret |
| `JWT_EXPIRES_IN` | JWT expiration time | `1d` |
| `PORT` | Backend server port | `5000` |
| `FRONTEND_URL` | Frontend URL allowed by CORS | `http://localhost:5173` |
| `DEV_OTP` | Development OTP | `0000` |

**Important:**

- Replace `postgres` with your PostgreSQL username if it is different.
- Replace `your_password` with your actual PostgreSQL password.
- Make sure the database name matches the database you created.
- Use a strong random value for `JWT_SECRET`.
- The examples above are for local development.

If your PostgreSQL password contains special characters such as `@`, `#`, or `/`, URL-encode those characters in the connection string.

After configuring the environment, execute:

```powershell
npm run db:migrate
npm run db:generate
npm run seed
```

These commands will:

- Apply database migrations.
- Generate the Prisma client.
- Insert sample users, events, venues, and bookings.

Finally, start the backend server:

```powershell
npm run dev
```

Backend URL:

`http://localhost:5000`

### Step 4: Frontend Setup

Open a **new terminal** while keeping the backend terminal running.

Navigate to the frontend directory from the project root:

```powershell
cd frontend
```

Install the required packages:

```powershell
npm install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

Open `frontend/.env` and configure the following:

#### Example Frontend Environment Configuration

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**Understanding the configuration:**

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL used by the frontend to communicate with the backend API | `http://localhost:5000/api` |

For local development, the example value can be used directly as long as the backend is running on port `5000`.

If you change the backend port or deploy the backend elsewhere, update this URL accordingly.

Start the frontend:

```powershell
npm run dev
```

Frontend URL:

`http://localhost:5173`

**Important:** Both the frontend and backend must be running for the application to work correctly.

---

## 7. Demo Login Credentials

The project includes preconfigured demo accounts for testing the different user roles.

These accounts are automatically created when you run the backend seed command:

```powershell
npm run seed
```

You can log in using either your **email address or mobile number** with the corresponding password.

### Administrator Account

| Login Email / Username | Password |
|---|---|
| admin@eventspace.example.com (or `admin`) | Admin@12345 |

### Customer Accounts

| Name | Email | Mobile Number | Password |
|---|---|---|---|
| Priya Sharma | priya.customer@example.com | +917000000101 | Customer@123 |
| Arjun Mehta | arjun.customer@example.com | +917000000102 | Customer@123 |
| Neha Iyer | neha.customer@example.com | +917000000103 | Customer@123 |
| Rohit Verma | rohit.customer@example.com | +917000000104 | Customer@123 |
| Sana Khan | sana.customer@example.com | +917000000105 | Customer@123 |

### Vendor Accounts

| Name | Business Name | Email | Mobile Number | Password |
|---|---|---|---|---|
| Kabir Malhotra | Pulse Live Entertainment | pulse.vendor@example.com | +917000000201 | Vendor@123 |
| Meera Joshi | Stagecraft Events | stagecraft.vendor@example.com | +917000000202 | Vendor@123 |
| Vikram Rao | Bright Minds Workshops | brightminds.vendor@example.com | +917000000203 | Vendor@123 |

### Login Pages

- **Customer:** `http://localhost:5173/`
- **Vendor:** `http://localhost:5173/login/vendor`
- **Administrator:** `http://localhost:5173/login/admin`

### Additional Information

- Customers and vendors can log in using either their registered email address or mobile number.
- Use the password assigned to the respective demo account.
- During new customer or vendor registration, use the development OTP `0000`.
- These accounts are sample accounts created for local development and demonstration purposes.

---

## 8. Database and Sample Data

The application uses PostgreSQL with Prisma ORM.

The database stores information related to:

- Users and account roles.
- Customer and vendor profiles.
- Pending registrations and OTP verification.
- Cities and venues.
- Events and vendor event requests.
- Ticket categories and available inventory.
- Customer bookings and booking items.
- Payment records.
- Customer wishlists.

The seed script inserts sample data, including:

- 8 cities.
- 12 venues.
- 26 events.
- 1 administrator.
- 5 customers.
- 3 vendors.
- Sample event requests in different approval states.
- 8 bookings with payment records.
- 5 wishlist entries.

The seed operation is designed to be safe to run again without creating duplicate sample records or overwriting existing accounts.

### Database Commands

Run these commands from the `backend/` directory.

| Command | Purpose |
|---|---|
| `npm run db:migrate` | Apply existing database migrations |
| `npm run db:migrate:dev` | Create a development migration |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:validate` | Validate database schema |
| `npm run seed` | Insert sample data |

---

## 9. Useful Development Commands

### Backend Commands

Run these commands from the `backend/` directory.

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build backend for production |
| `npm start` | Start production server |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run backend tests |

### Frontend Commands

Run these commands from the `frontend/` directory.

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build frontend for production |
| `npm run preview` | Preview production build |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run ESLint |

---

## 10. Security and Reliability

The application includes several backend protections:

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization for customers, vendors, and administrators.
- Protected API routes.
- Joi request validation.
- Rejection of unknown request fields.
- Ownership checks for customer bookings.
- Database transactions for successful bookings.
- Conditional ticket inventory updates to prevent overselling.
- Account status checks to prevent inactive users from accessing protected features.

The backend is responsible for validating booking quantities, ticket prices, and availability rather than trusting values sent by the frontend.

---

## 11. Testing

Automated tests are included to verify important application functionality.

Backend tests use Vitest and Supertest and cover:

- Authentication and OTP verification.
- Authentication middleware and authorization.
- Booking and payment workflows.
- Vendor event submission and administrator approval.
- Administrator management operations.

To run the tests, make sure the PostgreSQL database is configured, migrated, and seeded.

### Backend Tests

```powershell
cd backend
npm run typecheck
npm run db:validate
npm test
```

### Frontend Checks

```powershell
cd frontend
npm run typecheck
npm run lint
npm run build
```

---

## 12. Production Build

To create production builds:

### Backend

```powershell
cd backend
npm run build
npm start
```

### Frontend

```powershell
cd frontend
npm run build
npm run preview
```

The frontend production files are generated inside `frontend/dist`, while the backend build is generated inside `backend/dist`.

For production deployment, configure the database connection, JWT secret, frontend URL, and frontend API URL for the deployed environment.

---

## 13. Current Limitations

This project is currently developed as a demonstration and learning application.

Some functionalities are simulated:

- **OTP Verification:** Uses a development OTP (`0000`). No actual SMS or email verification service is connected.
- **Payment Gateway:** Payments are simulated. No real payment gateway is integrated, and no actual money is charged.
- **Event Posters:** Vendor-uploaded posters are stored as data URLs in the database rather than an external image storage service.

All other major application workflows, including authentication, database persistence, event management, ticket inventory, and bookings, are implemented using the backend and PostgreSQL database.

---

## 14. Future Improvements

Potential improvements for future versions include:

- Integration with a real SMS/email OTP provider.
- Integration with payment gateways.
- Cloud-based image and poster storage.
- Deployment of the frontend, backend, and database.
- Additional reporting and analytics.
- Further performance and security improvements.

---

## 15. Project Overview

Eventspace demonstrates the development of a complete full-stack event ticket booking platform.

It brings together frontend development, REST API integration, database design, authentication, role-based authorization, event management, and transaction-safe booking operations in one application.

## 16. Acknowledgements

ChatGPT was used extensively throughout the development of this project to assist with planning, coding, debugging, problem-solving, and improving the overall application.

The project was developed and managed by me, with ChatGPT serving as an AI development assistant throughout the process.

## 17. Project Status

**Eventspace is currently a complete project**, with its planned core features and major application workflows implemented.

However, development may continue in the future. New features, improvements, design changes, and additional functionality may be introduced as the project evolves.

---

**Eventspace – Discover Events. Book Tickets. Enjoy Experiences.**

**Developed by:** Upal02

**Portfolio:** [Visit my portfolio and explore my projects](https://upal02.github.io/My-Portfolio/)

© 2026 Upal02. All Rights Reserved.
