# docapp

This is a Next.js app with shadcn/ui.

## Deployment environment

Set `BETTER_AUTH_DB_URI` as a server-side environment variable in the deployment runtime. Authentication initializes when a request needs it, so route collection during the build does not require the database URI; authentication requests still require a valid MongoDB connection string.

### Development-only demo sign-in

The sign-in page shows quick role buttons only while running `next dev`. To enable them, set `DEMO_LOGIN_ENABLED=true` and configure `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, `DEMO_DOCTOR_EMAIL`, `DEMO_DOCTOR_PASSWORD`, `DEMO_PATIENT_EMAIL`, and `DEMO_PATIENT_PASSWORD` as server-only variables in `.env.local`. These variables must match existing Better Auth accounts with the corresponding roles. The demo endpoint is disabled outside development, checks the request origin, and verifies the account role before returning a session. Never use real user credentials for demo accounts.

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
