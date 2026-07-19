# Verandah Server — Gallery API (Express + Multer + MongoDB)

Backend for the Verandah Studio site: stores gallery photo uploads on disk
via **Multer**, saves their metadata in **MongoDB** via **Mongoose**, and
takes contact-form submissions.

## Stack
- Express 5
- Multer — multipart image uploads, disk storage
- Mongoose — MongoDB models + a retrying/stable connection wrapper
- CORS locked to your frontend origin
- Morgan request logging

## Setup

```bash
cd verandah-server
npm install
cp .env.example .env   # then edit MONGO_URI if needed
```

You need a MongoDB instance. Either:
- **Local**: install MongoDB Community Server and leave `MONGO_URI` as
  `mongodb://127.0.0.1:27017/verandah_studio`, or
- **Atlas** (free tier, no local install): create a cluster at
  https://www.mongodb.com/cloud/atlas, then set
  `MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/verandah_studio`

Run it:

```bash
npm run dev     # nodemon, auto-restarts on file changes
npm start       # plain node
```

Server starts on `http://localhost:5000` by default.

## Why the DB connection is "stable"
`src/config/db.js` wraps `mongoose.connect` with:
- **Retry + exponential backoff** on the *initial* connect (up to 8 attempts,
  delay doubling and capped at 30s) — covers the common case of the DB
  container/Atlas cluster still spinning up when the API starts.
- **Connection event logging** (`error`, `disconnected`, `reconnected`) so
  drops are visible in the logs; the MongoDB driver itself auto-reconnects
  on transient network blips once the initial connection is established.
- **Graceful shutdown** on `SIGINT`/`SIGTERM` — closes the HTTP server, then
  the Mongoose connection, before exiting.

## API

### Health
`GET /api/health` → `{ status: "ok", uptime }`

### Gallery
| Method | Route              | Body                                             | Notes |
|--------|---------------------|---------------------------------------------------|-------|
| GET    | `/api/gallery`       | —                                                   | Query: `category`, `page`, `limit` |
| POST   | `/api/gallery`       | `multipart/form-data`, field `images` (up to 10)  | Optional fields: `title`, `alt`, `category` |
| DELETE | `/api/gallery/:id`   | —                                                   | Removes DB record + file on disk |

Uploaded images are served statically at `/uploads/gallery/<filename>`.

Allowed image types: JPEG, PNG, WEBP, GIF, AVIF. Max size: `MAX_FILE_SIZE_MB`
(default 5MB) per file, up to 10 files per request — both configurable in
`.env` / `src/middleware/upload.js`.

Example upload with curl:
```bash
curl -X POST http://localhost:5000/api/gallery \
  -F "images=@/path/to/photo1.jpg" \
  -F "images=@/path/to/photo2.jpg" \
  -F "category=Residential" \
  -F "alt=Living room with linen sofa"
```

### Contact
| Method | Route            | Body                                    |
|--------|-------------------|------------------------------------------|
| GET    | `/api/contact`     | —                                          |
| POST   | `/api/contact`     | `{ name, email, space, message }` (JSON)  |

## Connecting the frontend
The `interior-studio` React app already talks to this API:
- `src/lib/api.js` reads `VITE_API_URL` (defaults to `http://localhost:5000`)
- `Gallery.jsx` loads images from `GET /api/gallery` and falls back to sample
  placeholder images if the API isn't reachable, so the site still works
  standalone
- `Gallery.jsx` also includes an "Add photos to gallery" upload control
  wired to `POST /api/gallery`
- `Contact.jsx` posts the form to `POST /api/contact`

Set `interior-studio/.env` → `VITE_API_URL=http://localhost:5000` (see that
project's `.env.example`) and run both servers side by side in development.

## Folder structure
```
src/
  config/db.js              MongoDB connection (retry + events)
  middleware/upload.js      Multer disk storage + file validation
  middleware/errorHandler.js
  models/GalleryImage.js
  models/ContactMessage.js
  controllers/gallery.controller.js
  controllers/contact.controller.js
  routes/gallery.routes.js
  routes/contact.routes.js
  server.js                 App entry point
uploads/gallery/            Uploaded image files land here
```

## Notes / production hardening
- Swap disk storage for `multer-s3` (or similar) if you deploy somewhere
  without persistent local disk (e.g. most serverless platforms).
- Add auth middleware in front of `DELETE /api/gallery/:id` and
  `GET /api/contact` before exposing this publicly — they're open here for
  simplicity.
- Consider rate-limiting `/api/contact` to curb spam submissions.
