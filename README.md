# docapp

This is a Next.js app with shadcn/ui.

## Deployment environment

Set `BETTER_AUTH_DB_URI` as a server-side environment variable in the deployment runtime. Authentication initializes when a request needs it, so route collection during the build does not require the database URI; authentication requests still require a valid MongoDB connection string.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```