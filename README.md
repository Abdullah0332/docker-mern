# docker-mern

A small posts app built with MongoDB, Express, React and Node.js, packaged as three Docker containers. A page shows a list of text posts and a form to add a new one. Posts are stored in MongoDB.

## How it works

`docker-compose.yml` defines three services:

| Service  | Image                      | Role                                                                 | Host port |
| -------- | -------------------------- | -------------------------------------------------------------------- | --------- |
| `mongo`  | `mongo:8.3`                | Database. Data is kept in the named volume `mongo-data`.             | none      |
| `server` | built from `server/`       | Express API on port 5001, connects to `mongo` through Mongoose.      | 5001      |
| `client` | built from `client/`       | nginx serving the built React app and proxying `/api/` to `server`.  | 3000      |

The client image is a multi-stage build: a Node stage runs `vite build`, and the result is copied into an nginx image. The browser only talks to nginx, so the React code calls the relative path `/api/posts`.

Each service has a healthcheck. `server` starts after `mongo` is healthy, and `client` starts after `server` is healthy.

### API

| Method | Path         | Description                                                                  |
| ------ | ------------ | ---------------------------------------------------------------------------- |
| GET    | `/api/posts` | Returns all posts, oldest first.                                             |
| POST   | `/api/posts` | Body `{ "content": "text" }`. Returns 201 with the post, or 400 if `content` is missing, blank or longer than 2000 characters. |
| GET    | `/health`    | Returns 200 when the database connection is open, otherwise 503.             |

### Stack

- Client: React 19, Vite 8, MUI 9, tested with Vitest and Testing Library
- Server: Express 5, Mongoose 9, tested with the Node.js test runner, supertest and mongodb-memory-server
- Node.js 22 or newer

## Run with Docker

```sh
docker compose up --build
```

Open http://localhost:3000. The API is also reachable directly at http://localhost:5001.

To stop the containers, run `docker compose down`. Add `-v` to also delete the stored posts.

## Run without Docker

A MongoDB instance is required. By default the server connects to `mongodb://127.0.0.1:27017/docker-test`.

Server:

```sh
cd server
npm install
npm run dev
```

Client, in a second terminal:

```sh
cd client
npm install
npm run dev
```

Open http://localhost:3000. The Vite dev server proxies `/api` to `http://localhost:5001`.

### Configuration

The server reads these environment variables. They can be set in the shell or in `server/.env` (see `server/.env.example`).

| Variable    | Default                                   | Description            |
| ----------- | ----------------------------------------- | ---------------------- |
| `PORT`      | `5001`                                    | Port the API listens on |
| `MONGO_URL` | `mongodb://127.0.0.1:27017/docker-test`   | MongoDB connection string |

The client dev server reads `API_PROXY_TARGET` (default `http://localhost:5001`) to decide where `/api` requests are forwarded.

## Tests

```sh
cd server && npm test
cd client && npm test
cd client && npm run build
```

The server tests start an in-memory MongoDB through `mongodb-memory-server`, so no database has to be installed. The first run downloads a MongoDB binary (about 85 MB). The client tests replace `fetch` with a stub and do not need the server.

`.github/workflows/ci.yml` runs the tests and the client build on Node.js 22 and 26, and runs `docker compose build` in a separate job.

## What was not run

The Dockerfiles, `client/nginx.conf` and `docker-compose.yml` were written without being built or started, because Docker was not available on the machine used for the update. This covers the image builds, the healthchecks and the nginx proxy to the server. The CI workflow has not been executed either. The server tests, the client tests and the client build were run locally on Node.js 24.

## Limitations

- No authentication. Anyone who can reach the app can read and add posts.
- Posts cannot be edited or deleted.
- The list has no pagination.
- CORS is open to all origins on the API.
- MongoDB runs without access control and is only reachable from inside the Compose network.
- The Compose setup is meant for local use. It has no TLS and no backup of the data volume.
