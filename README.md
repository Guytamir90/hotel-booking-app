# 🏨 Hotel Booking App

A full-stack hotel booking application that allows users to browse hotels, manage rooms, register, log in, and create bookings.

---

## Project Overview

This project was developed as part of a Full Stack Development course.

The application consists of a React client and a Node.js/Express server connected to a PostgreSQL database using Prisma ORM.

---

## Features

- User registration and login
- JWT authentication
- Browse hotels and rooms
- View room details
- Create bookings
- Booking availability validation
- Role-based authorization (User/Admin)
- Request logging with unique Request IDs
- Basic application metrics endpoint
- RESTful API
- Responsive user interface

---

## Tech Stack

### Frontend

- React
- React Router
- Vite
- CSS

### Backend

- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- JWT Authentication
- bcrypt
- Request Logging
- Basic Observability

### Testing

- Node.js Test Runner

---

## Project Structure

```text
hotel-booking-app
│
├── client
└── server
```

---

## Installation

### Clone the repository

```bash
git clone <repository-url>
```

### Install dependencies

Client:

```bash
cd client
npm install
```

Server:

```bash
cd server
npm install
```

---

## Environment Variables

Create a `.env` file inside the `server` directory.

Example:

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_secret
```

---

## Running the Application

Start the server:

```bash
cd server
npm run dev
```

Start the client:

```bash
cd client
npm run dev
```

---

## API Overview

The server provides REST APIs for:

- Authentication
- Users
- Hotels
- Rooms
- Bookings

---

## Project Quality

The project also includes:

- Git branching workflow
- Pull Requests and Code Reviews
- Unit Tests
- Request Logging
- Basic Metrics Endpoint
- Basic Security Hardening

---

## Author

Guy Tamir
