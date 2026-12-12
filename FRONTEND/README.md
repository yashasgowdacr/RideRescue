# RideRescue Frontend

React + Vite frontend for the RideRescue roadside assistance API.

## Run
1. Ensure the backend is running on `http://localhost:5000`.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and adjust `VITE_API_BASE_URL` if needed.
4. Run `npm run dev` and open `http://localhost:5173`.
5. Run `npm run build` to verify the production build.

The UI uses the endpoints exercised during manual testing: auth register/login/me, vehicle GET/POST, request create/available/accept/status/history, mechanic availability and nearby search. Verify endpoint names against your backend before extending functionality. Do not commit `.env` or credentials.
