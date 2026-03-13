/**
 * DEV-ONLY SEED SCRIPT
 * ─────────────────────────────────────────────────────────────────────────
 * Creates sample admin and client users for local development.
 * DO NOT run in production. DO NOT commit real credentials.
 *
 * Usage: pnpm --filter @workspace/scripts run seed-dev
 */

import { db } from "@workspace/db";
import { usersTable, profilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const BCRYPT_ROUNDS = 12;

interface SeedUser {
  email: string;
  password: string;
  role: "SUPER_ADMIN" | "ADMIN" | "ADVISER" | "CLIENT" | "READ_ONLY";
  firstName: string;
  lastName: string;
}

const DEV_USERS: SeedUser[] = [
  {
    email: "admin@gen2.dev",
    password: "Admin1234Dev!",
    role: "ADMIN",
    firstName: "Platform",
    lastName: "Admin",
  },
  {
    email: "client@gen2.dev",
    password: "Client1234Dev!",
    role: "CLIENT",
    firstName: "Test",
    lastName: "Client",
  },
];

async function seedUser(user: SeedUser): Promise<void> {
  const existing = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, user.email))
    .limit(1);

  if (existing.length > 0) {
    console.log(`  ⚠  Skipping ${user.email} — already exists.`);
    return;
  }

  const passwordHash = await bcrypt.hash(user.password, BCRYPT_ROUNDS);

  const inserted = await db
    .insert(usersTable)
    .values({
      email: user.email,
      passwordHash,
      role: user.role,
      isActive: true,
    })
    .returning({ id: usersTable.id });

  const userId = inserted[0]?.id;
  if (!userId) throw new Error(`Failed to insert user ${user.email}`);

  await db.insert(profilesTable).values({
    userId,
    firstName: user.firstName,
    lastName: user.lastName,
  });

  console.log(`  ✓  Created ${user.role}: ${user.email}`);
}

async function main() {
  console.log("\n[seed-dev] Running development seed...\n");
  console.log("⚠  DEV ONLY — Do not run in production.\n");

  for (const user of DEV_USERS) {
    await seedUser(user);
  }

  console.log("\n[seed-dev] Done.\n");
  console.log("Dev credentials:");
  for (const u of DEV_USERS) {
    console.log(`  ${u.role.padEnd(12)} ${u.email} / ${u.password}`);
  }
  console.log();
  process.exit(0);
}

main().catch((err) => {
  console.error("[seed-dev] Error:", err);
  process.exit(1);
});
