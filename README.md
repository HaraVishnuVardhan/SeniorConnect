# SeniorConnect

SeniorConnect is a MERN campus community where juniors and seniors learn together, share helpful resources, resolve public doubts, and trade useful items.

## Features

- **Roll-number classification:** extracts the enrollment batch from a roll number (for example, `AM.EN.U4ELC26001` becomes the 2026 batch) and labels a student as a junior or senior from that batch.
- **Public doubt board:** any verified student can read and answer a doubt; its author can mark it **✓ Resolved** when they have what they need.
- **Senior tagging:** a junior can optionally tag an earlier-batch student while keeping the discussion visible to the whole community.
- **Resource library:** students can share links to notes, PDFs, videos, and courses.
- **Campus marketplace:** students can publish items for sale, show contact details, and mark an item as sold.
- **Secure accounts:** passwords are bcrypt-hashed and API access is guarded by JWTs.

## MERN stack

- **MongoDB** with Mongoose models for users, doubts, answers, resources, and listings
- **Express** and **Node.js** REST API
- **React** client built with Vite

## Run locally

### 1. Start MongoDB

Run a local MongoDB server, or create a free MongoDB Atlas database and use its connection string.

### 2. Configure the API

Copy `backend/.env.example` to `backend/.env`, then set:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/seniorconnect
JWT_SECRET=replace_this_with_a_long_random_secret
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Install and start the API:

```bash
cd backend
npm install
npm start
```

### 3. Start the React client

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

To serve the compiled React application from Express, run `npm run build` in `frontend`, then start the backend and open [http://localhost:5000](http://localhost:5000).

## Roll-number convention

SeniorConnect reads the two digits immediately before the final three digits as the enrollment year. The displayed study year is based on the current calendar year and capped at year four. A first-year student is shown as a junior; students in later years are shown as seniors relative to incoming batches.

## Checks

```bash
cd backend
npm test
```

The old PostgreSQL files are retained only as a legacy reference and are not used by the MERN runtime.
