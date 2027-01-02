# 🚚 SwiftDrop – Real-Time Delivery Management System

SwiftDrop is a full-stack delivery management platform built with React, Node.js, Express.js and MongoDB. It supports customer orders, delivery-agent operations, and admin management through role-based access.

## ✨ Features

- **Customer:** Register, log in, create orders and view order status.
- **Delivery Agent:** View assigned deliveries and pickup/drop-off details.
- **Admin:** Manage users, orders and delivery agents.
- **Agent Applications:** Accept applications, approve or reject applicants, and resend invitation emails.
- **Agent Management:** Activate or deactivate accounts and view agent statistics and order history.
- **Authentication:** JWT authentication, bcrypt password hashing, protected routes and Joi validation.
- **Email:** SMTP-based emails for agent invitations.

## 🧰 Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcryptjs
- **Validation:** Joi
- **Real-time:** Socket.IO
- **Maps:** Leaflet, OpenStreetMap, CARTO
- **Icons:** Lucide React
- **Email:** Nodemailer with SMTP

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/ketakik910/real-time-delivery-system.git
cd real-time-delivery-system
```

### 2. Backend Setup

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

# SMTP Configuration
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
SMTP_FROM=your_sender_email
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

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

Start the frontend:

```bash
npm run dev
```

## 🔄 Order Workflow

```text
Order Placed
     ↓
Agent Assignment
     ↓
Picked Up
     ↓
In Transit
     ↓
Delivered
```

## 👥 User Roles

| Role | Access |
|---|---|
| Customer | Create orders and view order information |
| Delivery Agent | View assigned deliveries and manage delivery operations |
| Admin | Manage users, orders, agents and applications |

## 📡 API Routes

- `/api/auth` – Registration, login and authentication
- `/api/users` – User and delivery-agent management
- `/api/agent-applications` – Agent applications and invitations
- `/api/notifications` – notifications

## 🚀 Future Enhancements

- Delivery route optimization
- Customer feedback and ratings
- Estimated delivery time predictions
- Enhanced tracking and notifications

---
