# Mini Issue Board — Data Model

## Entities

| ID | Entity | Key Fields | Notes |
|----|--------|-----------|-------|
| ENT-001 | `Feedback` | `id` (UUID, PK), `nickname` (optional), `title`, `content`, `status` (enum), `createdAt` | Core entity for all scenarios |

## Entity Detail: Feedback

```
Feedback
├── id:          String (UUID)      @id @default(uuid())
├── nickname:    String?             @nullable
├── title:       String              @db.VarChar(200)
├── content:     String              @db.VarChar(5000)
├── status:      Status              @default(open)
└── createdAt:   DateTime            @default(now())
```

### Prisma Schema

```prisma
enum Status {
  open
  resolved
}

model Feedback {
  id        String   @id @default(uuid()) @db.Uuid
  nickname  String?  @db.VarChar(50)
  title     String   @db.VarChar(200)
  content   String   @db.VarChar(5000)
  status    Status   @default(open)
  createdAt DateTime @default(now())
}
```

### Field Constraints

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | UUID | Auto-generated | Prisma `@default(uuid())` |
| `nickname` | String? (nullable) | Max 50 chars; `null` when empty | Frontend displays "匿名" when `null` |
| `title` | String | 1–200 chars, required | Validated at both frontend and backend |
| `content` | String | 1–5000 chars, required | Validated at both frontend and backend |
| `status` | Enum: `open`, `resolved` | Default `open` | Irreversible per BR-003 |
| `createdAt` | DateTime | Auto-set, immutable | Default `now()`, never updated |

## Relationships

None. `Feedback` is a standalone entity with no foreign keys or relations.

## Constraints and Indexes

| Type | Target | Purpose |
|------|--------|---------|
| Primary key | `id` | Unique feedback identification |
| Index | `createdAt DESC` | Support sort-ordered list queries efficiently |
| Index | `status` | Optional — filter by status if needed (not required in v1) |

### Suggested Prisma Indexes

```prisma
model Feedback {
  // ... fields ...
  @@index([createdAt])
  @@index([status])
}
```

## Lifecycle / State Transitions

```
                  ┌─────────┐
     Submit ─────▶│  open   │
                  └────┬────┘
                       │ Admin clicks "resolve"
                       ▼
                  ┌─────────┐
                  │resolved │  (terminal state)
                  └─────────┘
```

- `open` → `resolved`: Admin action (API-04)
- `resolved` → any: **Not allowed** (BR-003)
- No delete or edit operations (BR-002)

## Migration Notes

1. Initial Prisma migration: `npx prisma migrate dev --name init`
2. The `@db.Uuid` type requires PostgreSQL (UUID natively supported)
3. `VarChar` types map to PostgreSQL `character varying`
4. Migration is one-and-done for this feature — no schema evolution expected in v1
