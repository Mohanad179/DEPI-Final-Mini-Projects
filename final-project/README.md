# MediDash

MediDash is a React dashboard prototype for reviewing hospital operations, bed capacity, emergency cases, staff, and analytics. It uses external demo APIs and is not suitable for real clinical or personal data.

## Local development

```sh
npm install
npm run dev
```

## Production checks

```sh
npm run lint
npm run build
npm run preview
```

## Deploy to Vercel

Import the repository into Vercel and set the project root to `final-project`. Vercel detects Vite; use `npm run build` as the build command and `dist` as the output directory. The included rewrite sends direct visits to client-side routes back to the app entry point.

The app's authentication and data services are hosted separately, and the dashboard currently uses public mock-data APIs. Do not enter real patient information or treat the prototype as HIPAA-compliant or production-secure.
