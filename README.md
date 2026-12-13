# Afterglow — Event Ticket Booking

A full stack event discovery and ticket booking application built with React, TypeScript, Express, Prisma, and PostgreSQL. It includes JWT authentication, event search, seat-safe bookings, booking history, and cancellation.

## Features

- Register and log in with hashed passwords and 12-hour JWTs.
- Browse and filter upcoming events by name, venue, category, date, and ticket price.
- Save favorite events, browse venues, and scan an event overview calendar.
- Choose available seats from an interactive seat map before checkout.
- Book one or more tickets with an atomic inventory decrement and a price snapshot.
- View personal bookings and cancel before an event begins; cancellation restores seats.
- Admin-only event creation, editing, deletion, and seat replenishment endpoints.
- Responsive SPA with login/register, discovery, and booking views.

## Stack

- API: Node.js, TypeScript, Express, Zod, Prisma
- Database: PostgreSQL
- Web: React, TypeScript, Vite, Tailwind CSS
- Tests: Vitest

## Code organization

- `backend/src/routes/` defines the HTTP endpoints, request validation, and access rules.
- `backend/src/services/` owns booking decisions and the database transactions that keep ticket inventory consistent.
- `backend/src/middleware/` contains reusable authentication, async error forwarding, and role checks.
- `backend/src/utils/httpError.ts` carries expected API errors to one shared response handler in `app.ts`.
- `frontend/src/App.tsx` composes the discovery, event detail, saved events, venue, calendar, and ticket views; `styles.css` holds the custom Material You color and type tokens.

## Run locally

Requirements: Node.js 20+, npm, and PostgreSQL 14+.

See [RUNNING_THE_PROJECT.md](RUNNING_THE_PROJECT.md) for the Windows Command Prompt setup, PostgreSQL database creation, migration, sample seeding, and start commands. The seed creates 50 events and 50 movies; some are dated District listing examples and the rest are fictional demo records. Prices and seats are test inventory, not live availability.

After registering an account, an administrator can promote it with:

   ```sql
   UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
   ```

## API

All routes are prefixed with `/api`.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create account |
| POST | `/auth/login` | Public | Get JWT |
| GET | `/events` | Public | Upcoming event list |
| GET | `/events/search` | Public | Filter with `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| GET | `/movies` | Signed in | List sample movies; optional `city`, `status`, and `q` filters |
| POST | `/events` | Admin | Create event |
| PUT / DELETE | `/events/:id` | Admin | Update / delete event |
| POST | `/events/:id/book` | Signed in | Book `{ "tickets": 2 }` |
| POST | `/events/:id/add-seats` | Admin | Add `{ "seats": 50 }` |
| GET | `/bookings/me` | Signed in | List own bookings |
| POST | `/bookings/:id/cancel` | Booking owner | Cancel before start |

Send `Authorization: Bearer <token>` to protected routes. Event create/update bodies use `code`, `name`, `venue`, `category`, `startsAt` (ISO 8601), `price`, and `seatsAvailable`. Registration creates a regular account; promote a trusted admin through the database as shown above. The event code and user email are unique.

## Business rule handling

- Event codes are trimmed and uppercased before insert/update, then enforced by PostgreSQL's unique constraint. Duplicate codes return HTTP 409 with a clear message.
- Ticket counts must be integer JSON numbers of at least 1. Insufficient inventory returns HTTP 409; validation fails before inventory changes.
- Past events are rejected before booking, and the seat decrement also checks that the event is still in the future.
- Booking rows snapshot the ticket price total, user, event, ticket count, selected seat labels, timestamp, and confirmed/cancelled status.
- Cancellation checks ownership, confirmed status, and event start time within a transaction. The status update and seat restoration commit together, preventing double cancellation from returning seats twice.

## Tests

Run backend business-rule tests with `npm test`. The suite covers valid price snapshots, ticket count validation, insufficient inventory, past events, and cancellation timing. HTTP/database integration tests require a configured PostgreSQL test database and are a useful next extension.

### Test report (2026-12-13)

| Check | Result |
| --- | --- |
| `npm test` | Passed: 6 booking-rule unit tests. |
| `npm run build` | Passed: backend TypeScript build and frontend Vite production build. |

Database-backed integration tests have not been run. The sample seed still needs to be applied to the local PostgreSQL database before capturing final application screenshots.

## Screenshots

### Event discovery

![Event discovery page with sample events](screenshots/events.png)

### Movies

![Delhi NCR movie sample list](screenshots/movies.png)

### Event details and seat selection

![Event details and seat selection](screenshots/event-detail.png)

## My AI Usage

I used **OpenAI Codex (GPT-6) in the Codex desktop app** for assistance with parts of the backend API and database schema, booking-rule tests, sample-data seeding, frontend UI, and project documentation. I supplied the requirements, made the project decisions, ran the local setup steps, and reviewed the changes. The project was not developed entirely by AI.

AI assistance helped me move through the full-stack work and troubleshoot setup issues. I learned that generated code still needs review: the current backend build reports TypeScript errors, and the test suite does not yet cover database-backed booking flows. I plan to address those before submission.

## AI conversation record

The Codex assessment conversation and its recorded tool activity are included in [`prompts/codex-session.jsonl`](prompts/codex-session.jsonl). Local file paths, database connection strings, and email addresses are redacted. Refresh this export after the final project changes and before creating the submission bundle so it includes the complete assessment conversation.

