# Real-Time Delivery Tracking & Order Management System

A full-stack web application designed to manage local delivery operations, allowing customers to create and track orders, administrators to assign delivery agents, and delivery agents to manage deliveries with real-time location updates.

## Features

### Customer
- User registration and login.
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
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   ├── utils/
│   │   └── validators/
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── services/
│   ├── .env
│   └── package.json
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

### 1. Clone the Repository

```bash
git clone https://github.com/ketakik910/real-time-delivery-system.git
cd real-time-delivery-system
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

### 4. Start the Backend

```bash
npm run dev
```

The backend server runs at:

`http://localhost:5000`

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_CARTO_KEY=
```

Add your Carto API key if required by your map configuration.

### 7. Start the Frontend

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
- Environment variables for sensitive configuration.

## Real-Time Communication

Socket.IO is used to provide real-time communication between the backend and connected clients.

The real-time tracking workflow includes:

1. Delivery agent shares location updates.
2. Backend receives the location information.
3. Location data is stored in MongoDB.
4. Socket.IO broadcasts authorized updates to connected users.
5. Customers and administrators receive delivery tracking updates.

Leaflet provides the interactive map interface for displaying delivery-agent locations.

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

This project was developed as a Full Stack Web Development internship project to demonstrate practical implementation of:

- Frontend development using React.js.
- Backend API development using Node.js and Express.js.
- MongoDB database integration.
- JWT authentication and role-based authorization.
- Real-time communication using Socket.IO.
- Interactive maps and location tracking.
- Delivery and order management workflows.