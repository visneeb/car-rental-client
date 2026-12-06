# Car Rental: Web Client

The web front end of a car rental system, with a public site for customers and a back office for staff. It talks to a separate API server.

## Features

**Customers**

- Browse cars by country and city, and view car details and pricing
- Register, sign in and book a car with add-ons
- See prices with an estimate in another currency
- View and cancel bookings under **My bookings**
- Manage their profile and password

**Admins**

- Dashboard, bookings (including returns and late fees) and reports
- Cars, car models, per-currency prices, countries and branches
- Add-ons, and which of them each car offers
- Users, activity logs and role permissions

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript
- Tailwind CSS 4 and Radix UI
- Axios

## Getting started

### Requirements

- Node.js 20.9 or newer
- The car rental API server, running

### Setup

```bash
git clone https://github.com/visneeb/car-rental-client.git
cd car-rental-client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Configuration

| Variable              | Default                 | Description                          |
| --------------------- | ----------------------- | ------------------------------------ |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Base URL of the API, without `/api/v1` |

To change it, create a `.env` file:

```env
NEXT_PUBLIC_API_URL=https://api.example.com
```

The value is built into the app, so rebuild after changing it. The API must allow requests with credentials from the client's origin.

## Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Create a production build    |
| `npm start`     | Serve the production build   |
| `npm run lint`  | Run ESLint                   |

## Project structure

```
app/          Pages, grouped into (public), (auth) and (app)
components/   UI components, grouped by feature
config/       Routes, navigation and labels
hooks/        Shared React hooks
lib/          Utilities
lib/api/      API client and endpoint modules
providers/    React context providers
```

## Authentication

The access token is kept in memory only. An `httpOnly` refresh cookie set by the server restores the session after a reload.
