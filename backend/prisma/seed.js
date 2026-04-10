const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ─── Users ──────────────────────────────────────────────
  const adminPassword = await bcrypt.hash("admin123!", 12);
  const userPassword = await bcrypt.hash("user1234!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@memoryos.io" },
    update: {},
    create: {
      email: "admin@memoryos.io",
      password: adminPassword,
      name: "Admin User",
      role: "ADMIN",
      onboardingCompleted: true,
      onboardingStep: 4,
    },
  });

  const user1 = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      password: userPassword,
      name: "Alice Chen",
      role: "USER",
      onboardingCompleted: true,
      onboardingStep: 4,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      email: "bob@example.com",
      password: userPassword,
      name: "Bob Williams",
      role: "USER",
      onboardingCompleted: false,
      onboardingStep: 1,
    },
  });

  console.log("  Users created");

  // ─── User Settings ────────────────────────────────────
  for (const u of [admin, user1, user2]) {
    await prisma.userSettings.upsert({
      where: { userId: u.id },
      update: {},
      create: {
        userId: u.id,
        theme: u.id === admin.id ? "dark" : "system",
        timezone: "America/New_York",
        language: "en",
        notifications: { email: true, push: true, weekly_digest: true },
      },
    });
  }
  console.log("  Settings created");

  // ─── Projects ─────────────────────────────────────────
  const project1 = await prisma.project.create({
    data: {
      name: "Customer Support Bot",
      description: "AI memory layer for our customer support chatbot. Stores conversation context and user preferences.",
      status: "ACTIVE",
      userId: user1.id,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: "Research Assistant",
      description: "Memory-augmented research tool that retains paper summaries and key findings.",
      status: "ACTIVE",
      userId: user1.id,
    },
  });

  const project3 = await prisma.project.create({
    data: {
      name: "Personal Knowledge Base",
      description: "Personal memory store for notes, bookmarks, and ideas with smart compression.",
      status: "PAUSED",
      userId: user2.id,
    },
  });

  console.log("  Projects created");

  // ─── Memories ─────────────────────────────────────────
  const memories = [
    { content: "User prefers email responses over chat for complex issues", type: "TEXT", tags: ["preference", "support"], projectId: project1.id },
    { content: "Previous conversation: user asked about billing, resolved by applying 20% discount", type: "CONVERSATION", tags: ["billing", "resolved"], projectId: project1.id },
    { content: "Company policy: refunds must be processed within 30 days of purchase", type: "DOCUMENT", tags: ["policy", "refund"], projectId: project1.id },
    { content: "function processRefund(orderId) { ... }", type: "CODE", tags: ["refund", "api"], projectId: project1.id },
    { content: "Key finding: Transformer models show 15% improvement in memory retrieval when using hierarchical compression", type: "TEXT", tags: ["research", "transformers"], projectId: project2.id },
    { content: "Paper summary: 'Attention Is All You Need' - introduces the Transformer architecture, self-attention mechanism replaces recurrence", type: "DOCUMENT", tags: ["paper", "transformers", "attention"], projectId: project2.id },
    { content: "Idea: Build a browser extension that captures highlighted text and stores it with context", type: "TEXT", tags: ["idea", "extension"], projectId: project3.id, compressed: true, compressedContent: "Browser ext: capture highlights + context" },
  ];

  for (const m of memories) {
    await prisma.memory.create({ data: m });
  }
  console.log("  Memories created");

  // ─── API Keys ─────────────────────────────────────────
  const key1 = `mos_${crypto.randomBytes(32).toString("hex")}`;
  const key2 = `mos_${crypto.randomBytes(32).toString("hex")}`;

  await prisma.apiKey.createMany({
    data: [
      { name: "Production Key", key: key1, prefix: key1.slice(0, 12), userId: user1.id },
      { name: "Development Key", key: key2, prefix: key2.slice(0, 12), userId: user1.id },
    ],
  });
  console.log("  API keys created");

  // ─── Usage Records ────────────────────────────────────
  const usageTypes = ["API_CALL", "MEMORY_STORED", "MEMORY_RETRIEVED", "MEMORY_COMPRESSED"];
  const now = new Date();
  const usageRecords = [];

  for (let i = 0; i < 50; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    usageRecords.push({
      type: usageTypes[Math.floor(Math.random() * usageTypes.length)],
      count: Math.floor(Math.random() * 10) + 1,
      userId: user1.id,
      projectId: Math.random() > 0.5 ? project1.id : project2.id,
      createdAt: new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000),
    });
  }

  await prisma.usageRecord.createMany({ data: usageRecords });
  console.log("  Usage records created");

  // ─── Plans ────────────────────────────────────────────
  await prisma.plan.createMany({
    skipDuplicates: true,
    data: [
      {
        name: "Free",
        slug: "free",
        description: "Get started with basic memory storage",
        price: 0,
        interval: "MONTHLY",
        features: { memories: true, projects: true, api_access: false, compression: false, priority_support: false },
        limits: { max_memories: 100, max_projects: 2, max_api_keys: 1, storage_mb: 50 },
        sortOrder: 0,
      },
      {
        name: "Pro",
        slug: "pro",
        description: "For professionals who need more power",
        price: 29,
        interval: "MONTHLY",
        features: { memories: true, projects: true, api_access: true, compression: true, priority_support: false },
        limits: { max_memories: 10000, max_projects: 20, max_api_keys: 10, storage_mb: 5000 },
        sortOrder: 1,
      },
      {
        name: "Enterprise",
        slug: "enterprise",
        description: "Unlimited access for teams and organizations",
        price: 99,
        interval: "MONTHLY",
        features: { memories: true, projects: true, api_access: true, compression: true, priority_support: true },
        limits: { max_memories: -1, max_projects: -1, max_api_keys: -1, storage_mb: -1 },
        sortOrder: 2,
      },
    ],
  });
  console.log("  Plans created");

  // ─── Content Blocks (Landing Page, etc.) ──────────────
  await prisma.contentBlock.createMany({
    skipDuplicates: true,
    data: [
      { page: "landing", section: "hero", title: "AI Memory That Never Forgets", body: "Give your AI applications persistent, intelligent memory with smart compression. Store, retrieve, and compress context at scale.", sortOrder: 0 },
      { page: "landing", section: "features", title: "Smart Compression", body: "Automatically compress memories while retaining key information. Reduce storage by up to 90% without losing context.", metadata: { icon: "compress" }, sortOrder: 1 },
      { page: "landing", section: "features", title: "Instant Retrieval", body: "Sub-millisecond memory retrieval with semantic search. Find the exact context your AI needs, when it needs it.", metadata: { icon: "search" }, sortOrder: 2 },
      { page: "landing", section: "features", title: "Project Isolation", body: "Organize memories by project with complete data isolation. Each project gets its own memory space.", metadata: { icon: "folder" }, sortOrder: 3 },
      { page: "landing", section: "cta", title: "Start Building with MemoryOS", body: "Free tier available. No credit card required.", sortOrder: 4 },
      { page: "login", section: "info", title: "Welcome Back", body: "Sign in to access your memory dashboard.", sortOrder: 0 },
      { page: "register", section: "info", title: "Create Your Account", body: "Start building AI applications with persistent memory.", sortOrder: 0 },
    ],
  });
  console.log("  Content blocks created");

  // ─── Doc Articles ─────────────────────────────────────
  await prisma.docArticle.createMany({
    skipDuplicates: true,
    data: [
      {
        title: "Getting Started",
        slug: "getting-started",
        content: "# Getting Started with MemoryOS\n\nMemoryOS provides a simple REST API to store, retrieve, and compress memories for your AI applications.\n\n## Quick Start\n\n1. Create an account and generate an API key\n2. Create a project\n3. Start storing memories\n\n```bash\ncurl -X POST https://api.memoryos.io/v1/memories \\\n  -H \"Authorization: Bearer YOUR_API_KEY\" \\\n  -d '{\"projectId\": \"...\", \"content\": \"User prefers dark mode\"}'\n```",
        category: "guides",
        tags: ["quickstart", "beginner"],
        sortOrder: 0,
      },
      {
        title: "Authentication",
        slug: "authentication",
        content: "# Authentication\n\nMemoryOS uses JWT-based authentication for the dashboard and API keys for programmatic access.\n\n## Dashboard Auth\nUse email/password to get a JWT token pair (access + refresh).\n\n## API Key Auth\nGenerate API keys from the dashboard. Include them in the `Authorization` header:\n```\nAuthorization: Bearer mos_xxxxxxxxxxxx\n```",
        category: "guides",
        tags: ["auth", "api-keys", "jwt"],
        sortOrder: 1,
      },
      {
        title: "Memory Types",
        slug: "memory-types",
        content: "# Memory Types\n\nMemoryOS supports several memory types:\n\n- **TEXT** — Plain text memories\n- **CONVERSATION** — Chat/dialogue context\n- **DOCUMENT** — Long-form documents\n- **CODE** — Code snippets and functions\n- **IMAGE** — Image references and descriptions\n- **EMBEDDING** — Vector embeddings",
        category: "reference",
        tags: ["memories", "types"],
        sortOrder: 2,
      },
      {
        title: "Smart Compression",
        slug: "smart-compression",
        content: "# Smart Compression\n\nMemoryOS can compress memories to reduce storage while preserving key information.\n\n## How It Works\n1. Original memory is analyzed for key concepts\n2. A compressed version is generated\n3. Both versions are stored for flexible retrieval\n\n## API\n```bash\nPUT /api/memories/:id\n{ \"compressed\": true, \"compressedContent\": \"...\" }\n```",
        category: "reference",
        tags: ["compression", "storage"],
        sortOrder: 3,
      },
      {
        title: "REST API Reference",
        slug: "api-reference",
        content: "# REST API Reference\n\n## Base URL\n`https://api.memoryos.io/v1`\n\n## Endpoints\n\n### Memories\n- `GET /memories` — List memories\n- `POST /memories` — Create a memory\n- `GET /memories/:id` — Get a memory\n- `PUT /memories/:id` — Update a memory\n- `DELETE /memories/:id` — Delete a memory\n\n### Projects\n- `GET /projects` — List projects\n- `POST /projects` — Create a project\n- `GET /projects/:id` — Get project details\n- `PUT /projects/:id` — Update a project\n- `DELETE /projects/:id` — Delete a project",
        category: "reference",
        tags: ["api", "rest", "endpoints"],
        sortOrder: 4,
      },
    ],
  });
  console.log("  Doc articles created");

  console.log("\nSeed complete!");
  console.log("  Admin: admin@memoryos.io / admin123!");
  console.log("  User:  alice@example.com / user1234!");
  console.log("  User:  bob@example.com   / user1234!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
