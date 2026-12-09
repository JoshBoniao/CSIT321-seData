# SeData frontend

Run npm ci and npm run dev from this folder. Start the Spring backend separately.
Vite forwards /api to http://localhost:8081 by default. To use another port,
copy .env.example to .env.local and set VITE_BACKEND_URL. The same proxy is used
with npm run preview for checking a local production build.

For production, run npm run build and serve the dist directory. On the same HTTPS
origin, forward /api requests to Spring and serve index.html for application routes.
Set SEDATA_SECURE_COOKIE=true on the deployed backend so its session cookie is
HTTPS-only. The Vite proxy is for local development and preview.

Public registration creates student accounts. A trusted database administrator can
promote an approved, verified account to the teacher role in tbluser. Existing
teacher accounts should be reviewed if public teacher signup was previously enabled.
Review affected accounts for password resets if an earlier version was exposed.
Legacy rubrics attached to assignments are scoped to the assignment owner.
To restore access to a legacy unattached rubric, assign its owner_id to the verified
teacher after Hibernate adds the column.
