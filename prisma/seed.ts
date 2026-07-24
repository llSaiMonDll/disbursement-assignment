import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("password123", 10);

  const dave = await prisma.user.upsert({
    where: { username: "dave" },
    update: {},
    create: { username: "dave", passwordHash: hash, displayName: "Dave Admin", role: "ADMIN" },
  });

  const bob = await prisma.user.upsert({
    where: { username: "bob" },
    update: {},
    create: { username: "bob", passwordHash: hash, displayName: "Bob Manager", role: "MANAGER" },
  });

  await prisma.user.upsert({
    where: { username: "carol" },
    update: {},
    create: { username: "carol", passwordHash: hash, displayName: "Carol Finance", role: "FINANCE" },
  });

  await prisma.user.upsert({
    where: { username: "alice" },
    update: {},
    create: { username: "alice", passwordHash: hash, displayName: "Alice Requester", role: "REQUESTER", managerId: bob.id },
  });

  await prisma.setting.upsert({
    where: { key: "APPROVAL_THRESHOLD" },
    update: {},
    create: { key: "APPROVAL_THRESHOLD", value: "10000", description: "Amount (THB) above which Finance approval is required", updatedBy: dave.id },
  });

  console.log("Seeded: alice, bob, carol, dave (password: password123)");
  console.log("Seeded: APPROVAL_THRESHOLD = 10000");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
