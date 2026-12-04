

# ⚙️ MentorLagbe — Backend API

<p align="center">

**Powering Connections. Managing Education. Enabling Growth.**

A robust REST API for the MentorLagbe tuition management platform.

</p>

<p align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

</p>

<p align="center">

[![Live API](https://img.shields.io/badge/Live_API-Visit_Server-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://mentor-server-ten.vercel.app)
[![Frontend](https://img.shields.io/badge/Frontend-MentorLagbe-0EA5E9?style=for-the-badge&logo=vercel&logoColor=white)](https://mentor-teal-nine.vercel.app/)

</p>

---

## 🌐 Live API

**Backend API:** https://mentor-server-ten.vercel.app

**Frontend Application:** https://mentor-teal-nine.vercel.app/

**API Base URL:**

```text
https://mentor-server-ten.vercel.app
```

---

## 💡 About the Backend

The MentorLagbe Backend is the server-side application responsible for managing the platform's core business logic, database operations, authentication, authorization, and payment processing.

Built with Node.js, Express.js, TypeScript, and MongoDB, it provides RESTful API endpoints for students, tutors, and administrators.

The backend acts as the communication layer between the frontend application and the database while ensuring secure and reliable data management.

### 🎯 Core Responsibilities

- User authentication and authorization.
- Student and tutor management.
- Tuition post management.
- Application management.
- Review and rating management.
- Subscription and payment processing.
- Admin-level operations.
- Database integration and validation.

---

## ✨ Key Features

### 🔐 Authentication & Authorization

- Secure user authentication.
- Token-based authentication.
- Protected API routes.
- Role-based access control.
- Student, tutor, and admin permissions.

### 🎓 Student Management

- Student profile management.
- Tuition discovery support.
- Tuition application handling.
- Application status tracking.
- Review and feedback management.

### 👨‍🏫 Tutor Management

- Tutor profile management.
- Tuition post creation and management.
- Student application management.
- Applicant tracking.
- Subscription plan support.

### 📚 Tuition Management

- Create tuition opportunities.
- Retrieve tuition listings.
- View individual tuition details.
- Update tuition information.
- Manage tuition-related operations.

### ⭐ Review & Rating System

- Submit reviews for accepted tutors.
- Rating validation.
- Review management.
- Store review information with application records.

### 💳 Stripe Payment Integration

- Stripe Checkout Session creation.
- Subscription payment processing.
- Stripe webhook integration.
- Webhook signature verification.
- Payment transaction records.
- Subscription plan updates.
- Failed payment event handling.

### 🛡️ Administrative Features

- User management.
- Tuition monitoring.
- Payment transaction management.
- Administrative API operations.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| TypeScript | Static type checking |
| MongoDB | NoSQL database |
| Stripe | Subscription payment processing |
| JWT | Token-based authentication |
| npm | Package management |
| Vercel | Backend deployment |

---

## 🏗️ Backend Architecture

```text
                 ┌──────────────────────┐
                 │   Next.js Frontend   │
                 │    MentorLagbe       │
                 └──────────┬───────────┘
                            │
                            │ HTTP Requests
                            ▼
                 ┌──────────────────────┐
                 │    Express Server    │
                 │     REST API         │
                 └──────────┬───────────┘
                            │
                  ┌─────────┴─────────┐
                  ▼                   ▼
          ┌──────────────┐    ┌──────────────┐
          │ Middleware   │    │ Controllers  │
          │ Auth / Roles │    │ Request Logic│
          └──────────────┘    └──────┬───────┘
                                     │
                                     ▼
                            ┌────────────────┐
                            │   Services     │
                            │ Business Logic │
                            └───────┬────────┘
                                    │
                          ┌─────────┴─────────┐
                          ▼                   ▼
                  ┌──────────────┐    ┌──────────────┐
                  │   MongoDB    │    │    Stripe    │
                  │   Database   │    │   Payments   │
                  └──────────────┘    └──────────────┘
```

---

## 📂 Project Structure

```text
mentorlagbe-server/
│
├── src/
│   ├── app/
│   │
│   ├── config/
│   │
│   ├── modules/
│   │
│   ├── middlewares/
│   │
│   ├── utils/
│   │
│   ├── types/
│   │
│   └── server.ts
│
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Before running the project, install:

- Node.js
- npm
- Git
- MongoDB connection

### 1. Clone the Repository

```bash
git clone YOUR_SERVER_REPOSITORY_URL
```

### 2. Navigate to the Backend Directory

```bash
cd mentorlagbe-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Add the environment variables required by your backend configuration.

Typical configuration categories include:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:3000

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

**Important:** These are example variable names. Use the exact names defined in your actual backend environment configuration.

Never commit `.env` files or expose private credentials.

### 5. Start the Development Server

Use the development command defined in your `package.json`.

For example:

```bash
npm run dev
```

Your local API may be available at:

```text
http://localhost:5000
```

---

## 🔌 API Capabilities

The backend provides API functionality for the following areas:

| Module | Responsibility |
|---|---|
| Authentication | Registration, login, user authentication |
| Users | User and profile management |
| Tuitions | Tuition post operations |
| Applications | Student application management |
| Reviews | Tutor reviews and ratings |
| Payments | Stripe checkout and payment records |
| Admin | Administrative operations |

The exact endpoint paths and HTTP methods depend on the registered Express routes.

---

## 💳 Stripe Payment Workflow

MentorLagbe uses Stripe to handle premium subscription payments.

### Payment Lifecycle

```text
       User Selects Premium Plan
                  │
                  ▼
       Frontend Requests Checkout
                  │
                  ▼
       Backend Creates Stripe Session
                  │
                  ▼
         Stripe Hosted Checkout
                  │
                  ▼
          Payment Completed
                  │
                  ▼
          Stripe Webhook Event
                  │
                  ▼
        Backend Verifies Signature
                  │
                  ▼
         Update Payment Records
                  │
                  ▼
         Update User Subscription
```

### Supported Payment Operations

- Create checkout sessions.
- Verify checkout sessions.
- Process Stripe webhook events.
- Handle successful invoice payments.
- Handle failed invoice payments.
- Handle subscription cancellation events.
- Store payment transaction information.

---

## 🔐 Security Practices

Security is an important part of the MentorLagbe backend.

- Protect private API routes with authentication middleware.
- Apply role-based authorization.
- Validate incoming request data.
- Keep secret credentials in environment variables.
- Verify Stripe webhook signatures.
- Check payment ownership before verification.
- Avoid exposing sensitive user information.
- Handle errors consistently.

---

## 🚀 Deployment

The backend is deployed on Vercel.

<p align="center">

[![Vercel Deployment](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge&logo=vercel&logoColor=white)](https://mentor-server-ten.vercel.app)

</p>

**Production API:** https://mentor-server-ten.vercel.app

**Frontend:** https://mentor-teal-nine.vercel.app/

---

## 👨‍💻 Developer

<p align="center">

**ATIK HASSAN**

Junior Full-Stack Web Developer

</p>

<p align="center">

[GitHub](https://github.com/Atik-Hassan-Abddula) •
[LinkedIn](https://www.linkedin.com/in/atik-hassan-2932a844b/) •
[Portfolio](https://atikhasan-portfolio.vercel.app/)

</p>

---

<p align="center">

**Building Reliable APIs. Connecting Better Opportunities.**

Made with ❤️ by Atik Hassan

© 2026 MentorLagbe. All Rights Reserved.

</p>

