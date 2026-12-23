import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db(process.env.MONGODB_DB_NAME || "shebacircle");

const baseURL =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  "http://localhost:3000";

const passwordPolicyHook = createAuthMiddleware(async (ctx) => {
  const passwordField =
    ctx.path === "/sign-up/email"
      ? "password"
      : ["/change-password", "/reset-password"].includes(ctx.path)
        ? "newPassword"
        : undefined;

  if (!passwordField || typeof ctx.body !== "object" || ctx.body === null) {
    return;
  }

  const password = (ctx.body as Record<string, unknown>)[passwordField];
  if (
    typeof password === "string" &&
    (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password))
  ) {
    throw new APIError("BAD_REQUEST", {
      message:
        "Password must be at least 6 characters and include an uppercase and a lowercase letter.",
    });
  }
});

export const auth = betterAuth({
  baseURL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  hooks: {
    before: passwordPolicyHook,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [jwt()],
  database: mongodbAdapter(db, {
    client,
  }),
});
