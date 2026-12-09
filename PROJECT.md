# Project Analysis — Company Social + Talkhouse Chat

A MERN app that mixes two things:

1. **Talkhouse core** (forked from `saalikmubeen/talkhouse`): real-time 1:1 messaging, friend invitations, online status, typing indicator, and WebRTC audio/video calls with screen sharing.
2. **Company social layer** (added on top): companies register and get approved by an admin, owners add employees, and employees share posts with images, likes and comments inside their company. A profanity filter checks posts.

> `README.md` still describes only the upstream Talkhouse project. This file describes the code as it is now.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 17, TypeScript (partial; mixed `.js`/`.tsx`), CRA (`react-scripts` 5) |
| UI | Material UI 5, styled-components, Emotion, react-slick, emoji pickers |
| State | Redux + redux-thunk (chat/friends/video/auth), React Context (`context/appContext.js`, social features) |
| Realtime | socket.io 4 (signaling + chat), simple-peer (WebRTC) |
| Backend | Node, Express 4, express-async-errors, Joi validation |
| DB | MongoDB via Mongoose 6 |
| Auth | JWT (`jsonwebtoken`), bcryptjs |
| Files | `express-fileupload`, saved to local disk (Cloudinary is installed but was reverted) |
| Email | nodemailer (Gmail SMTP) |
| NLP | `natural` WordTokenizer for the profanity filter |
| Deploy | Docker / docker-compose, nginx for the client production build |

---

## Directory Layout

```
Final/
├── client/                 React app
│   ├── src/
│   │   ├── actions/        Redux actions (auth, chat, friends, videoChat, alert)
│   │   ├── reducers/       Redux reducers
│   │   ├── store/          Redux store
│   │   ├── context/        React Context for posts/profile/company (appContext, reducer)
│   │   ├── api/            axios instance + Talkhouse API calls
│   │   ├── socket/         socketConnection.ts, webRTC.ts
│   │   ├── pages/
│   │   │   ├── Dashboard/  Messenger, FriendsSideBar, AppBar, PostPage, post-edit
│   │   │   ├── newPages/   CompanyRegister, CreateEmployee, adminSection/*
│   │   │   └── Landing, Login, Register, profilePage, ProtectedRoute
│   │   ├── components/     Posts, comments, follow, search, VideoChat/*
│   │   └── assets/         wrappers (styled-components), fonts, images, videos
│   ├── nginx/default.conf
│   └── Dockerfile, Dockerfile.dev
├── server/
│   ├── server.js           Express + HTTP + socket bootstrap
│   ├── routes/             Express routers
│   ├── controllers/        REST handlers
│   ├── socket/             socketServer.js, connectedUsers.js
│   ├── socketControllers/  one handler per socket event
│   ├── models/             Mongoose schemas
│   ├── middlewares/        auth.js, authorizeRoles.js, requireSocketAuth.js, errors
│   ├── errors/             custom error classes
│   └── utils/              checkPermissions, constants (bad words), mailSender
├── docker-compose.yml
└── setup.txt               alternate compose file (local Mongo container)
```

---

## User Roles

`User.role` is a number:

| Role | Meaning (from client code) |
|---|---|
| 1 | Super admin: redirected to `/admin-panel` |
| 2 | Company owner: extra nav links, can create employees |
| 3 | Employee / normal user (default) |
| 4 | Defined in the enum but not used |

---

## Data Models (`server/models`)

- **User**: name, username, email (unique), password (hashed), role, `companyId[]`, profilePicture, coverpage, location, private, friends
- **CompanyRegistered**: CompanyName, CompanyNumber, Location, Contact, Email (unique), IsPan, IsActive, Status (`pending` | `active` | `rejected`)
- **Post**: images[], description, location, likesid[], commentsid[], companyId, userid, saved[]
- **Comment**: content, likes[], commentedBy, postId, postUserId
- **FriendInvitation**: senderId, receiverId
- **Conversation**: participants[], messages[]
- **Message**: author, content, type, date

---

## REST API

All auth goes through `/api/v1/auth`.

### Friends (`/api`)
| Method | Path | Auth |
|---|---|---|
| POST | `/api/invite-friend/invite` | auth |
| POST | `/api/invite-friend/accept` | auth |
| POST | `/api/invite-friend/reject` | auth |
| POST | `/api/invite-friend/removeFriend` | auth |

