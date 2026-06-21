import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { expo } from "@better-auth/expo";
import { toNodeHandler } from "better-auth/node";
import * as schema from "../db/schema/schema.js";

let authInstance: any = null;

export function getAuth(db: any) {
  if (!authInstance) {
    authInstance = betterAuth({
      database: drizzleAdapter(db, {
        provider: "pg",
        schema,
      }),
      emailAndPassword: {
        enabled: true,
      },
      plugins: [
        expo(),
      ],
      trustedOrigins: ["zoomadiagram://"],
    });
  }
  return authInstance;
}

export function register(app: any, fastify: any) {
  const auth = getAuth(app.db);

  fastify.all("/api/auth/*", async (request: any, reply: any) => {
    return toNodeHandler(auth)(request.raw, reply.raw);
  });
}
