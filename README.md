# SAPP — Server

Express and WebSocket backend for a shared-room messaging application.

## Features

- User registration and JWT sign-in, bcrypt password hashing.
- REST endpoints for users and messages.
- WebSocket authentication, presence events and message broadcasts.
- PostgreSQL persistence via Sequelize.

## Local development

Create a local, untracked `.env` file:

```dotenv
PORT=3001
DB_USERNAME=your_user
DB_PASSWORD=your_password
DB_NAME=sapp
DB_HOST=localhost
DB_DIALECT=postgres
JWT_SECRET=your_new_random_secret
```

```sh
npm ci
npm start
```

## Security and status

Historical prototype, not production-ready. The portfolio update restricts user response fields, binds message authors to verified tokens, filters WebSocket broadcasts to authenticated clients and removes a hardcoded test token from the current test page. Earlier commits still contain the test token: rotate the signing secret before use. Further validation, authorization, connection management, request limiting, database migration and integration tests are needed. No live backend is deployed; these changes have not been integration-tested.

Original development history is preserved.
