// lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { admin, organization } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { db } from "./db";
import * as authSchema from "./auth-schema";

async function getOrCreateOrganizationId(userId: string): Promise<string> {
  const [membership] = await db
    .select({ organizationId: authSchema.member.organizationId })
    .from(authSchema.member)
    .where(eq(authSchema.member.userId, userId))
    .limit(1);

  if (membership) return membership.organizationId;

  const org = await auth.api.createOrganization({
    body: {
      name: "My company",
      slug: `org-${userId.toLowerCase()}`,
      userId, // this user becomes owner
    },
  });
  return org!.id;
}

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema: authSchema }),
  emailAndPassword: { enabled: true },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => ({
          data: {
            ...session,
            activeOrganizationId: await getOrCreateOrganizationId(session.userId),
          },
        }),
      },
    },
  },
  plugins: [organization(), admin(), nextCookies()], // nextCookies goes last
});