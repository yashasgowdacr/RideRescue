# RideRescue Backend

REST API for RideRescue, a roadside assistance and mechanic finder platform.

## Features included

- Customer and mechanic registration/login using JWT.
- Password hashing with bcrypt.
- Role-based route protection.
- Vehicle CRUD for customers.
- Breakdown/assistance request creation and history.
- Mechanic availability and profile management.
- Nearby mechanic search using MongoDB geospatial queries.
- Mechanic request acceptance and controlled status transitions.
- Request cancellation.
- Request validation and centralized error responses.
- Helmet and configurable CORS.

## Requirements

- Node.js 20 or newer recommended.
- npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection string.

## Setup

1. Open a terminal in this folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI` and a long, random `JWT_SECRET` in `.env`.
5. Set `CLIENT_ORIGIN` to your React development origin (Vite defaults to `http://localhost:5173`).

Generate a JWT secret with Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Run

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Health check:

```text
GET http://localhost:5000/
```

## Authentication

After registering or logging in, send the token on protected requests:

```text
Authorization: Bearer YOUR_TOKEN
```

## Main endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| PUT | `/api/auth/profile` | Authenticated |
| POST | `/api/vehicles` | Customer |
| GET | `/api/vehicles` | Customer |
| GET | `/api/vehicles/:id` | Customer |
| PUT | `/api/vehicles/:id` | Customer |
| DELETE | `/api/vehicles/:id` | Customer |
| POST | `/api/requests` | Customer |
| GET | `/api/requests/my` | Customer or mechanic |
| GET | `/api/requests/available` | Mechanic |
| GET | `/api/requests/:id` | Owner, assigned mechanic, admin |
| PATCH | `/api/requests/:id/accept` | Mechanic |
| PATCH | `/api/requests/:id/status` | Assigned mechanic |
| PATCH | `/api/requests/:id/cancel` | Customer |
| GET | `/api/requests/nearby-mechanics` | Authenticated |
| GET | `/api/mechanics/nearby` | Authenticated |
| GET | `/api/mechanics/profile` | Mechanic |
| PUT | `/api/mechanics/profile` | Mechanic |
| PATCH | `/api/mechanics/availability` | Mechanic |

## Example request bodies

### Register a customer

```json
{
  "name": "Asha Kumar",
  "email": "asha@example.com",
  "password": "ChangeThisPassword123!",
  "phone": "9876543210",
  "role": "customer"
}
```

### Register a mechanic

```json
{
  "name": "Ravi Mechanic",
  "email": "ravi@example.com",
  "password": "ChangeThisPassword123!",
  "phone": "9876543211",
  "role": "mechanic",
  "specializations": ["motorcycle", "engine"],
  "serviceCategories": ["engine", "flat_tire", "battery", "general"],
  "location": {
    "latitude": 12.9716,
    "longitude": 77.5946
  }
}
```

### Add a vehicle

```json
{
  "vehicleType": "motorcycle",
  "brand": "Hero",
  "model": "XPulse 210",
  "registrationNumber": "KA01AB1234",
  "fuelType": "petrol",
  "year": 2025
}
```

### Create an assistance request

```json
{
  "vehicleId": "YOUR_VEHICLE_MONGODB_ID",
  "issueType": "engine",
  "description": "Vehicle will not start.",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "address": "Example location, Bengaluru"
}
```

### Update mechanic availability

```json
{
  "isAvailable": true
}
```

### Update request status

```json
{
  "status": "on_the_way"
}
```

## Important implementation notes and limitations

- GeoJSON coordinates are stored in `[longitude, latitude]` order. API inputs use separate `latitude` and `longitude` fields.
- Nearby mechanic search requires mechanic accounts to have a location and `isAvailable: true`.
- The matching search uses a 10 km default radius and caps the requested radius at 50 km.
- This starter backend does not yet implement live GPS tracking, push notifications, payments, reviews, rate limiting, refresh tokens, or admin management screens.
- The API is a development foundation. Before production, add rate limiting, stronger phone validation, audit logging, automated tests, refresh-token/session strategy, and deployment-specific CORS/security settings.
- Never commit `.env` or real credentials to GitHub.
- Do not use real customer or vehicle data in test environments.
