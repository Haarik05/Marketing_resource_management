# Kibo RevOps MRM Application

A Next.js-based Marketing Resource Management system.

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Seed Data**:
    If `db.json` is missing, run:
    ```bash
    node scripts/ingest-json.js
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```

4.  **Open Application**:
    Visit [http://localhost:3000](http://localhost:3000)

## Architecture
- **Framework**: Next.js 14 (App Router)
- **Database**: JSON file-based system (`lib/db.ts`)
- **Styling**: Tailwind CSS + Shadcn UI
