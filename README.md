# JobTracker — MERN Stack Job Application Tracker

A full-stack web application built with **MongoDB, Express.js, React.js, and Node.js (MERN)** to organize, track, and manage job applications across hiring stages (`Applied`, `Interview`, `Offer`, `Rejected`).

---

## Core Features
- **Full CRUD Operations:** Create, view, edit, and delete job applications with persistent cloud storage on MongoDB Atlas.
- **Real-Time Summary Dashboard:** Live status counters (`Total`, `Applied`, `Interview`, `Offer`, `Rejected`) recalculated dynamically on every state update.
- **Search & Status Filtering:** Instant client-side search by company or role combined with one-click status filter pills.
- **Quick Status Transitions:** Update an application's stage directly from the list card or edit full details in the form.
- **Input Validation & Error Handling:** Client-side form checks paired with Mongoose schema validations (`required`, `enum`, URL format validation, `trim`) and structured HTTP error responses.

---

## Technologies Used & Application Architecture

### Tech Stack
- **Frontend:** React 19, Vite, Axios, Custom Responsive CSS
- **Backend:** Node.js, Express.js, Mongoose ODM, CORS, dotenv
- **Database:** MongoDB Atlas (Cloud M0 Cluster)
- **AI Development Tool:** CodeZero (`frigga.code0`) VS Code Extension

### Project Architecture
```text
JobTracker/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB Atlas connection via Mongoose
│   ├── controllers/
│   │   └── jobController.js    # REST CRUD handlers & HTTP error status logic
│   ├── models/
│   │   └── Job.js              # Mongoose schema, enum constraints & URL validation
│   ├── routes/
│   │   └── jobRoutes.js        # Express router (/api/jobs)
│   ├── .env                    # Environment variables (excluded from Git)
│   └── server.js               # Express app configuration & middleware
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main React dashboard, state management & Axios integration
│   │   ├── App.css             # Responsive card grid & badge styling
│   │   └── main.jsx            # React DOM entry point
│   └── package.json
├── screenshots/                # Application UI screenshots
└── README.md
```

---

## Installation & Execution Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas account and cluster connection string

### 1. Clone the Repository
```bash
git clone https://github.com<your-username>/JobTracker.git
cd JobTracker
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/` with your MongoDB connection string:
```env
PORT=5000
MONGO_URI=mongodb://<username>:<password>@<cluster-hosts>/jobtracker?ssl=true&replicaSet=<replicaSet>&authSource=admin
```
Start the backend server:
```bash
npm run dev
```
The API will start on `http://localhost:5000`.

### 3. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Screenshots
*(Add your captured screenshots inside the `screenshots/` folder and update filenames below)*
- **Dashboard & Summary Stats:** `![Dashboard](screenshots/dashboard.png)`
- **Filtered View & Edit Form:** `![Filter and Edit](screenshots/edit-filter.png)`

---

## Testing & Known Limitations

### Tested Workflows
1. **Create Application (`POST /api/jobs`):** Added multiple applications with valid fields; verified `201` response and persistence across browser refreshes (`F5`).
2. **Read & Filter (`GET /api/jobs`):** Verified empty-state handling, list rendering, search by company/role, and status filter pills.
3. **Update Status & Details (`PUT /api/jobs/:id`):** Verified quick dropdown status updates recalculate summary stat cards immediately and full edits update MongoDB documents.
4. **Delete Application (`DELETE /api/jobs/:id`):** Verified confirmation dialog, database deletion, and form reset if the deleted item was actively being edited.
5. **Validation & Error Handling:** Verified missing required fields (`company`, `role`), invalid status values, malformed job URLs, and invalid MongoDB ObjectIds return clear error messages instead of crashing.

### Known Limitations
- **Single-User Workspace:** Currently designed as a personal tracker without multi-user JWT authentication.
- **Client-Side Filtering:** Search and status filtering run on fetched records in memory; server-side pagination would be added for datasets exceeding thousands of entries.
- **Network DNS SRV Fallback:** Uses MongoDB Atlas's standard multi-host `mongodb://` URI format to avoid local ISP DNS `querySrv ECONNREFUSED` restrictions.

---

## CodeZero (`Code0`) Usage Experience

### Activity 1: REST API & Schema Architecture (Planned Mode)
- **How Code0 Helped:** Used CodeZero's **Planned Mode** to decompose the backend requirements into a structured 5-task execution plan (`db.js`, `Job.js`, `jobController.js`, `jobRoutes.js`, `server.js`) with explicit field types, `enum` status rules, and URL validation.
- **Independent Verification:** Reviewed the generated plan before approval, checked that `timestamps: true` and `required` validators matched requirements, and verified the API response wrapper structure (`{ success, count, data }`).
- **Outcome:** Produced a modular Express + Mongoose architecture with clean separation between routes, controllers, and models.

### Activity 2: Backend CRUD Implementation & Cloud DB Troubleshooting
- **How Code0 Helped:** Executed the 5 queued backend tasks via CodeZero to generate the Mongoose model, CRUD controller methods, Express router, and server entry point.
- **Independent Verification:** Ran `npm run dev` and discovered `config/db.js` fell back to `localhost:27017` because `.env` used `MONGODB_URI` instead of `MONGO_URI`, and resolved a local network `querySrv ECONNREFUSED` block by switching to the Atlas standard `mongodb://` URI. Tested endpoints via browser (`GET /api/jobs`) to confirm `{ success: true, data: [] }`.
- **Outcome:** Backend API reliably connects to MongoDB Atlas and handles CRUD operations cleanly.

### Activity 3: Frontend State & API Integration Review
- **How Code0 Helped:** Used CodeZero to inspect `frontend/src/App.jsx` and validate Axios response parsing against the backend's `{ success, data }` envelope format.
- **Independent Verification:** Tested Create, Edit, Quick Status Update, Search, Filter, and Delete workflows directly in Chrome (`localhost:5173`), including edge cases like deleting an item currently open in Edit mode and submitting whitespace-only inputs.
- **Outcome:** Responsive, bug-free React dashboard synchronized with MongoDB Atlas.

### Activity 4: Error Handling & Security Audit
- **How Code0 Helped:** Used CodeZero to review controller error paths and repository configuration for security and resilience.
- **Independent Verification:** Tested malformed ObjectId requests (`/api/jobs/invalid-id`) to verify clean `400`/`404` responses instead of unhandled `500` crashes, and ran `git status` to confirm `backend/.env` and `node_modules/` are properly excluded by `.gitignore`.
- **Outcome:** Confirmed no credentials are exposed in version control and invalid requests return structured JSON errors.
