// app/account/page.tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { member, organization } from "@/lib/schema";

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const [company] = await db
    .select({ name: organization.name, role: member.role })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(
      and(
        eq(member.userId, session.user.id),
        eq(member.organizationId, session.session.activeOrganizationId ?? ""),
      ),
    );

  return (
    <main>
      <p>Name: {session.user.name}</p>
      <p>Company: {company?.name ?? "none"}</p>
      <p>Role: {company?.role ?? "none"}</p>
      <SignOutButton />
    </main>
  );
}