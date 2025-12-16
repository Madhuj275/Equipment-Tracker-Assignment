# Equipment Tracker Assignment

Simple single-page app to manage equipment with a React frontend and an (Node.js+Express) backend using Neon For PostgreSQL Database. 

## Run Locally

1. Backend
   - `cd server`
   - `npm install`
   - Create `.env` in `server/` with `DATABASE_URL` (Neon connection string)
   - Example: `DATABASE_URL=postgres://<user>:<password>@<host>/<db>?sslmode=require`
   - If your Neon string includes `channel_binding=require`, remove it for Node.js clients
   - Do not commit `.env` (it’s ignored via `server/.gitignore`)
   - `npm start`
   - API runs on `http://localhost:5000`

2. Frontend
   - In another terminal: `cd client`
   - `npm start`
   - App opens at `http://localhost:3000`

The frontend is configured with a development proxy to the backend.

## API Endpoints

- `GET /api/equipment` – list all equipment
- `POST /api/equipment` – add equipment
- `PUT /api/equipment/:id` – update equipment by id
- `DELETE /api/equipment/:id` – delete equipment by id

Payload fields:
- `name` (string)
- `type` (one of: Machine, Vessel, Tank, Mixer)
- `status` (one of: Active, Inactive, Under Maintenance)
- `lastCleanedDate` (ISO date string, e.g., `2025-12-01`)

## Features

- Table view with sorting (click column headers)
- Search by name, filter by type and status
- Add, edit, delete equipment
- Basic form validation
- Mobile-responsive layout

## Assumptions

- Development use case; JSON file is sufficient and single-user
- Dates are stored as strings and validated via `Date.parse`
- Basic error messages are surfaced to the UI; no i18n

## Improvements If Given More Time
- Add pagination and server-side filtering/sorting for large datasets
- Improve validation and error handling with a schema validator
- Enhance UI/UX with components library and accessibility audit
- Add unit/integration tests and CI checks
- Containerize with Docker and add environment-based configuration
- Add optimistic updates and better loading/error states
- Replace JSON fallback with database-only mode and proper migrations


<img width="1909" height="863" alt="image" src="https://github.com/user-attachments/assets/cfd06a21-c548-421f-90bd-80c201de119d" />

