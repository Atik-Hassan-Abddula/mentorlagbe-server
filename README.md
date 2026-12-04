

# ⚙️ MentorLagbe — Server

\<p align="center">   \<strong>Powering Smarter Connections Between Students and Tutors.\</strong> \</p>

\<p align="center">   A REST API backend for the MentorLagbe tuition management platform. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white](https://img.shields.io/badge/Node.js-339933?style=for-the-badge\&logo=node.js\&logoColor=white)" alt="Node.js" />   \<img src="[https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white](https://img.shields.io/badge/Express.js-000000?style=for-the-badge\&logo=express\&logoColor=white)" alt="Express.js" />   \<img src="[https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge\&logo=typescript\&logoColor=white)" alt="TypeScript" />   \<img src="[https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge\&logo=mongodb\&logoColor=white)" alt="MongoDB" /> \</p>

---

## 🌐 Live API

**Backend URL:** [https://mentor-server-ten.vercel.app](https://mentor-server-ten.vercel.app)

## 📖 About the Project

MentorLagbe Server is the backend service responsible for the platform's core business logic, database operations, authentication, authorization, tuition management, applications, and subscription payments.

It provides REST API functionality for the MentorLagbe frontend and manages communication between users, the database, and external services.

The backend is developed with TypeScript and Express.js, using MongoDB for data persistence.

## ✨ Core Responsibilities

- User authentication and authorization.
- Student, Tutor, and Admin role management.
- Tuition creation and management.
- Student application management.
- Admin operations.
- Subscription and payment processing.
- Stripe webhook event handling.
- Secure database operations.
- API request validation and error handling.

## 🧰 Technology Stack

| Technology        | Purpose                    |
| ----------------- | -------------------------- |
| Node.js           | JavaScript runtime         |
| Express.js        | Backend framework          |
| TypeScript        | Type safety                |
| MongoDB           | NoSQL database             |
| Better Auth / JWT | Authentication integration |
| Stripe            | Payment processing         |
| ImgBB             | Image hosting integration  |
| dotenv            | Environment configuration  |

## 🗄️ Database Collections

The application uses MongoDB collections to organize platform data.

| Collection     | Responsibility                               |
| -------------- | -------------------------------------------- |
| `users`        | User profiles, roles, and subscription plans |
| `tuitions`     | Tuition posts and related information        |
| `applications` | Student applications and application status  |
| `payments`     | Payment and subscription transaction records |

## 🔐 Authentication & Authorization

MentorLagbe supports role-based access for three types of users:

| Role    | Access                                               |
| ------- | ---------------------------------------------------- |
| Student | Browse tuition posts and manage applications         |
| Tutor   | Create tuition posts and manage applicants           |
| Admin   | Manage users, tuition posts, and platform activities |

Protected API routes use authentication and authorization middleware to verify access permissions before executing protected operations.

## 💳 Stripe Payment Integration

Stripe handles subscription checkout and payment processing.

### Payment Workflow

1. An authenticated user requests a checkout session.
2. The backend creates a Stripe Checkout Session.
3. The user completes the payment through Stripe.
4. Stripe sends webhook events to the backend.
5. The backend verifies webhook signatures.
6. Payment records are processed and stored.
7. The user's subscription plan is updated after a successful payment.

**Security:** Payment status must be verified on the server. Client-side payment information is never considered sufficient proof of a successful transaction.

## 📂 Project Structure

```text
mentorlagbe-server/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   ├── types/
│   ├── utils/
│   └── server.ts
│
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

*This is a conceptual structure. Keep the folder names aligned with the actual backend repository.*

## 🚀 Getting Started

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the repository

```bash
git clone YOUR_SERVER_REPOSITORY_URL
```

### 2. Navigate to the project

```bash
cd mentorlagbe-server
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the backend project root.

Add the environment variables required by your application.

Typical configuration categories include:

| Configuration             | Purpose                        |
| ------------------------- | ------------------------------ |
| MongoDB connection        | Database connectivity          |
| Client URL                | Frontend origin                |
| Authentication secrets    | Secure authentication          |
| Stripe credentials        | Payment processing             |
| Stripe webhook secret     | Webhook signature verification |
| Image hosting credentials | Image uploads                  |

Use the exact variable names defined in your backend environment configuration. Never publish actual secret values.

### 5. Start the development server

```bash
npm run dev
```

Use the development URL printed by the server in your terminal.

## 🏗️ Production Build

Run TypeScript validation:

```bash
npx tsc --noEmit
```

Compile the backend:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

*The available commands depend on the scripts defined in `package.json`.*

## 🔌 API Architecture

The backend exposes REST API endpoints consumed by the frontend.

The API is organized around these main resources:

| Resource       | Responsibility                                     |
| -------------- | -------------------------------------------------- |
| Authentication | Registration, login, and session verification      |
| Users          | User profiles and role management                  |
| Tuitions       | Tuition creation, retrieval, updates, and deletion |
| Applications   | Student applications and tutor review              |
| Payments       | Checkout, verification, and transaction management |
| Admin          | Platform administration                            |

For exact endpoint paths, HTTP methods, request bodies, and response formats, refer to the route files in `src/routes/`.

## 🌍 Deployment

**Production API:** [https://mentor-server-ten.vercel.app](https://mentor-server-ten.vercel.app)

The backend is deployed as a production API service.

Before deployment:

1. Install production dependencies.
2. Configure environment variables.
3. Verify the MongoDB connection.
4. Configure the frontend origin.
5. Configure Stripe webhook settings.
6. Build and deploy the application.
7. Test the deployed API endpoints.

## 🛡️ Security Practices

- Keep API secrets inside environment variables.
- Validate incoming request data.
- Protect private routes with authentication middleware.
- Enforce role-based authorization.
- Verify Stripe webhook signatures.
- Never trust client-provided payment status.
- Handle database errors safely.
- Avoid exposing sensitive information in API responses.

## 👨‍💻 Developer

**Atik Hassan**

Junior Full-Stack Web Developer

- GitHub: [Atik-Hassan-Abddula](https://github.com/Atik-Hassan-Abddula)
- Portfolio: [atikhasan-portfolio.vercel.app](https://atikhasan-portfolio.vercel.app/)

---

\<p align="center">   Built with ❤️ using Node.js, Express.js, TypeScript, and MongoDB. \</p>

\<p align="center">   © 2026 MentorLagbe. All rights reserved. \</p>
