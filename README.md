
# 🚚 SwiftDrop – Delivery Management System

A real-time delivery management platform for handling orders, delivery assignments, and logistics operations.

<!-- 🌐 Live Demo

Deployed Application: https://realtime-delivery-system.vercel.app/ -->

## ✨ Features

### 👤 Customer
- User registration and login
- Create delivery orders
- Track order status
- View order history
- Receive real-time notifications

### 🛵 Delivery Agent
- View assigned deliveries
- Access pickup and drop-off details
- Update delivery status
- Share live delivery location
- Receive assignment notifications

### 🛠️ Admin
- Admin dashboard with delivery statistics
- View and manage all orders
- Assign delivery agents
- Monitor live delivery locations
- View order details and activity history
- Receive real-time delivery updates

### 🔔 Notifications
- New order notifications
- Delivery assignment alerts
- Order status updates
- Mark notifications as read
- Real-time notification updates

## 🧰 Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Real-time | Socket.IO |
| Maps | Leaflet, OpenStreetMap, CARTO |

## 📁 Project Structure

```text
SwiftDrop/
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── sockets/
│       └── utils/
│
└── frontend/
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        ├── services/
        ├── App.jsx
        └── main.jsx
```

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/ketakik910/real-time-delivery-system.git
cd SwiftDrop
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_CARTO_KEY=your_carto_api_key
```

**Environment variables:**

- `VITE_API_URL` – Backend API URL
- `VITE_SOCKET_URL` – Socket.IO server URL
- `VITE_CARTO_KEY` – CARTO map API key

Start the frontend:

```bash
npm run dev
```

## 🔄 Order Workflow

```text
Order Placed
     ↓
Agent Assigned
     ↓
Picked Up
     ↓
In Transit
     ↓
Delivered
```

## 🔐 User Roles

| Role | Access |
|---|---|
| Customer | Create and track orders |
| Delivery Agent | Manage assigned deliveries |
| Admin | Manage orders and delivery agents |

## 📡 Real-Time Functionality

- Live delivery location updates
- Socket-based order monitoring
- Instant notification delivery
- Private user notification rooms

## 🚀 Future Enhancements

- Delivery analytics and reports
- Advanced route optimization
- Customer feedback and ratings
- Estimated delivery time predictions


