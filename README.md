# KnowledgeHub API

A RESTful Question and Answer Platform API built with **Node.js, Express, PostgreSQL, and Prisma ORM**.

KnowledgeHub provides a backend system where users can ask questions, share answers, participate in discussions, vote on content, and receive notifications. It also includes administrative features for managing users and monitoring platform activity.

## Features

### Authentication and Authorization
- User registration and login
- JWT-based authentication
- Short-lived access tokens
- Refresh token rotation
- Secure password hashing with bcrypt
- Role-based access control (USER and ADMIN)
- Logout and refresh token revocation

### User Management
- View and update user profiles
- Change passwords
- View public user profiles

### Questions
- Create, view, update, and delete questions
- Search questions
- Filter questions by tags
- Sort questions
- Pagination
- Connect questions with tags

### Answers
- Submit answers to questions
- Update and delete answers
- Accept answers
- Automatically manage accepted answers

### Comments
- Add comments to questions and answers
- Update and delete comments

### Voting
- Vote on platform content
- Change or remove votes
- View vote counts

### Tags
- View all tags
- View popular tags
- View questions associated with tags

### Notifications
- Retrieve notifications
- Mark individual notifications as read
- Mark all notifications as read
- Delete notifications

### Administration
- Admin dashboard statistics
- View and manage users
- Block and unblock user accounts
- Role-based protection for administrative endpoints

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend REST API framework |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and migrations |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| express-rate-limit | Rate limiting |
| Swagger | API documentation |
| Nodemon | Development server |

## Project Structure

```text
knowledgehub-api/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── validators/
├── .env
├── .gitignore
├── package.json
├── prisma.config.ts
└── server.js
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Bezawit-git/knowledgehub-api.git
```

### 2. Navigate to the project directory

```bash
cd knowledgehub-api
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Add the following variables:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/knowledgehub_db"
JWT_ACCESS_SECRET="your_access_secret"
JWT_REFRESH_SECRET="your_refresh_secret"
```

Replace the database username and password with your PostgreSQL credentials. Use strong, private values for both JWT secrets.

**Important:** Never commit your `.env` file or share your secret values publicly.

### 5. Set up the database

Create a PostgreSQL database named:

```text
knowledgehub_db
```

Apply the existing Prisma migrations:

```bash
npx prisma migrate deploy
```

Generate the Prisma Client:

```bash
npx prisma generate
```

### 6. Start the development server

```bash
npm run dev
```

The API will run at:

```text
http://localhost:5000
```

## API Documentation

KnowledgeHub uses Swagger UI for interactive API documentation.

After starting the server, open:

**http://localhost:5000/api-docs**

The documentation covers 34 API endpoints across nine modules.

## API Endpoints

All endpoints use the base URL:

```text
http://localhost:5000/api
```

| Module | Method | Endpoint | Description |
|---|---|---|---|
| Authentication | POST | `/auth/register` | Register a user |
| Authentication | POST | `/auth/login` | Log in |
| Authentication | POST | `/auth/refresh` | Refresh access token |
| Authentication | POST | `/auth/logout` | Log out |
| Users | GET | `/users/me` | Get current profile |
| Users | PATCH | `/users/me` | Update profile |
| Users | PATCH | `/users/change-password` | Change password |
| Users | GET | `/users/:id` | Get public profile |
| Questions | GET | `/questions` | List questions |
| Questions | GET | `/questions/:id` | Get question details |
| Questions | POST | `/questions` | Create question |
| Questions | PATCH | `/questions/:id` | Update question |
| Questions | DELETE | `/questions/:id` | Delete question |
| Answers | GET | `/answers/question/:questionId` | Get question answers |
| Answers | POST | `/answers/question/:questionId` | Create answer |
| Answers | PATCH | `/answers/:id` | Update answer |
| Answers | DELETE | `/answers/:id` | Delete answer |
| Answers | PATCH | `/answers/:id/accept` | Accept answer |
| Comments | GET | `/comments` | Get comments |
| Comments | POST | `/comments` | Create comment |
| Comments | PATCH | `/comments/:id` | Update comment |
| Comments | DELETE | `/comments/:id` | Delete comment |
| Votes | GET | `/votes/counts` | Get vote counts |
| Votes | POST | `/votes` | Cast or change vote |
| Tags | GET | `/tags` | Get all tags |
| Tags | GET | `/tags/popular` | Get popular tags |
| Tags | GET | `/tags/:id` | Get tag details |
| Notifications | GET | `/notifications` | Get notifications |
| Notifications | PATCH | `/notifications/read-all` | Mark all as read |
| Notifications | PATCH | `/notifications/:id/read` | Mark one as read |
| Notifications | DELETE | `/notifications/:id` | Delete notification |
| Admin | GET | `/admin/dashboard` | Get dashboard statistics |
| Admin | GET | `/admin/users` | Get users |
| Admin | PATCH | `/admin/users/:id/block` | Block or unblock user |

## Authentication

Protected endpoints require a valid JWT access token.

Include the token in the HTTP Authorization header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Administrative endpoints require an authenticated user with the `ADMIN` role.

## Health Check

Check whether the API is running:

```http
GET /api/health
```

Example response:

```json
{
  "success": true,
  "message": "KnowledgeHub API is running",
  "timestamp": "..."
}
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with Nodemon |
| `npm start` | Start the production server |

## Security

- Passwords are hashed using bcrypt.
- JWT access tokens have a limited lifetime.
- Refresh tokens are stored as SHA-256 hashes.
- Refresh tokens are rotated when refreshed.
- Protected routes enforce authentication and authorization.
- Helmet provides HTTP security headers.
- Rate limiting helps protect API endpoints.
- Environment variables keep sensitive configuration outside source code.

## Repository

GitHub: https://github.com/Bezawit-git/knowledgehub-api

## License

This project is licensed under the ISC License.