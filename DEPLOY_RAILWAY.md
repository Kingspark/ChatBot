# Deploy the backend to Railway

Replaces the Hostinger backend, which stopped serving because shared hosting
does not keep a long-running Node process alive. Railway runs Node natively and
provisions MySQL, so the app deploys unchanged.

## 1. Create the service

1. Railway → **New Project** → **Deploy from GitHub repo** → `Kingspark/ChatBot`.
2. Open the service → **Settings** → set **Root Directory** to `backend`.
   The repo is a monorepo; without this Railway builds the frontend instead.
3. **New** → **Database** → **Add MySQL** in the same project.

## 2. Set variables

On the backend service → **Variables**. The `${{MySQL.*}}` references pull from
the database service, so nothing is copy-pasted or hardcoded:

    NODE_ENV=production
    API_PREFIX=/api
    CORS_ORIGIN=https://chatbot.antenehalemayehu.com
    RUN_MIGRATIONS_ON_BOOT=true

    MYSQL_HOST=${{MySQL.MYSQLHOST}}
    MYSQL_PORT=${{MySQL.MYSQLPORT}}
    MYSQL_USER=${{MySQL.MYSQLUSER}}
    MYSQL_PASSWORD=${{MySQL.MYSQLPASSWORD}}
    MYSQL_DATABASE=${{MySQL.MYSQLDATABASE}}

    GEMINI_API_KEY=<your key from https://aistudio.google.com/apikey>
    GEMINI_MODEL=gemini-3.8-flash

Notes:

- Do **not** set `PORT`. Railway injects it and the app reads `process.env.PORT`.
- Railway's MySQL plugin exposes `MYSQLHOST` (no underscore); this app expects
  `MYSQL_HOST`. The references above do that mapping.
- `RUN_MIGRATIONS_ON_BOOT=true` creates the schema on first start, so there is
  no manual migration step. It is idempotent on restart.
- `GEMINI_MODEL` matters: the old `gemini-1.5-flash` was retired by Google in
  September 2025 and now fails every request.

## 3. Expose and verify

1. **Settings** → **Networking** → **Generate Domain**.
2. Check health:

       curl https://<your-app>.up.railway.app/health
       # {"success":true,"message":"Server is healthy"}

       curl https://<your-app>.up.railway.app/api/chat/conversations
       # {"success":true,"data":{"conversations":[]}}

## 4. Repoint the frontend

In `frontend/.env.production`:

    VITE_API_BASE_URL=https://<your-app>.up.railway.app/api

Then rebuild and redeploy the frontend to Hostinger:

    cd frontend && npm ci && npm run build   # upload dist/

If the chat domain ever changes, add it to `CORS_ORIGIN` (comma-separated).

## 5. Restore the portfolio link

The portfolio's AI ChatBot card currently points at this repo because the demo
was down. Once the above is verified, change `href` back to
`https://chatbot.antenehalemayehu.com/` and restore the `code` link in
`src/components/Work/Work.jsx` of `Kingspark/anteneh-portfolio`.
