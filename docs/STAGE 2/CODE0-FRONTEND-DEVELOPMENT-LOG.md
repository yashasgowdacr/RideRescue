# RideRescue — Code0 Development Log

## Stage 2: Frontend, Integration, Location, and Testing

**Technology:** React, Vite, Axios, Express.js, MongoDB Atlas  
**Review date:** 12 December 2026

## Activity 3: Frontend and Backend Integration

### How Code0 Helped

Code0 was used to inspect the React API service, Vite development server, backend CORS configuration, and environment variables. It helped identify that the browser origin must match the backend CORS policy.

### Independent Verification

- Confirmed the frontend runs through Vite on port `5173`.
- Confirmed the backend runs on port `5000`.
- Tested browser-origin requests against the API.
- Verified successful CORS responses.
- Corrected the frontend request-history endpoint to match the backend route.

### Final Outcome

The React frontend communicates with the Express API successfully during local development.

## Activity 4: Browser Location and Manual Address Handling

### How Code0 Helped

Code0 helped design the request-location experience. The request form now supports a `Locate me` button using browser geolocation, reverse geocoding into a readable address, and manual address entry such as a road, street, area, and city.

Coordinates remain hidden from the user and are used internally for nearby-mechanic matching.

### Independent Verification

- Confirmed the browser requests location permission.
- Confirmed the address field is populated after location lookup.
- Confirmed manual addresses are converted into coordinates before submission.
- Confirmed the form no longer exposes latitude and longitude fields.
- Confirmed the frontend production build succeeds.

### Final Outcome

Customers can create requests using either their current browser location or a readable manually entered address.

## Activity 5: Request Submission and Duplicate Prevention

### How Code0 Helped

Code0 helped review the request form submission flow and identify the risk of repeated clicks creating duplicate requests. The form now disables the submit button while the API call is active, displays `Submitting...`, resets after success, and reloads the request list.

### Independent Verification

- Confirmed the submit button becomes disabled during submission.
- Confirmed repeated clicks are blocked while the request is pending.
- Confirmed the form clears after a successful request.
- Confirmed the request list reloads after success.
- Confirmed the frontend build completes without errors.

### Final Outcome

The request workflow is easier to use and protects against accidental duplicate creation.

## Frontend User Workflows

### Customer

1. Register or sign in.
2. Add a vehicle.
3. Select an issue type.
4. Use `Locate me` or enter an exact address.
5. Submit the request.
6. View request history.

### Mechanic

1. Register or sign in as a mechanic.
2. Set availability.
3. View available requests.
4. Accept a request.
5. Advance its status through the service lifecycle.

## Testing Summary

- Backend Postman run: **30 passed, 0 failed**.
- Frontend production build: passed with Vite.
- MongoDB Atlas connection: verified.
- API health endpoint: verified.
- CORS integration: verified for local development origins.
- Address/location workflow: implemented and build-verified.

## Known Frontend Limitations

- Browser location requires user permission.
- Manual address conversion depends on the geocoding service being reachable.
- Mechanic service categories are limited to the predefined options: flat tire, engine, battery, fuel, electrical, towing, accident, and general.
- Mechanic years of experience accepts values from 0 to 80 years.
- Automated browser tests have not yet been added.
- Live tracking, push notifications, payments, ratings, and admin screens are not included.

## Known UI Bug

### Code0 Robot Edge Flicker

![Code0 robot flickering at the screen edge](./code0-robot-edge-flicker.png)

*Evidence image: `code0-robot-edge-flicker.png`.*

**Reproduction:** Move the Code0 robot/assistant character to the edge of the application window or screen.

**Observed behavior:** The robot flickers when positioned against the screen edge.

**Impact:** This is a visual UI issue in the development tool interface. It does not affect RideRescue data, API requests, authentication, or customer/mechanic workflows.

**Status:** Documented for follow-up. A future fix should constrain the robot position within the visible viewport and prevent repeated edge repositioning.
