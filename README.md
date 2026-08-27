# Usage & Billing System

## 1. What the project does

This is a simple Usage & Billing System built with Node.js, Express, MongoDB, and React.

The system provides three services: **Gym, Co-working Space, and Meeting Room**. Each service has a fixed capacity and its own pricing.

A user can select any service, start using it, and checkout when finished. The system checks the available capacity, tracks the usage time, and calculates the final bill during checkout.

---

## 2. How to install it

### Prerequisites

* Node.js
* MongoDB Atlas connection string

### Installation

Clone or download the repository.

**Backend:**

```bash
cd backend
npm install
```


**Frontend:**

```bash
cd frontend
npm install
```

---

## 3. How to run

**Backend:**

```bash
cd backend
node server.js
```

Backend runs on `http://localhost:5000`.

**Frontend:**

```bash
cd frontend
npm run dev
```

Frontend usually runs on `http://localhost:5173`.

---

## 4. API Endpoints

### `POST /api/users`

Creates a user and generates a unique user ID.

```json
{
  "name": "Vishnu"
}
```

### `GET /api/services`

Returns all available services along with their capacity, active users, and pricing.

### `POST /api/usage/start`

Starts using a selected service.

```json
{
  "userId": "USER_ID",
  "serviceId": "SERVICE_ID"
}
```

The backend checks the capacity before allowing the user to start.

### `POST /api/usage/checkout`

Checks out the user and generates the final bill.

```json
{
  "userId": "USER_ID",
  "serviceId": "SERVICE_ID"
}
```

---

## 5. Billing calculation

Billing is based on the total usage time.

Any partial hour is rounded up to the next complete hour.

For example, if the first hour costs **₹30** and every additional hour costs **₹10**:

```text
Usage: 1 hour 20 minutes
Billable time: 2 hours

First hour: ₹30
Additional hour: ₹10

Total: ₹40
```

The bill is calculated only when the user checks out.

---

## 6. Capacity handling

Each service has a fixed capacity and an `activeUsers` count.

When a user starts using a service, the backend checks:

```text
activeUsers < capacity
```

If the service is full, the request is rejected.

When the user checks out, `activeUsers` is decreased and the slot becomes available again.

---

## 7. Important assumptions

* Three services are available: Gym, Co-working Space, and Meeting Room.
* Each service can have its own capacity and pricing.
* A user cannot use the same service multiple times at the same time.
* No JWT or authentication is used because it is not required for this assignment.
* A user ID is generated when the user is created and stored in browser `localStorage`.
* The generated bill is returned to the frontend and displayed after checkout. It is not permanently stored in the database.
* MongoDB Atlas is used for database storage.
