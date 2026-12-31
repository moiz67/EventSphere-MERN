# EventSphere — Expo & Event Management Platform

**Live Demo:** https://eventsphere-mern-client-dudq.vercel.app/

**EventSphere** is a full-stack MERN (MongoDB, Express, React, Node.js) platform for trade show organizers, exhibitors, and attendees featuring interactive 3D floor plans, real-time Socket.IO synchronization, role-based dashboards, and an AI event concierge.

---

## Features

- **Interactive 3D & 2D Expo Floor Plan** (`Three.js`, `@react-three/fiber`, `@react-three/drei`)
  - Multi-level convention hall (`Ground Floor`, `1st Floor`, `2nd Floor`, `VIP Sky Floor`) plus exterior convention complex view.
  - Real-time booth status (`AVAILABLE`, `RESERVED`, `OCCUPIED`), search, 3D wayfinding navigation, layer toggles, and instant booth booking.
- **Role-Based Portals (JWT + bcryptjs)**
  - **Admin / Organizer**: Expo CRUD, exhibitor approvals, booth assignment, 3D Floor Builder, schedule/speaker management, analytics, and live notifications.
  - **Exhibitor**: Company profile management, product catalog, assigned 3D booth editor, B2B meeting requests, and live attendee messaging.
  - **Attendee**: Expo registration, digital holographic QR pass, conflict-checked session schedule, favorite exhibitors, and direct messaging.
- **AI Event Concierge**
  - Floating assistant querying live database expos, booths, sessions, facilities, and admin occupancy insights (with optional Google Gemini API integration).
- **Real-Time Sync (Socket.IO)**
  - Authenticated user rooms for live messages and instant floor-plan booth status updates.

---

## Technologies Used

- **Frontend**: React 18, Vite, React Router DOM, Bootstrap 5, Lucide React, Three.js, `@react-three/fiber`, `@react-three/drei`, Recharts, Axios, Socket.IO Client.
- **Backend**: Node.js, Express.js (ES Modules), MongoDB, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Socket.IO, CORS, `dotenv`.
- **Database**: MongoDB Atlas.

---

## Folder Structure

```text
EventSphere/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Navbar, Sidebar, Footer, AI Modal, Badge, Booking, Ticker
│   │   ├── context/            # AuthContext, SocketContext, ThemeContext
│   │   ├── layouts/            # PublicLayout, DashboardLayout
│   │   ├── pages/
│   │   │   ├── admin/          # Admin dashboards & 3D Floor Builder
│   │   │   ├── attendee/       # Attendee schedule, favorites, events, messages
│   │   │   ├── exhibitor/      # Exhibitor booth, profile, products, messages
│   │   │   └── public/         # Home, Expos, 3D Floor Plan, Schedule, Speakers, Auth
│   │   ├── services/           # Axios API client (api.js)
│   │   ├── three/              # 3D & 2D spatial components
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── server/                     # Express + Socket.IO backend
│   ├── config/                 # db.js, jwt.js, socket.js
│   ├── controllers/            # Route controllers
│   ├── middleware/             # auth.js, roleCheck.js, errorHandler.js
│   ├── models/                 # Mongoose schemas
│   ├── routes/                 # REST API route definitions
│   ├── scripts/seed.js         # Database seed script
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .env.example
├── .gitignore
├── Dockerfile
├── render.yaml
├── package.json
└── README.md
```

---

## Installation & Environment Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/<your-username>/EventSphere.git
cd EventSphere
npm run install:all
```

### 2. Configure Environment Variables

Copy the example files and fill in your own values (never commit `.env` files):

**Backend (`server/.env` — from `server/.env.example`):**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/eventsphere?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_string
CLIENT_URL=http://localhost:5173
AI_API_KEY=your_gemini_api_key_here
```

