# SeniorConnect

SeniorConnect is a verified community for the **EEE** and **ELC (Electrical and Computer Engineering)** students of one college. It helps students find the right senior or junior, ask public academic questions, share permitted course material, and chat privately after both people agree to connect.

> **Important:** this repository is a working product starter, not an identity provider. Before launch, import the college-maintained roster and configure secure credentials and storage.

## What it solves

- A 2024 ELC student such as `AM.EN.U4ELC24049` can discover all registered EEE and ELC students from earlier cohorts as seniors (`2022`, `2023`, …) and later cohorts as juniors (`2025`, `2026`, …).
- Seniors and juniors can share skills, interests, PYQs, notes, lab material, and helpful answers in one verified space.
- Private messages remain locked until a connection request is accepted by the recipient.

The relationship is calculated from a verified cohort year instead of hard-coding a list of batches, so it continues to work as new classes join.

## Product features

- Roster-led registration and login
- Combined, verified EEE + ELC people directory with senior / peer / junior views
- Profile, skills, interests, links, and contact preferences
- Connection requests with pending, accepted, declined, and blocked states
- Accepted-connection-only direct messaging with real-time Socket.IO support
- Public doubt feed, answers, votes, and accepted answers
- Searchable resource library for PYQs, notes, lab files, and authorized textbooks
- Dashboard activity and quick actions
- AI-ready support surface for answer drafts, duplicate-question suggestions, and resource-aware search
- Admin-ready roster import and moderation paths

## College ID and verification model

For an ID such as `AM.EN.U4ELC24049`:

| Part | Meaning |
| --- | --- |
| `ELC` | Branch (ELC, or EEE) |
| `24` | Joining year / cohort, i.e. 2024–2028 |
| `049` | Student sequence within the cohort |

Students do **not** choose their branch or batch during signup. An administrator imports official, active roster rows containing at least the roll number, name, branch, cohort year, and an activation credential hash. Registration matches the roll number to that roster row and only then creates the profile.

Do not collect or store a student's college portal password. Use a separately issued one-time activation code/password, an official email OTP, or an approved SSO integration. Store only a slow password hash (for example bcrypt or Argon2), never plaintext credentials.

## Tech stack

- **Client:** React + Vite, responsive CSS
- **Server:** Node.js, Express, Socket.IO
- **Data:** MongoDB + Mongoose
- **Authentication:** JWT-based API session flow
- **Uploads:** local-development upload support with a production-ready Cloudinary/S3 integration point
- **Deployment:** Docker / Docker Compose or a Node host such as Render

## Run locally

### Prerequisites

- Node.js 22 or later
- npm 10 or later
- MongoDB 8+ running locally, or a MongoDB Atlas connection string

### 1. Install and configure

```bash
git clone <your-repository-url>
cd SeniorConnect
npm install
```

Copy the environment templates, then update the values for your machine:

```bash
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

On macOS/Linux, use `cp` in place of `Copy-Item`.

At minimum, set these server variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/seniorconnect
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_ORIGIN=http://localhost:5173
```

The client template supports:

```env
VITE_API_URL=http://localhost:5000/api
VITE_DEMO_MODE=true
```

Set `VITE_DEMO_MODE=false` when connecting the UI to the API in a real environment.

### Bootstrap the first administrator and official roster

The protected admin API deliberately has no public first-admin shortcut. Before launch, create a **private JSON file outside this repository** with official roster data and a separately issued activation password for each student:

```json
[
  {
    "rollNumber": "AM.EN.U4ELC24049",
    "fullName": "Student Name",
    "activationPassword": "separate-long-activation-password",
    "active": true
  }
]
```

On the secure administrator machine, run the bootstrap command and name one ID from that file as the initial administrator:

```bash
npm --workspace server run bootstrap:roster -- C:\secure\eee-elc-roster.json AM.EN.U4ELC24049
```

The bootstrap script derives branch and batch from each ID, hashes activation passwords, and promotes only the specified roster member. Never commit the JSON source file or reuse the college portal password as an activation password.

### 2. Create local demo data

