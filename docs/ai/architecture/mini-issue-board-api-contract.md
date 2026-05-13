# Mini Issue Board — API Contract

## Endpoint Summary

| ID | Method | Path | Purpose | Auth |
|----|--------|------|---------|------|
| API-01 | `POST` | `/api/feedback` | Submit a feedback entry | Public |
| API-02 | `POST` | `/api/admin/login` | Authenticate as admin, receive JWT | Public |
| API-03 | `GET` | `/api/admin/feedback` | List all feedback with pagination | JWT |
| API-04 | `PATCH` | `/api/admin/feedback/:id/resolve` | Mark a feedback as resolved | JWT |

## Base URL

- Development: `http://localhost:3001`
- Frontend dev proxy: `/api/*` → `http://localhost:3001` (Vite config)

## Authentication

- Type: Bearer JWT
- Header: `Authorization: Bearer <token>`
- Expiry: 24 hours from issue
- Storage (frontend): `sessionStorage`

## Standard Response Envelope

### Success
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

### Error
```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

## Endpoint Details

### API-01: Submit Feedback

**Request**
```
POST /api/feedback
Content-Type: application/json

{
  "nickname": "可选昵称",        // optional, string, max 50 chars
  "title": "反馈标题",           // required, string, 1-200 chars
  "content": "反馈内容"          // required, string, 1-5000 chars
}
```

**Response 201**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "nickname": "可选昵称",
    "title": "反馈标题",
    "content": "反馈内容",
    "status": "open",
    "createdAt": "2026-05-13T10:00:00.000Z"
  }
}
```

**Errors**

| Status | Condition |
|--------|-----------|
| 400 | Missing required fields (`title`, `content`) or field length exceeded |
| 503 | Database connection failure |

**Idempotency**: Not idempotent (creates a new resource each time).

**Validation rules**:
- `title`: required, 1–200 characters
- `content`: required, 1–5000 characters
- `nickname`: optional, 0–50 characters; if empty string treat as `null`
- Total request body size limited to 10KB

**Contract tests**:
- Submit with valid full data → 201 + correct fields
- Submit without title → 400
- Submit without content → 400
- Submit with empty nickname → 201 + `nickname: null`
- Submit with title > 200 chars → 400
- Submit with content > 5000 chars → 400
- Submit with content > 10KB → 400

---

### API-02: Admin Login

**Request**
```
POST /api/admin/login
Content-Type: application/json

{
  "password": "dev-admin-2026"
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Response 401**
```json
{
  "success": false,
  "error": "密码错误"
}
```

**Idempotency**: Idempotent — same password always produces a new valid token.

**Security notes**:
- Do not reveal whether the admin user exists or not
- Always return same error message for wrong password
- No rate limiting in v1 (noted in PRD EC-007 as optional)

**Contract tests**:
- Login with correct password → 200 + valid JWT
- Login with wrong password → 401 + error message
- Login with empty password → 400
- Decode token → contains `role: "admin"` and `iat`/`exp` fields

---

### API-03: List Feedback (Admin)

**Request**
```
GET /api/admin/feedback?page=1&limit=10
Authorization: Bearer <token>
```

**Query parameters**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | integer | 1 | Page number (≥1, auto-corrected) |
| `limit` | integer | 10 | Items per page (1–100, clamped) |

**Response 200**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-string",
      "nickname": "昵称",
      "title": "反馈标题",
      "content": "反馈内容",
      "status": "open",
      "createdAt": "2026-05-13T10:00:00.000Z"
    }
  ],
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

**Errors**

| Status | Condition |
|--------|-----------|
| 401 | Missing or invalid/expired JWT |

**Pagination rules**:
- Default `page=1`, `limit=10`
- If `page < 1`, auto-correct to `page=1`
- If `limit < 1`, auto-correct to `limit=1`
- If `limit > 100`, clamp to `limit=100`
- If `page` exceeds total pages, return empty `data` array with correct `meta`
- Sort order: `createdAt` descending (newest first)

**Contract tests**:
- Valid token + default pagination → 200 + paginated results
- Valid token + specific page → correct page data
- Page out of range → 200 + empty data array
- Invalid/corrupted token → 401
- Expired token → 401
- No token header → 401
- Negative page → auto-corrected to 1
- Limit > 100 → clamped to 100

---

### API-04: Resolve Feedback (Admin)

**Request**
```
PATCH /api/admin/feedback/:id/resolve
Authorization: Bearer <token>
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "nickname": "昵称",
    "title": "反馈标题",
    "content": "反馈内容",
    "status": "resolved",
    "createdAt": "2026-05-13T10:00:00.000Z"
  }
}
```

**Errors**

| Status | Condition |
|--------|-----------|
| 401 | Missing or invalid/expired JWT |
| 404 | Feedback with given `id` not found |
| 409 | Feedback already resolved |

**Idempotency**: Not idempotent in strict sense (second call returns 409), but state is terminal (resolved → resolved is a no-op returning 409).

**Rules**:
- Status transition: `open` → `resolved` (irreversible per BR-003)
- Already resolved feedback returns 409 (not a no-op 200)
- Non-existent ID returns 404

**Contract tests**:
- Resolve open feedback → 200 + `status: "resolved"`
- Resolve already-resolved feedback → 409
- Resolve with non-existent UUID → 404
- Resolve without token → 401
- Resolve with invalid UUID format → 400