**Frontend (`client/.env` — from `client/.env.example`, optional for local dev):**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_ENABLE_DEMO_LOGIN=true
```

### 3. Database Setup (MongoDB Atlas)

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy your connection string into `server/.env` as `MONGO_URI`.
2. Seed sample expos, booths, exhibitors, speakers, and sessions:
   ```bash
   npm run seed
   ```

---

## Running Locally

- **Development (Backend + Frontend concurrently):**
  ```bash
  npm run dev
  ```
  - Frontend: `http://localhost:5173`
  - Backend API: `http://localhost:5000`
- **Production Build & Unified Server:**
  ```bash
  npm run build
  npm start
  ```

---

## API Overview

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/health` | Server health check | Public |
| `POST` | `/api/auth/register` | Register attendee or exhibitor | Public |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public |
| `GET` | `/api/auth/me` | Get authenticated profile | Protected |
| `GET` | `/api/expos` | List expos (filter/search) | Public |
| `GET` | `/api/booths` | List 3D floor booths | Public |
| `POST` | `/api/booths/:id/apply` | Reserve an available booth | Protected |
| `GET` | `/api/exhibitors` | Search exhibitors | Public |
| `GET` | `/api/exhibitors/my` | Get logged-in exhibitor profile | Protected |
| `GET` | `/api/sessions` | List keynote & workshop schedule | Public |
| `POST` | `/api/sessions/:id/register` | Bookmark session with conflict check | Protected |
| `POST` | `/api/ai/chat` | AI concierge & analytics insights | Public |
| `GET` | `/api/analytics` | Admin metrics & occupancy stats | Admin |

---

## Deployment

### Backend (Bonto — Free Node.js Hosting)
1. Open [Bonto](https://bonto.dev/hosting/nodejs), create a free account, and create a new Node.js app.
2. Connect the GitHub repository `moiz67/EventSphere-MERN` using Bonto's Git deployment flow. Keep the app's project/root directory at the repository root (not `/client` or `/server`).
3. The root `package.json` runs a `postinstall` step that installs the backend dependencies from `server/package.json`. The start command is already `node server/server.js`; Bonto supplies the `PORT` environment variable.
4. Add these environment variables in the Bonto app settings:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long random secret
   - `CLIENT_URL` = your deployed Vercel frontend URL (for example, `https://your-app.vercel.app`)
   - `NODE_ENV` = `production`
   - `AI_API_KEY` = your Gemini API key (optional)
5. Deploy the app and copy its HTTPS `.bonto.page` URL.
6. Confirm the backend is healthy at `https://<your-bonto-domain>/api/health`.

**Free-tier note:** Bonto currently lists 75 runtime hours/month, 512 MB RAM per app, and automatic sleep after 15 minutes of inactivity. The free app wakes when it receives a new request, so the first request after sleeping may take longer. Check Bonto's current limits before relying on it for a live production event.

### Frontend (Vercel)
1. Keep the existing frontend deployment on [Vercel](https://vercel.com), with **Root Directory** set to `client`.
2. Set these Environment Variables in Vercel:
   - `VITE_API_URL` = `https://<your-bonto-domain>/api`
   - `VITE_SOCKET_URL` = `https://<your-bonto-domain>`
   - `VITE_ENABLE_DEMO_LOGIN` = `false` (recommended for production)
3. Redeploy the frontend after adding or changing environment variables. `client/vercel.json` handles SPA routing automatically.

**Important:** Do not set `VITE_SOCKET_URL` to the Vercel frontend URL. REST API requests and Socket.IO must connect to the Bonto backend domain. The backend already reads `CLIENT_URL` for Express CORS and Socket.IO CORS.

---

## Screenshots

> Add screenshots of your running application to `docs/screenshots/` and update the links below.

- **Home & Dual Theme (Light / Neon Green Dark)**: `![Home](./docs/screenshots/home.png)`
- **Interactive 3D Expo Floor Plan**: `![3D Floor Plan](./docs/screenshots/floor-plan-3d.png)`
- **Admin Analytics & 3D Floor Builder**: `![Admin Dashboard](./docs/screenshots/admin-dashboard.png)`
