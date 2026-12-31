# docapp

This is a Next.js app with shadcn/ui.

## Deployment environment

Set `BETTER_AUTH_DB_URI` as a server-side environment variable in the deployment runtime. Authentication initializes when a request needs it, so route collection during the build does not require the database URI; authentication requests still require a valid MongoDB connection string.

### Development and Vercel Preview demo sign-in

The sign-in page shows quick role buttons in local development or on Vercel Preview deployments when `DEMO_LOGIN_ENABLED=true`. Configure `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, `DEMO_DOCTOR_EMAIL`, `DEMO_DOCTOR_PASSWORD`, `DEMO_PATIENT_EMAIL`, and `DEMO_PATIENT_PASSWORD` as server-only variables. For Vercel, set them for the **Preview** environment only and enable Vercel Deployment Protection. Use a separate staging database with disposable demo accounts; never use real user credentials or production data. The demo endpoint checks the request origin and account role, and is disabled in Production.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button"
```
