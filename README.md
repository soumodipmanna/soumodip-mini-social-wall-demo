# Mini Social Wall

A small full-stack project to evaluate frontend, backend, and database skills. Users can post updates with optional images, like posts, and add comments.

## Features
- Feed with username, text, image, likes, comments count, and timestamp
- Create post with image upload
- Post detail modal with comment list and add comment
- Like interactions
- Responsive, modern UI

## Project Structure
```
project-root/
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── styles/
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   └── index.js
├── db/
└── diagrams/
```

## Backend Setup
1) Create a PostgreSQL database:
```
createdb mini_social_wall
```

2) Import the schema:
```
psql -h 127.0.0.1 -p 5432 -U postgres -d mini_social_wall -f db/schema.sql
```

3) Configure environment variables:
```
cp backend/.env.example backend/.env
```

4) Install dependencies and start the API:
```
cd backend
npm install
npm run dev
```

API runs at `http://localhost:4000`.

Optional: run PostgreSQL in Docker:
```
docker compose up -d
```

## Frontend Setup
This frontend is now a Next.js app.

```
cd frontend
npm install
npm run dev
```

Then open `http://localhost:3000`.

Optional API base override:
```
NEXT_PUBLIC_API_BASE=http://localhost:4000
```

## Authentication
Mutating endpoints require Basic Auth. Configure these in `backend/.env`:
```
BASIC_USER=admin
BASIC_PASSWORD=admin
```
On page load, you'll see a login screen. Enter the same credentials to access the social wall.

## API Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /posts | Get all posts (supports `?q=search`) |
| POST | /posts | Create a post (multipart form with optional image, Basic Auth) |
| POST | /posts/:id/like | Like a post (Basic Auth) |
| POST | /posts/:id/comment | Add a comment (Basic Auth) |
| GET | /posts/:id/comments | Get comments for a post |
| PUT | /posts/:id | Edit a post text (Basic Auth) |
| DELETE | /posts/:id | Delete a post (Basic Auth) |
| GET | /auth/check | Validate Basic Auth credentials |

## Database Schema
- Posts: `id`, `username`, `text`, `image_url`, `likes`, `created_at`, `updated_at`
- Comments: `id`, `post_id`, `username`, `comment`, `created_at`

Schema file: `db/schema.sql`

### Updating an existing database
If you already created the database before adding `updated_at`, run:
```
ALTER TABLE posts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();
UPDATE posts SET updated_at = created_at WHERE updated_at IS NULL;
```
You can also run the migration file:
```
psql -h 127.0.0.1 -p 5432 -U postgres -d mini_social_wall -f db/migrations/001_add_updated_at.sql
```

## Flow Diagram
```mermaid
flowchart LR
  subgraph Frontend
    A[Feed Page]
    B[Create Post Form]
    C[Post Detail Modal]
  end

  subgraph API
    D[GET /posts]
    E[POST /posts]
    F[POST /posts/:id/like]
    G[POST /posts/:id/comment]
    H[GET /posts/:id/comments]
    K[PUT /posts/:id]
    L[DELETE /posts/:id]
  end

  subgraph Database
    I[(posts)]
    J[(comments)]
  end

  A --> D
  B --> E
  A --> F
  C --> G
  C --> H
  A --> K
  A --> L

  D --> I
  E --> I
  F --> I
  G --> J
  H --> J
  K --> I
  L --> I
  J --> I
```

## Notes
- Image uploads are stored in `backend/uploads` and served from `/uploads`.
- The UI includes a lightweight search filter across username and text.
