# Script Translator Frontend

This is a Next.js web application for translating code scripts (SQL, PySpark, etc) using AI models (Gemini Flash 2.5, Ollama, etc). It was built using as a way to test performance of different AI models and resources. Started out with Gemini CLI and then moved to Cursor (with auto assignment of model).

## Features

- **User Authentication:** Secure user registration and login using email and password via NextAuth.js.
  - Registration restricted to a configurable domain (e.g., `gmail.com`).
- **Script Translation (Drops):**
  - Drag-and-drop interface for uploading multiple script files.
  - Select/deselect files before submission.
  - Choose source and target languages (SQL, PySpark).
  - Select AI translation engine (Gemini Flash 2.5, Ollama).
  - View translation results: summary of successful/failed translations.
  - Download individual translated files or all successful translations as a ZIP archive.
  - Reset functionality to clear all inputs and results.
- **Script Translation (Input):**
  - Textarea for direct input of scripts or queries.
  - Choose source and target languages (SQL, PySpark).
  - Select AI translation engine (Gemini Flash 2.5, Ollama).
  - View translated output in a separate textarea.
  - Copy translated output to clipboard.
  - Reset functionality to clear inputs and results.
- **Notifications:** Toast messages for success, error, and information.

## Technologies Used

- **Framework:** Next.js 14 (App Router) with TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL (via Vercel Postgres)
- **ORM:** Prisma
- **Authentication:** NextAuth.js (v5 beta) with Credentials Provider and Prisma Adapter
- **File Upload:** `react-dropzone`
- **File Archiving:** `jszip`
- **Notifications:** `react-hot-toast`
- **Testing:** Jest, React Testing Library

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

- Node.js (v18.x or later)
- npm (v9.x or later)
- PostgreSQL database

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd script-translator-frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root of the project based on `.env.example`:

```
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"
AUTH_SECRET="YOUR_AUTH_SECRET_HERE" # Generate a strong secret, e.g., using `openssl rand -base64 32`
AUTH_REGISTRATION_DOMAIN="globaltask.net" # Restrict registration to this email domain
BASE_URL="http://localhost:3000"
```

**Important:**

- Replace `DATABASE_URL` with your actual PostgreSQL connection string.
- Replace `AUTH_SECRET` with a strong, randomly generated secret.
- Adjust `AUTH_REGISTRATION_DOMAIN` to your desired domain for user registration.

### 4. Setup Prisma Database

Apply the database migrations. This will create the necessary tables in your PostgreSQL database.

```bash
npm run prisma:migrate-dev
```

If you encounter issues with environment variables not being loaded, ensure your `.env` file is correctly configured and try running:

```bash
npx dotenv -e .env -- npx prisma migrate dev --name init
```

If you need to reset your database (e.g., during development or after schema changes):

```bash
npx dotenv -e .env -- npx prisma migrate reset
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### 6. Running Tests

```bash
npm test
```

## Project Structure

```
/
├── app/
│   ├── api/                     # API Routes (Auth, Register, Translation Endpoints)
│   │   ├── auth/[...nextauth]/  # NextAuth.js API route
│   │   ├── drop-files/          # API for file translation
│   │   ├── input-query/         # API for text input translation
│   │   └── register/            # API for user registration
│   ├── components/              # Reusable UI components (e.g., Header)
│   ├── drops/page.tsx           # Frontend for file translation
│   ├── input/page.tsx           # Frontend for text input translation
│   ├── layout.tsx               # Root layout with SessionProvider and Toaster
│   └── page.tsx                 # Login/Registration page
├── lib/                         # Shared utility files (e.g., Auth.js configuration)
│   └── auth.ts
├── prisma/                      # Prisma schema and migrations
│   ├── migrations/
│   └── schema.prisma
├── __tests__/                   # Unit and integration tests
│   ├── api/
│   │   └── register.test.ts
│   └── Header.test.tsx
├── .env.example                 # Example environment variables
├── .gitignore
├── jest.config.js
├── jest.setup.js
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```
