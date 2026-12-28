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

### Backend (Railway)
1. Push this repository to GitHub and create a project on [Railway](https://railway.com).
2. Choose **Deploy from GitHub repo** and select this repository.
3. In the service settings, set **Root Directory** to `/server`.
4. Set the **Start Command** to `node server.js` (the server package also supports `npm start`).
5. Add these service variables:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long random secret
   - `CLIENT_URL` = your deployed Vercel frontend URL
   - `NODE_ENV` = `production`
   - `AI_API_KEY` = your Gemini API key (optional)
6. Deploy the service, then open Railway's **Networking** settings and generate a public domain. Use that HTTPS domain for the frontend variables below.
7. Confirm the backend is healthy at `https://<your-railway-domain>/api/health`.

### Frontend (Vercel)
1. Import the repository in [Vercel](https://vercel.com).
2. Set **Root Directory** to `client`.
3. Add Environment Variables:
   - `VITE_API_URL` = `https://<your-railway-domain>/api`
   - `VITE_SOCKET_URL` = `https://<your-railway-domain>`
   - `VITE_ENABLE_DEMO_LOGIN` = `false` (recommended for production)
4. Redeploy the frontend after adding or changing environment variables. `client/vercel.json` handles SPA routing automatically.

**Important:** Do not set `VITE_SOCKET_URL` to the Vercel frontend URL. Socket.IO must connect to the Railway backend domain.

---

## Screenshots

> Add screenshots of your running application to `docs/screenshots/` and update the links below.

- **Home & Dual Theme (Light / Neon Green Dark)**: `![Home](./docs/screenshots/home.png)`
- **Interactive 3D Expo Floor Plan**: `![3D Floor Plan](./docs/screenshots/floor-plan-3d.png)`
- **Admin Analytics & 3D Floor Builder**: `![Admin Dashboard](./docs/screenshots/admin-dashboard.png)`