### Company social (`/api/v1`)
| Method | Path | Auth |
|---|---|---|
| POST | `/api/v1/auth/register`, `/login` | Joi |
| POST | `/api/v1/company/addCompany` | none (public company registration) |
| GET | `/api/v1/company/addCompany` | auth (list companies) |
| PATCH | `/api/v1/company/verifyCompany/:Id` | auth |
| PATCH | `/api/v1/company/rejectCompany/:Id` | auth |
| PATCH | `/api/v1/company/activateCompany/:Id` | auth |
| POST | `/api/v1/company/addCompanyUser/:Id` | auth |
| GET | `/api/v1/company/getsingleCompany/:Id` | auth |
| POST | `/api/v1/posts/upload` | auth |
| GET | `/api/v1/posts/getposts` | auth |
| PATCH | `/api/v1/posts/likepost/:id`, `/unlikepost/:id`, `/updatepost/:id` | auth |
| GET/DELETE | `/api/v1/posts/postdetail/:id` | auth |
| GET | `/api/v1/profile/user/:companyId/search` | auth |
| PUT | `/api/v1/profile/updateprofile/:id` | auth |
| GET | `/api/v1/profile/:id` | auth |
| POST | `/api/v1/comment/post` | auth |
| DELETE | `/api/v1/comment/delete/:id` | auth |
| GET | `/api/v1/comment/get/:id` | auth |

## Socket Events (`server/socket/socketServer.js`)

Socket connections are authenticated by `requireSocketAuth` (JWT).

| Client → Server | Purpose |
|---|---|
| `direct-message` | send and store a message |
| `direct-chat-history` | load a conversation |
| `notify-typing` | typing indicator |
| `call-request` / `call-response` | WebRTC call signaling |
| `notify-chat-left` | peer left the call |
| `disconnect` | clean up online users |

---

## Client Routes (`client/src/App.tsx`)

| Path | Page |
|---|---|
| `/` , `/company/registration` | Landing |
| `/auth/register` | Register |
| `/company/register` | CompanyRegister |
| `/owner/register/:Id` | RegisterOwner (from the approval email link) |
| `/dashboard` | Talkhouse chat/video dashboard |
| `/user` (protected) | Post feed; `create/employee/:Id`, `postdetail/:id` |
| `/profile/:id` (protected) | Profile |
| `/admin-panel` (protected) | Admin: companies, users, posts, comments, invitations |

## Main Flow

1. A company registers (`/company/register`) and gets `Status: pending`.
2. The admin (role 1) approves it in `/admin-panel`, and an email with an owner-registration link is sent.
3. The owner registers (`/owner/register/:Id`) and creates employees.
4. Employees post, like, comment and search profiles inside their company.
5. Friends chat and call each other through the `/dashboard` Talkhouse features.

---

## Environment Variables

**Server**
| Var | Use |
|---|---|
| `MONGO_URI_DEV` / `MONGO_URI` | DB (dev / production) |
| `JWT_SECRET`, `JWT_LIFETIME` | tokens |
| `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` | Gmail SMTP for nodemailer |
| `PORT` | default `8080` |
| `CLIENT_ORIGINS` | allowed socket origins, comma-separated |
| `NODE_ENV` | `production` switches the DB URI and disables morgan |

**Client**
| Var | Use |
|---|---|
| `REACT_APP_API_URL` | Full API URL, e.g. `http://localhost:8080` |

---

## Running

