# tRPC Tutorial

A comprehensive example project demonstrating how to build a type-safe API using [tRPC](https://trpc.io/) with Bun runtime, featuring a complete CRUD application with SQLite database integration.

## Overview

This project showcases:

- **tRPC Server** with Bun's native HTTP server
- **Type-safe API** endpoints with full TypeScript support
- **CRUD Operations** for user management
- **Zod Schema Validation** for input validation
- **SQLite Database** using Bun's built-in SQLite driver
- **Comprehensive Testing** with unit and HTTP integration tests
- **HTTP Client Examples** for testing endpoints

## Tech Stack

- **Runtime**: [Bun](https://bun.sh) - Fast all-in-one JavaScript runtime
- **Framework**: [tRPC](https://trpc.io/) v11.8.1 - End-to-end type-safe APIs
- **Database**: SQLite (in-memory) via Bun's native driver
- **Validation**: [Zod](https://zod.dev/) v4.3.5 - TypeScript-first schema validation
- **Testing**: Bun's built-in test runner
- **TypeScript**: v5+ with strict mode enabled

## Project Structure

```
tRPC-tutorial/
├── src/
│   ├── server.ts       # Bun HTTP server with tRPC integration
│   ├── router.ts       # tRPC router with all API endpoints
│   └── trpc.ts         # tRPC initialization and configuration
├── db/
│   └── db.ts           # SQLite database setup and initialization
├── schemas/
│   └── user.ts         # Zod validation schemas for user operations
├── tests/
│   ├── router.test.ts  # Unit tests for tRPC procedures
│   └── api.http.test.ts # HTTP integration tests with tRPC client
├── http/
│   └── index.http      # REST Client/HTTP file for manual testing
└── ecosystem.config.cjs # PM2 configuration for production deployment
```

## Installation

Install dependencies using Bun:

```bash
bun install
```

## Running the Application

### Development Mode (with auto-reload)

```bash
bun start
```

The server will start at `http://localhost:3000` with hot-reload enabled.

### Manual Start

```bash
bun run src/server.ts
```

## API Endpoints

### Test Endpoints

- **GET** `/trpc/greetings` - Returns a simple greeting message
- **POST** `/trpc/hello` - Returns personalized greeting based on input name

### User CRUD Endpoints

- **POST** `/trpc/createUser` - Create a new user
  - Input: `{ name: string, email: string }`
- **GET** `/trpc/getUsers` - Get all users

- **GET** `/trpc/getUserById` - Get user by ID
  - Input: `{ id: number }`

- **POST** `/trpc/updateUser` - Update user information
  - Input: `{ id: number, name?: string, email?: string }`

- **POST** `/trpc/deleteUser` - Delete a user
  - Input: `{ id: number }`

## Testing

Run all tests:

```bash
bun test
```

The project includes:

- **Unit Tests** ([router.test.ts](tests/router.test.ts)) - Direct testing of tRPC procedures
- **HTTP Integration Tests** ([api.http.test.ts](tests/api.http.test.ts)) - End-to-end HTTP testing with tRPC client

## Using the HTTP Client

The project includes an [index.http](http/index.http) file for testing endpoints using REST Client extensions (VS Code's REST Client, IntelliJ HTTP Client, etc.):

1. Install a REST Client extension in your editor
2. Open [http/index.http](http/index.http)
3. Click on "Send Request" above any endpoint to test it

## Code Formatting

Format code using Prettier:

```bash
bun run format
```

## Features Demonstrated

### Type Safety

- Full end-to-end type inference from server to client
- TypeScript strict mode enabled
- Zod schemas for runtime validation

### Database

- In-memory SQLite database for development
- Prepared statements for SQL injection protection
- Auto-incrementing user IDs
- Unique email constraint

### Validation

- Input validation using Zod schemas
- Email format validation
- Minimum length validation for names
- Optional fields in update operations

### Error Handling

- Proper error responses for invalid inputs
- Validation errors with detailed messages
- "Nothing to update" error when no fields provided

## Production Deployment

The project includes [ecosystem.config.cjs](ecosystem.config.cjs) for PM2 process management:

```bash
pm2 start ecosystem.config.cjs
```

Note: Update the Bun interpreter path in [ecosystem.config.cjs](ecosystem.config.cjs) to match your system.

## Development Notes

- The database is currently configured as in-memory (`:memory:`), so data is lost on restart
- For persistence, change the database path in [db/db.ts](db/db.ts)
- The server uses Bun's native `fetch` adapter for tRPC
- Watch mode is enabled by default in development
