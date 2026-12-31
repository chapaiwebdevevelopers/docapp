# docapp

This is a Next.js app with shadcn/ui.

## Deployment environment

Set `BETTER_AUTH_DB_URI` as a server-side environment variable in the deployment runtime. Authentication initializes when a request needs it, so route collection during the build does not require the database URI; authentication requests still require a valid MongoDB connection string.

### Demo sign-in

The sign-in page always shows quick role buttons. Configure `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, `DEMO_DOCTOR_EMAIL`, `DEMO_DOCTOR_PASSWORD`, `DEMO_PATIENT_EMAIL`, and `DEMO_PATIENT_PASSWORD` as server-only variables; no `DEMO_LOGIN_ENABLED` flag is required. On Vercel, configure these for the deployment environment where the demo will be used. Use dedicated demo accounts and an isolated backend with fake data; never point them at live patient records or reuse real user credentials. The demo endpoint checks the request origin and account role.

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