### Manual
```bash
# server
cd server && npm install && npm run dev      # listens on :8080

# client
cd client && npm install && npm start        # :3000
```
Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`. Set `REACT_APP_API_URL` to the server URL and add the client's origin to `CLIENT_ORIGINS`.

### Docker
```bash
docker-compose up --build
```
Docker reads secrets from `server/.env`. The API runs on `:8080` and the client on `:3000`.

---

## Known Issues & Improvement Roadmap

Ordered by priority.

### 🔴 Critical (security): fixed in code
1. **Committed secrets.** The real ones were in `setup.txt` (a MongoDB Atlas password, a Gmail app password and a JWT secret). They are now removed from `setup.txt` and `docker-compose.yml`, which both use `env_file: ./server/.env` (untracked). `client/.env` is untracked. Templates: `server/.env.example`, `client/.env.example`.
   **Still to do by hand:** rotate the Atlas password and the Gmail app password, because the old values remain in git history. Optionally purge the history with `git filter-repo` and force-push.
2. **Role from the client.** `/api/v1/auth/register` now always creates role 2 (owner). It requires an approved company and allows one owner per company. Joi strips any `role` the client sends. `addCompanyUser` always creates role 3. The admin (role 1) is set directly in the database.
3. **Role checks.** `middlewares/authorizeRoles.js` reads the role from the DB. Approving, rejecting and activating companies and listing all companies are admin only. `addCompanyUser` is for admins and owners; owners can only add employees to their own company.
4. **Logging.** The header log in `auth.js` and the token log in `api.ts` are removed.
5. **Friend invitation routes** validate `email`, `invitationId` and `friendId` (24-character hex ObjectId).
6. **`/api/v1/auth`** validates register and login with Joi (`stripUnknown`).
7. **Uploads.** All file saves go through `utils/saveImage.js`: JPEG, PNG, WEBP and GIF only, random UUID names (no path traversal), 5 MB per file, 10 files per request (`express-fileupload` limits).
8. **Ownership.** Only the author can update a post. Only the comment author or the post owner can delete a comment. Users can only update their own profile and only post into their own company. Only paths already on a post are accepted as kept images.
   Also fixed: `express-async-errors` is now loaded (thrown errors used to hang requests), the profanity filter now blocks the post (it used to continue) and ignores case, and socket auth no longer crashes when the token is missing.

Remaining security items (not done yet): escape the regex in `searchProfile` (ReDoS), check the file type from its bytes instead of the client-sent `mimetype`, add `helmet` and `express-rate-limit`.

### 🟠 Bugs / config: fixed
- The port mapping in both compose files is now `8080:8080`, matching the server.
- The Mongo URI typo (`ta;lkhouse`) is fixed. That URI now lives in `server/.env`.
- Socket CORS origins come from `CLIENT_ORIGINS` (comma-separated, default `http://localhost:3000`).
- The client uses one variable, `REACT_APP_API_URL` (full URL, so `https://` works). `REACT_APP_MAIN_URL` is gone.
- `express.json()` is registered once.
- `server/public/{uploads,posts}` exist, and static files are served with an absolute path. User uploads are git-ignored. In Docker dev, the `./server:/app` bind mount keeps uploads on the host.
- The default avatar was moved to `public/uploads/download.jpg`, the path the User model expects.

Still open: the client renders image paths such as `/uploads/x.jpg` against its own origin (`:3000`), not the API. Prefix them with `REACT_APP_API_URL`, or proxy `/uploads` and `/posts` in nginx. Production containers need a volume (or Cloudinary/S3) for `public/`.

### 🟡 Code health
Done:
- **One auth system.** `/api/auth` (`auth.controller.js`, `authRoutes.js`, `requireAuth.js`) is removed. Login and register go through `/api/v1/auth`, whose response also carries `userDetails` for the chat side. The client logs in once; `Dashboard` copies the context user into Redux. `api.ts` sends the stored `token`, which also fixes the friend invite calls that never sent a token.
- The typos are renamed: `postController.js` and the `/admin-panel` route.
- Removed packages: `multer`, `datauri`, `cloudinary`, `moment`, `emoji-mart`, `emoji-picker-react` and `react-input-emoji` (no emoji library was imported anywhere).
- Removed unused files: `DUMMY_MESSAGES.ts`, the inline dummy arrays, `fonts/example.html` and `style.css`, 25 unreferenced images, all 6 unused videos and 4 unused fonts.
- `package.json` files are renamed to `winkle-media-server` and `winkle-media-client`, with author and MIT license. `LICENSE` keeps the upstream copyright, which MIT requires.
- `moment` is replaced by `client/src/utils/timeAgo.js` (`Intl.RelativeTimeFormat`).
- TypeScript is upgraded to 4.9.5 (the newest version `react-scripts` 5 accepts). `tsc --noEmit` and `npm run build` pass.

Open:
- **One state system:** move the Context features (`context/appContext.js`, about 1,050 lines, used by 29 files) into Redux Toolkit slices.
- **One language:** convert the remaining 71 `.js` client files to `.tsx`.
- `@types/react` 16 does not match React 17. `Login.tsx` is not routed (dead code).

### 🟢 Features
- **Profanity filter**: the current list is an exact-match token list (English + Nepali). Add case folding (`toLowerCase()`), leetspeak normalization, and apply it to comments and chat too.
- **Media storage**: move uploads to Cloudinary or S3 (the earlier Cloudinary attempt was reverted; finish it).
- **Email**: forgot/reset password, email verification, and invite emails (`mailSender.js` already exists).
- **Pagination** on `getposts` and comments.
- **Notifications** over the socket for likes and comments.
- **Group chat / group calls** (upstream TODO). simple-peer mesh works for up to about 4 people; use an SFU (mediasoup or LiveKit) beyond that.
- **TURN server** (coturn). Without one, WebRTC calls fail behind strict NATs.
- **Encrypt messages at rest** (upstream TODO).
- **Tests**: none exist. Start with supertest for the auth and company approval routes.
- **CI**: GitHub Action running lint, build and test.
- **Rate limiting** (`express-rate-limit`) on login and register. **helmet** for security headers.
