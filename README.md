# Pageverse

An open-source digital reading platform for students, teachers, and administrators.

## Stack
- React + TypeScript
- Vite
- Vercel deployment

## Local development
```bash
npm install
npm run dev
```

## Copyright and content policy
Only publish books that are in the public domain, openly licensed, or uploaded with permission from the relevant rights holder. Bibliographic metadata may describe copyrighted books, but full text, scans, and cover artwork must not be distributed without appropriate rights.

## Project status
The repository currently contains the initial responsive frontend foundation and a sample catalogue of public-domain classics. Authentication, classroom management, persistent reading progress, and administrator publishing tools are planned for later phases.

## Self-hosted PDF library API (Nobara)

The PDF upload API stores files persistently on the Nobara host, not in browser memory. Run it with Node.js 20 or newer:

```bash
npm install
PAGEVERSE_ADMIN_TOKEN='replace-with-a-long-random-secret' PAGEVERSE_ORIGIN='https://pageverse.vercel.app' PAGEVERSE_DATA_DIR='/srv/pageverse/data' npm start
```

Keep `PAGEVERSE_ADMIN_TOKEN` private. The API listens on port 8787 by default; expose it through a trusted HTTPS reverse proxy before setting `VITE_PAGEVERSE_API_URL` for the frontend. The data directory contains `uploads/` and `books.json` and must be backed up. Uploads are limited to 50 MB. Do not expose port 8787 directly to the public internet without HTTPS and firewall/reverse-proxy configuration.
