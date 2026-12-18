# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
# RecordVault — Version-Controlled Record Management System

MERN application with EDITOR and VIEWER roles.

## Features

- User registration and login with JWT authentication
- EDITOR and VIEWER role-based dashboards
- Profile display for the signed-in user
- EDITOR creates records and assigns them to VIEWER accounts
- EDITOR updates records they created
- Every record begins at Version 1
- Every update creates a new version; prior versions remain in history
- EDITOR and assigned VIEWER can view accessible record history
- VIEWER cannot create or update records
- Record access is enforced by the backend

## Project structure

```text
records.api(1)/
├── models/
├── client/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
├── records.js
├── auth.js
├── .env
└── package.json
```

## Environment variables

Create or retain the backend `.env` file in the project root. Do not commit it.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=3000
EDITOR_REGISTRATION_CODE=your_editor_registration_code
```

Do not publish real database credentials, JWT secrets, or editor registration codes.

## Run locally

Terminal 1 — from the project root:

```bash
node records.js
```

Terminal 2 — from the project root:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

The frontend expects the backend at `http://localhost:3000`. The backend CORS configuration currently allows `http://localhost:5173`.

## API routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/register` | Public | Register EDITOR or VIEWER |
| POST | `/login` | Public | Login and receive JWT |
| GET | `/profile` | Authenticated | Fetch own profile |
| GET | `/users` | EDITOR | List users for assignment |
| POST | `/records` | EDITOR | Create and assign a record; saves Version 1 |
| GET | `/records` | Authenticated | Fetch records created by or assigned to current user |
| PUT | `/records/:id` | EDITOR creator | Update current record and save next version |
| GET | `/records/:id/versions` | Creator or assigned user | Fetch version history |

## End-to-end test

1. Register one EDITOR using the editor registration code.
2. Register one VIEWER.
3. Sign in as EDITOR and create a record assigned to the VIEWER.
4. Confirm the record appears in the editor's record list.
5. Sign out and sign in as the VIEWER. Confirm the assigned record appears.
6. Confirm the VIEWER can open version history but has no edit/create controls.
7. Sign out and sign in as the EDITOR. Update the record.
8. Open history and confirm Version 1 and Version 2 both appear.
9. Confirm a VIEWER update request is rejected by the backend.
10. Confirm an unrelated user cannot access the record or its history.

## Important

The replacement frontend files in this completion bundle are intended for the existing `client/src/` directory. Keep the existing backend and `.env` file. Do not upload `.env`, `node_modules`, or `client/dist` to GitHub.
