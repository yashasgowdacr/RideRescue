# RideRescue — Smart Roadside Assistance and Mechanic Finder

> Stranded on the road? Help is on the way.

## Live Demo

[Open RideRescue](https://ride-rescue-alpha.vercel.app/)

The deployed frontend is available at **https://ride-rescue-alpha.vercel.app/**.

### Working Demo Video

<video controls width="800">
  <source src="https://github.com/yashasgowdacr/RideRescue/raw/refs/heads/main/docs/working-demo.mp4" type="video/mp4">
  Your browser does not support embedded video. [Watch the RideRescue working demo](docs/working-demo.mp4).
</video>

RideRescue is a MERN application that connects drivers with nearby roadside-assistance mechanics. Customers manage vehicles, create assistance requests, follow service progress, and rate completed services. Mechanics manage availability, discover requests within their workflow, accept jobs, update service status, and maintain their service profile.

## Problem and Objectives

Vehicle breakdowns can leave drivers searching for suitable help in unfamiliar locations. RideRescue provides a structured workflow for requesting assistance and connecting customers with available mechanics.

The application supports:

- Customer and mechanic registration/login.
- JWT authentication and role-based access.
- Vehicle management.
- Browser location and manual address-based assistance requests.
- Nearby mechanic discovery using MongoDB geospatial queries.
- Mechanic availability and service categories.
- Request acceptance and service-status progression.
- Customer ratings and reviews after completed services.

## Technology Stack

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Data storage and geospatial queries |
| Mongoose | MongoDB object modeling |
| Express.js | REST API framework |
| Node.js | Backend runtime |
| React | Frontend interface |
| Vite | Frontend development/build tool |
| Axios | Frontend API communication |
| React Router | Client-side navigation |
| JWT and bcryptjs | Authentication and password security |
| Postman | API workflow testing |
| Code0 | Development assistance and code analysis |

## Project Structure

```text
RideRescue/
├── BACKEND/
│   ├── src/config/
│   ├── src/controllers/
│   ├── src/middleware/
│   ├── src/models/
│   ├── src/routes/
│   ├── src/services/
│   ├── src/utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── FRONTEND/
│   ├── src/components/
│   ├── src/context/
│   ├── src/pages/
│   ├── src/services/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── screenshots/
│   ├── postman-test-results.svg
│   └── Code0 and project evidence images
├── postman/
└── RideRescue-Postman-Collection.json
```

## Setup

### Prerequisites

- Node.js and npm.
- MongoDB Atlas or local MongoDB.
- A modern browser with location permission support.

### Backend

```bash
cd BACKEND
npm install
```

Create `BACKEND/.env` from `.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=30m
CLIENT_ORIGIN=http://localhost:5173
```

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### Frontend

Open another terminal:

```bash
cd FRONTEND
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Core Workflows

### Customer

1. Register or sign in.
2. Add a vehicle.
3. Create a roadside-assistance request.
4. Use `Locate me` or enter an address.
5. Follow request status.
6. Rate and review completed service.

### Mechanic

1. Register or sign in as a mechanic.
2. Set availability and share current location.
3. View available assistance requests.
4. Accept a request.
5. Update status: `accepted` → `on_the_way` → `in_progress` → `completed`.
6. Maintain service categories and years of experience in the profile.

## API Highlights

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API health check |
| POST | `/api/auth/register` | Register customer or mechanic |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get authenticated user |
| POST | `/api/vehicles` | Add a vehicle |
| GET | `/api/vehicles` | List customer vehicles |
| POST | `/api/requests` | Create assistance request |
| GET | `/api/requests/my` | Request history |
| GET | `/api/requests/available` | Mechanic available requests |
| PATCH | `/api/requests/:id/accept` | Accept a request |
| PATCH | `/api/requests/:id/status` | Update service status |
| PATCH | `/api/requests/:id/rating` | Rate completed service |
| PATCH | `/api/mechanics/availability` | Update availability/location |
| GET | `/api/mechanics/nearby` | Find mechanics nearby |
| GET | `/api/mechanics/profile` | Get mechanic profile |
| PUT | `/api/mechanics/profile` | Update mechanic profile |

Protected endpoints require a JWT Bearer token.

## Validation and Security

- Passwords are hashed with bcryptjs.
- JWT sessions expire after 30 minutes.
- Request bodies and route parameters are validated.
- Role-based middleware protects customer/mechanic actions.
- General API rate limit: 100 requests per 15 minutes.
- Authentication rate limit: 10 requests per 15 minutes.
- Playwright smoke tests are included; full authenticated workflow coverage should be expanded.
- Audit logging currently covers authentication events; business-action audit coverage should be expanded.
- Refresh tokens use an HttpOnly cookie and require production cookie, proxy, and rotation review.
- CORS is restricted to configured/development origins.
- Please Do not commit `.env`, database credentials, or JWT secrets(basic things to remeber).

## Testing

The saved Postman end-to-end run reports **30 passed and 0 failed** requests. The frontend production build also completes successfully with Vite.

See `RideRescue API - End-to-End Test.postman_test_run.json` and the Code0 development summary below.



## Known Limitations

- Browser location requires user permission.
- Manual address conversion depends on the geocoding service being reachable.
- Live GPS tracking, chat, push notifications, payments, ratings analytics, and admin screens are not included beyond the current rating workflow.


## Code0 Documentation

The Code0 development logs document five development activities, including backend architecture, authentication, frontend/backend integration, browser location, and duplicate-request prevention. They record how Code0 assisted, what was independently verified, and the final outcome.

## AI Development Experience — Code0

Code0 was used as an AI development assistant inside Visual Studio Code. It helped inspect the repository, explain existing code, identify integration problems, suggest implementation approaches, and review the result. All suggested changes were independently checked through source review, API testing, syntax checks, and frontend builds.

### Specific Code0 Development Tasks

1. **Backend architecture and MongoDB integration**
   - Reviewed the Express, Mongoose, route, controller, model, middleware, and service structure.
   - Independently verified MongoDB connection and API startup.

2. **Authentication and role-based authorization**
   - Reviewed JWT authentication, bcrypt password hashing, protected routes, and customer/mechanic permissions.
   - Independently verified registration, login, protected endpoints, and role restrictions.

3. **Frontend/backend integration and CORS debugging**
   - Investigated the origin mismatch between Vite and Express.
   - Independently tested the API with local development origins and corrected the request-history endpoint contract.

4. **Location and mechanic workflow development**
   - Assisted with browser geolocation, address lookup, mechanic availability, nearby-mechanic cards, and profile details.
   - Independently verified the frontend build and the location/request workflow.

5. **Testing and quality improvements**
   - Assisted with duplicate-submit prevention, ratings/reviews, rate limiting, audit logging, refresh sessions, and Playwright smoke-test setup.
   - Independently verified backend syntax, frontend production builds, Postman results, and Playwright test discovery.

## Screenshots and Demonstration Evidence

### API Test Results

The saved Postman workflow reports 30 passed and 0 failed tests:

![Postman API test results](screenshots/postman-test-results.svg)

### Code0 Development Evidence

![Code0 CORS debugging](screenshots/stage2-code0-112739.png)

![Code0 terminal/debugging evidence](screenshots/stage2-code0-112714.png)

### Documented UI Issue

![Code0 robot edge flicker](screenshots/code0-robot-edge-flicker.png)

### Complete Screenshot Set

- [Project structure](screenshots/project-structure.png)
- [Stage 1 Code0 screenshot 1](screenshots/stage1-code0-103507.png)
- [Stage 1 Code0 screenshot 2](screenshots/stage1-code0-103821.png)
- [Stage 1 Code0 screenshot 3](screenshots/stage1-code0-103828.png)
- [Stage 1 Code0 screenshot 4](screenshots/stage1-code0-103834.png)
- [Stage 2 Code0 screenshot 1](screenshots/stage2-code0-112714.png)
- [Stage 2 Code0 screenshot 2](screenshots/stage2-code0-112739.png)
- [Stage 2 Code0 screenshot 3](screenshots/stage2-code0-112746.png)
- [Code0 robot edge-flicker issue](screenshots/code0-robot-edge-flicker.png)
- [Postman test results](screenshots/postman-test-results.svg)

The screenshots demonstrate the Code0-assisted development process, debugging activity, test-result evidence, and the documented Code0 UI issue.
