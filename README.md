# Real-Time Delivery Tracking & Order Management System

A full-stack web application designed to manage local delivery operations, allowing customers to create and track orders, administrators to assign delivery agents, and delivery agents to manage deliveries with real-time location updates.

## Features

### Customer
- User authentication and login.
- Create delivery orders with pickup and drop locations.
- View previously created orders.
- Track order status.
- View delivery-agent location updates on a map.
- View order status history.

### Administrator
- Admin dashboard for monitoring delivery orders.
- View and manage orders.
- Assign delivery agents to orders.
- Monitor delivery status and agent activity.

### Delivery Agent
- Delivery-agent dashboard.
- View assigned deliveries.
- Update delivery status.
- Share live location updates.
- View delivery details.

### Real-Time Tracking
- Real-time communication using Socket.IO.
- Live delivery-agent location updates.
- Location persistence in MongoDB.
- Customer and administrator tracking updates.

## Technology Stack

**Frontend**
- React.js
- Vite
- React Router
- Leaflet
- Socket.IO Client
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Socket.IO
- JWT Authentication
- bcrypt
- Joi

**Development and Testing**
- Git and GitHub
- Postman
- Visual Studio Code

## Project Structure

```text
real-time-delivery-system/
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── sockets/
│       ├── utils/
│       └── validators/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       └── services/
│
└── README.md
```

## Application Workflow

1. A customer registers or logs in.
2. The customer creates a delivery order by providing pickup and drop locations.
3. The administrator views the order and assigns an active delivery agent.
4. The delivery agent views the assigned delivery.
5. The agent updates the delivery status as the delivery progresses.
6. The agent's location is shared in real time.
7. The customer can monitor the delivery and view status updates.

## Order Statuses

The application currently supports the following delivery statuses:

- `placed`
- `picked_up`
- `in_transit`
- `delivered`

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB connection
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd real-time-delivery-system
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory and configure the environment variables required by the backend.

Example configuration (use the exact variable names from your application):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### 3. Start the backend

```bash
npm run dev
```

### 4. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file if required and configure the backend API URL according to the variable name used in your frontend.

### 5. Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Authentication and Security

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control for customers, administrators, and delivery agents.
- Protected frontend routes.
- Backend authorization checks for order operations.
- Request validation using Joi.

## Real-Time Communication

Socket.IO is used to provide real-time communication between the backend and connected clients.

Delivery-agent location updates are stored and broadcast to authorized users monitoring the corresponding order.

## Future Enhancements

The following features may be considered for future development:

- Automatic delivery-agent assignment.
- Route optimization.
- Multiple-order route management.
- Proof of delivery.
- Failed-delivery management.
- Advanced delivery analytics.
- Customer notifications.

## Project Purpose

This project was developed as a Full Stack Web Development internship project to demonstrate practical implementation of frontend development, backend APIs, database management, authentication, role-based access control, and real-time communication.

## Author

**Ketaki Kadu**

Full Stack Web Development Intern