# DeployTrack

A lightweight release operations workspace for developers. DeployTrack solves the problem of scattered deployment records by keeping projects, versions, environment targets, outcomes and release logs in a single authenticated application.

**Scope:** deployment tracking, not deployment execution. No cloud builds, webhooks, containers or rollbacks are triggered by this MVP. Records reflect the outcomes entered by users.

## Features

- Register, sign in and sign out; bcrypt password hashing and expiring JWT sessions
- Create, list, edit and delete personal projects with optional repository links
- Record releases for development, staging and production
- Track version, commit SHA, release notes and timestamped logs
- Enforce lifecycle: pending → in progress → successful or failed
- Search and filter by project, environment and status
- View analytics, including completion success rate and recent deployments
- Protect every resource with owner-scoped queries, validate inputs, handle API errors
- Responsive React UI with accessible labels and empty/loading/error states

## Screenshots

The following screenshots were captured from the running application with a real temporary MongoDB database and sample records.

![Dashboard](docs/screenshots/dashboard.png)

![Deployment details](docs/screenshots/deployment.png)

![Login](docs/screenshots/login.png)

## Stack and architecture

MongoDB (local or Atlas), Mongoose, Express 5, Node.js, React 19, Vite, Tailwind CSS, local shadcn-style UI primitives (Radix Slot, CVA and Tailwind), React Router, Lucide, Recharts, Zod, JWT, bcrypt, Supertest and Node's test runner.

```mermaid
flowchart LR
  Browser[React / Vite UI] -->|JSON REST + Bearer JWT| API[Express API]
  API --> MW[Authentication + Zod validation]
  MW --> Routes[Resource routes]
  Routes --> Logic[Lifecycle and analytics]
  Routes --> ODM[Mongoose models]
  ODM --> DB[(MongoDB)]
```

```text
deploytrack/
  client/                React frontend
    src/components/      Layout, shared components, UI primitives
    src/pages/           Auth, overview, projects, deployments
    src/lib/             API and authentication context
  server/
    src/models/          User, Project, Deployment
    src/middleware/      Auth, request validation, API errors
    src/routes/          Resource handlers
    src/services/        Status rules, analytics, Zod schemas
    test/                Unit and real MongoDB integration tests
  docs/                  Code0 template, demo guide, verification
  .github/workflows/     Continuous integration
```

## Run locally

Prerequisites: Node.js 22+ (LTS recommended), npm, and MongoDB 7+ locally or a MongoDB Atlas connection string.

1. Extract or clone the repository, then open its root in VS Code.
2. Install dependencies: `npm ci`. If your npm version requests approval for dependency install scripts, review bcrypt/esbuild and approve only trusted dependencies.
3. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` and a strong secret. Generate a secret using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
4. Start MongoDB locally, or configure Atlas network access and database credentials.
5. Run `npm run dev` from the root and open http://localhost:5173. The API listens on http://localhost:4000 and Vite proxies API requests.
6. Register an account. Create a project, then a deployment.

For PowerShell: `Copy-Item server/.env.example server/.env`. For Bash: `cp server/.env.example server/.env`.

### Production

Run `npm run build`, then `npm start`. Express serves the built client and REST API from one origin. Set the server environment variables on your host. For separately hosted frontend and backend, set `VITE_API_URL` before building (e.g. `https://your-api.example.com`) and configure `CLIENT_ORIGIN` to the frontend origin.

Never commit production credentials or `.env`.

## API

All routes except register, login and health require a Bearer JWT. All project/deployment queries are scoped to the authenticated owner.

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | API liveness |
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in |
| GET | /api/auth/me | Current user |
| GET, POST | /api/projects | List / create projects |
| PUT, DELETE | /api/projects/:id | Update / delete project |
| GET, POST | /api/deployments | List / create records |
| GET, DELETE | /api/deployments/:id | Details / delete |
| PATCH | /api/deployments/:id/status | Controlled status transition |
| POST | /api/deployments/:id/logs | Add a timestamped log |
| GET | /api/dashboard/stats | User-specific analytics |

List deployments supports optional `project`, `environment` and `status` query parameters. Errors return JSON with a message. Ownership violations return 404; invalid input returns 400; conflicts return 409.

## Testing

Run `npm test`. Tests use a **real** temporary MongoDB process via mongodb-memory-server (first run downloads the platform binary, not a database mock). Alternatively set `TEST_MONGO_URI` to a dedicated test database server; tests create and drop a randomly named database. Do not point tests at production infrastructure.

The automated tests cover valid and invalid lifecycle transitions, analytics, authentication, project CRUD, cross-account isolation, deployment creation, logs, filters, status changes and deletion. Run `npm run build` to verify the client production compile.

See [verification](docs/verification.md) for observed results and [demo guide](docs/demo.md) for a repeatable demonstration.

## Known limitations

- Manual release tracking; no actual deployment engine, GitHub integration or rollback execution.
- Single-user ownership per account, no shared teams or role hierarchy.
- Pagination and server-side text search are intentionally deferred; list and analytics queries suit small workspaces.
- Project deletion requires removing deployments first. A concurrent project deletion and deployment creation could race; a production version should use a transaction or soft deletion.
- Logs are capped at 500 per deployment; no archival/rotation.
- Browser JWT is stored in sessionStorage for MVP simplicity; production should use secure HttpOnly cookies or an equivalent hardened session strategy.
- No password reset, email verification, or MFA.
- The success rate excludes pending and in-progress records. Activity chart counts deployments by UTC creation date and current status.
- A live hosted deployment is not included; MongoDB credentials and hosting account configuration are required.

## Code0 development experience — completion required

The assessment requires actual use of the Code0 VS Code extension, and 3–5 specific activities. This starter was built with ChatGPT assistance; **Code0 was not run in this environment**. Complete the activities yourself and honestly record prompts, independent checks and results in [Code0 usage](docs/code0-usage.md). Replace this section with a summary of your actual experience before submission.

## Submission

Create a public repository under your GitHub account after reviewing the code and completing Code0 activities. Use the Git commands below from the root:

```bash
git init
git add .
git commit -m "Build DeployTrack MERN release tracking MVP"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/deploytrack.git
git push -u origin main
```

Review staged files for secrets before pushing. Include genuine screenshots or a short recording of the workflow, the public repository URL, and your actual test and Code0 evidence in the assessment submission.
