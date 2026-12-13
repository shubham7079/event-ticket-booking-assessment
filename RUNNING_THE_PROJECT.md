# Run the Event Booking Project (Windows)

Follow these steps in **Command Prompt (CMD)**. Do not paste these commands into SQL Shell unless a step says to use SQL Shell.

## 1. Install the tools

Install Node.js (with npm) and PostgreSQL on your computer. Keep the PostgreSQL password you chose during installation.

## 2. Download the project from GitHub

Replace the example address with your GitHub repository address:

```cmd
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd YOUR-REPOSITORY
```

If the project folder is already on your computer, open Command Prompt in that folder instead.

## 3. Install project packages

Run this from the project root (the folder containing the root `package.json`):

```cmd
npm install
```

## 4. Create your private settings files

Still in the project root, run:

```cmd
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

Open the backend settings:

```cmd
notepad backend\.env
```

Change the database URL so its password matches your PostgreSQL password. Keep the database name `event_booking`. Change `JWT_SECRET` to a long private value. Save and close Notepad.

The database URL has this shape:

```text
postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/event_booking?schema=public
```

Open the frontend settings and leave its API URL as shown:

```cmd
notepad frontend\.env
```

```text
VITE_API_URL=http://localhost:4000/api
```

Save and close Notepad.

## 5. Create the PostgreSQL database

Open **SQL Shell (psql)** from the Windows Start menu. At each prompt, press **Enter** to accept the default, except when it asks for your PostgreSQL password. When you see `postgres=#`, type:

```sql
CREATE DATABASE event_booking;
```

Then leave SQL Shell:

```sql
\q
```

If it says the database already exists, that is okay; continue to the next step.

## 6. Create tables and add sample data

Go back to Command Prompt, make sure you are in the project root, and run each command:

```cmd
npm --workspace backend exec -- prisma generate
npm --workspace backend exec -- prisma migrate deploy
npm --workspace backend run seed
```

The seed adds 50 event records and 50 movie records. Some are District listing examples; the rest are fictional demo records. This is local sample data, not a live District connection.

## 7. Start the app

From the project root, run:

```cmd
npm run dev
```

Keep this Command Prompt window open. Visit [http://localhost:5173](http://localhost:5173) in your browser. Register or log in to browse the events and movies. To stop the app, return to Command Prompt and press **Ctrl+C**.

## Optional commands

Run the tests:

```cmd
npm test
```

Build the frontend and backend:

```cmd
npm run build
```

## Keep secrets off GitHub

Never upload `backend/.env` or `frontend/.env`. Upload the `.env.example` templates instead. Each person who downloads the project must create their own `.env` files and use their own database password and JWT secret.