Start MongoDB, then seed the safe sample roster and demo content:

```bash
npm run seed
```

The seed script prints the demo login details it creates. These accounts are only for local development. Delete/reseed them before a public deployment and never add real student records to source control.

After starting the API, you can run the included end-to-end check with `npm run test:smoke`. It validates roster identity, cohort grouping, request-gated messaging, and resource moderation against the seeded database.

### 3. Start the app

```bash
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The API health endpoint is normally at `http://localhost:5000/api/health`.

### Build and run the production server locally

```bash
npm run build
npm start
```

The Node server serves the built client in production when the client build directory is present.

## Docker

Docker Compose starts MongoDB and the application together:

```bash
docker compose up --build
```

MongoDB is intentionally available only to the Compose network; it is not published to your host machine. For a real deployment, set `JWT_SECRET` through a local untracked `.env` file or your host's secret manager, for example:

```env
JWT_SECRET=use-a-long-unique-random-production-secret
```

The Compose fallback is local-development-only. Before exposing the app beyond your computer, set a real secret, use managed MongoDB or durable backup volumes, and set a real production origin.

## Deploy on Render

1. Push this folder to a Git repository.
2. Create a MongoDB Atlas database (or another managed MongoDB service) and restrict network access appropriately.
3. Create a new Render Blueprint from the repository; `render.yaml` provides the web-service outline.
4. Set `MONGODB_URI` to the managed database URI and review `JWT_SECRET`, `CLIENT_ORIGIN`, upload storage credentials, and CORS settings in Render.
5. Run the roster import/seed process against the production database from a secure administrator machine; do not ship demo accounts.

For any host, run `npm run build` during build and `npm start` at runtime. Configure a persistent object store (Cloudinary or S3) for user-uploaded resources; local disk uploads are not durable on most serverless/container hosts.

## Production checklist

- [ ] Import only the official EEE/ELC roster; keep its source file private.
- [ ] Replace every demo password and rotate the JWT secret.
- [ ] Serve the site over HTTPS and use secure, short-lived sessions / refresh-token controls.
- [ ] Allow the directory only to authenticated, verified students.
- [ ] Add rate limits to login, requests, uploads, posts, and messages.
- [ ] Validate file type and size on the server, virus-scan where available, and use signed private download URLs.
- [ ] Give administrators an audit log, moderation queue, and the ability to deactivate a roster record.
- [ ] Set database backups, monitoring, error tracking, and a data-retention policy.
- [ ] Test account blocking, report handling, and message authorization before launch.

## Privacy, safety, and ownership

- Do not show full roll numbers publicly by default. Students should control any optional visibility of contact/social links.
- A user may message another student only after an accepted request. Blocking must immediately prevent discovery and chat.
- Provide report controls for profiles, posts, answers, resources, and messages. Route reports to authorized departmental moderators.
- Students may upload only materials they are authorized to share. Public scans of copyrighted textbooks can create legal problems; use a report/removal process and prefer official links or library records.
- Keep private messages, blocked users, and unapproved uploads out of search and AI indexing.

## AI boundary

AI is most useful after the verified community features are stable. The intended design is to search only approved public doubts, answers, and authorized resources, then return a clearly marked **AI-assisted draft** with links to the supporting material. It should never present an AI answer as a peer's answer, inspect private messages, or automatically publish content without a student review.

## Suggested first administrator workflow

1. Prepare a private CSV from the official class list.
2. Normalize IDs and verify that branch/cohort metadata is correct.
3. Hash a separate activation credential for every roster row.
4. Import the roster using the protected admin flow.
5. Test registration with one EEE and one ELC account across multiple cohort years.
6. Confirm that a 2024 student sees 2022/2023 as seniors and 2025+ as juniors.
7. Enable the directory only after privacy, report, and connection-gating checks pass.

## Project structure

```text
SeniorConnect/
├── client/        # React user interface
├── server/        # Express API, Socket.IO, MongoDB models, seed scripts
├── Dockerfile     # Production image
├── docker-compose.yml
└── render.yaml    # Render deployment blueprint
```

