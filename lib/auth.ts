import "server-only"

import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const ALLOWED_SIGNUP_ROLES = new Set(["patient", "doctor"])

const createAuth = () => {
  const databaseUri = process.env.BETTER_AUTH_DB_URI
  if (!databaseUri) {
    throw new Error(
      "Missing required server environment variable: BETTER_AUTH_DB_URI"
    )
  }

  const client = new MongoClient(databaseUri)
  const db = client.db("docapps")

  return betterAuth({
    emailAndPassword: {
      enabled: true,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "patient",
          input: true,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const requestedRole =
              typeof user.role === "string" ? user.role : "patient"
            const role = ALLOWED_SIGNUP_ROLES.has(requestedRole)
              ? requestedRole
              : "patient"

            return {
              data: {
                ...user,
                role,
              },
            }
          },
        },
      },
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },

      // github: {
      //   clientId: process.env.GITHUB_CLIENT_ID as string,
      //   clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      // },
    },

    database: mongodbAdapter(db, {
      client,
    }),
  })
}

export type Auth = ReturnType<typeof createAuth>

let auth: Auth | undefined

export function getAuth() {
  if (!auth) auth = createAuth()
  return auth
}
