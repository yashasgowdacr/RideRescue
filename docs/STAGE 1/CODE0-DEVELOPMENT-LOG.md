# RideRescue — Code0 Development Log

## Stage 1: Backend, MongoDB, and API Development

**Technology:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT  
**Review date:** 12 December 2026

## Project Problem

RideRescue helps drivers record vehicles, request roadside assistance, and connect with available mechanics through a MERN application.

## Activity 1: Backend Architecture and MongoDB Integration

### How Code0 Helped

Code0 was used to inspect the repository structure and plan the backend architecture. It helped review the Express entry point, MongoDB connection, models, routes, controllers, middleware, and mechanic-matching service.

The backend was organized into `config`, `models`, `routes`, `controllers`, `middleware`, `services`, and `utils` areas.

### Independent Verification

- Confirmed `npm run dev` starts the server.
- Confirmed MongoDB Atlas connects successfully.
- Confirmed the API starts on port `5000`.
- Confirmed the root health endpoint returns successfully.

### Final Outcome

The project has a maintainable Express/Mongoose backend with a working MongoDB connection and clear separation of concerns.

## Activity 2: Authentication and Role-Based Authorization

### How Code0 Helped

Code0 helped review registration, login, bcrypt password hashing, JWT generation, protected routes, and customer/mechanic role restrictions.

### Independent Verification

- Verified registration and login through the API collection.
- Confirmed passwords are excluded from public user responses.
- Confirmed protected endpoints reject missing or invalid tokens.
- Confirmed role-restricted endpoints reject the wrong role.

### Final Outcome

RideRescue has a working authentication and authorization foundation for customer and mechanic workflows.

## Backend Workflow Implemented

1. A customer or mechanic registers or logs in and receives a JWT.
2. A customer adds a vehicle and creates an assistance request.
3. MongoDB stores the request with GeoJSON coordinates.
4. Available mechanics view and accept pending requests.
5. Assigned mechanics advance requests through the service lifecycle.
6. Customers view history and cancel eligible requests.

## Stage 1 Verification Evidence

The saved Postman end-to-end run reports **30 passed and 0 failed** requests covering authentication, vehicles, assistance requests, mechanic actions, validation, and protected routes.

![Postman API test results](./postman-test-results.svg)

## Known Backend Limitations

- No refresh-token or session-management flow.
- Rate limiting is implemented with general API and stricter authentication limits; audit logging should still be added before production.
- Live tracking, push notifications, payments, reviews, and admin screens are outside the current scope.
- Production deployment requires stricter CORS and secret-management settings.
