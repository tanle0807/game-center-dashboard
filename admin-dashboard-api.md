# FlashCa Admin Dashboard — API Specification

> **Base URL**: `http://localhost:3000/api/v1`
> **Auth**: All dashboard routes require `Authorization: Bearer <JWT>` unless marked `@Public`
> **Swagger**: `GET /api/docs` (non-production)

---

# 2. Authentication Flow

## Overview

The dashboard uses a **username/password → JWT** flow. Dashboard users (admin, agent, player) are created via dedicated user management endpoints, not through a registration flow.

```
[POST /dashboard/auth/login]
  └─→ LocalAuthGuard (validates username+password via bcrypt)
      └─→ AuthService.login() generates JWT + records login activity
          └─→ returns { access_token, user }
              └─→ Use Bearer token for all /dashboard/* requests
```

## JWT Payload (dashboard tokens)

```json
{
  "sub": "<userId>",
  "username": "admin",
  "email": "admin@example.com",
  "role": "admin"
}
```

Token is verified by `JwtStrategy` using `JWT_SECRET` env var. Login activity is recorded and session `lastActiveAt` is touched on each authentication.

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/dashboard/auth/login` | `@Public` + `LocalAuthGuard` | Login with username+password |
| GET | `/dashboard/auth/me` | `JwtAuthGuard` | Get current user profile |

**Important Notes:**
- Dashboard auth routes follow the `/dashboard/*` structure (e.g., `POST /dashboard/auth/login`)
- Client/mobile app routes use separate auth at `/client/auth` with OAuth support (Google, Apple)
- Dashboard users are created via `/dashboard/users/agents` and `/dashboard/users/players` endpoints, not through an auth endpoint
- The JWT tokens are different between dashboard and client apps and cannot be interchanged

---

### POST `/dashboard/auth/login`

**Request Body**
```json
{
  "username": "admin",
  "password": "secret123"
}
```

**Response 200**
```json
{
  "message": "Login successful",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OThjNzc0NjU0ZGU3ZWY4NGQ1NmJkYjkiLCJ1c2VybmFtZSI6ImFkbWluIiwiZW1haWwiOiJhZG1pbkBnYW1lY2VudGVyLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc3MDgxNDA3MiwiZXhwIjoxNzczOTY3NjcyfQ.KFyrxCNQmgIKTkZjsCvms_D7406MOCHd-z-2gcfPAOQ",
    "user": {
      "id": "6607c3e2f4a2b1c9e8d00001",
      "username": "admin",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

**Response 401** (wrong credentials)
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

---

### GET `/dashboard/auth/me`

**Headers**: `Authorization: Bearer <JWT>`

**Response 200**
```json
{
  "message": "User profile retrieved successfully",
  "data": {
    "id": "6607c3e2f4a2b1c9e8d00001",
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin",
    "parentAgent": "6607c3e2f4a2b1c9e8d00000",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

**Response 401** (unauthorized)
```json
{
  "statusCode": 401,
  "message": "Unauthorized - invalid or missing JWT token"
}
```

---

## Dashboard Auth Guards

| Guard | Strategy | Used On |
|-------|----------|---------|
| `LocalAuthGuard` | `local` (username+password with bcrypt validation) | `POST /dashboard/auth/login` |
| `JwtAuthGuard` | `jwt` (Bearer token verification) | All protected `/dashboard/*` routes and `GET /auth/me` |
| `CaslAbilityGuard` | CASL policy check | Per-route on dashboard controllers (optional enforcement) |

## Role Permissions

Dashboard users are assigned roles which determine their permissions:

| Role | Permissions |
|------|------------|
| `admin` | Full access to all dashboard resources |
| `agent` | Manage users in own subtree, manage Topics, manage Content |
| `player` | Read-only access to own profile and Content |

Permissions are enforced via CASL ability factory combined with `@CheckPolicies()` decorators on routes.

---

# 3. Dashboard API Endpoints

> All routes below require `Authorization: Bearer <JWT>` (dashboard JWT) plus the specified CASL policy. Method GET will return data: Objects[].

---

## 3.1 Users Management

**Base path**: `/dashboard/users`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| POST | `/dashboard/users/agents` | `Create User` | Create agent user (role forced to `agent`) |
| POST | `/dashboard/users/players` | `Create User` | Create player user (role forced to `player`) |
| GET | `/dashboard/users` | `Read User` | List users (CASL-filtered by caller's visibility) |
| GET | `/dashboard/users/tree/me` | `Read User` | Get entire descendant subtree of caller |
| GET | `/dashboard/users/:id` | manual check | Get single user by ID |
| PATCH | `/dashboard/users/:id` | `Update User` | Update user profile |
| DELETE | `/dashboard/users/:id` | `Delete User` | Delete user |
| POST | `/dashboard/users/:id/permissions` | `Update User` (admin only) | Update user permissions array |

### Create Agent — POST `/dashboard/users/agents`

**Request Body**
```json
{
  "username": "agent01",
  "email": "agent01@example.com",
  "password": "secret123",
  "name": "Agent One",
  "phoneCode": "+84",
  "phoneNumber": "912345678",
  "remark": "Regional agent",
  "permissions": ["player:create", "report:view"]
}
```

**Response 201**
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "id": "6607c3e2f4a2b1c9e8d00002",
    "username": "agent01",
    "email": "agent01@example.com",
    "role": "agent",
    "parentAgent": "6607c3e2f4a2b1c9e8d00001",
    "createdBy": "6607c3e2f4a2b1c9e8d00001",
    "permissions": ["player:create", "report:view"],
    "createdAt": "2025-01-01T00:00:00.000Z"
  },
  "error": null
}
```

### Update User — PATCH `/dashboard/users/:id`

**Request Body** (all fields optional)
```json
{
  "name": "Updated Name",
  "phoneCode": "+84",
  "phoneNumber": "912345678",
  "remark": "Updated remark",
  "inviteCode": "ABC12"
}
```
> Note: `role`, `parentAgent`, `createdBy`, `permissions` are stripped from body (use dedicated endpoints)
> `inviteCode` is admin-only, exactly 5 characters

### Update Permissions — POST `/dashboard/users/:id/permissions`

**Request Body**
```json
{
  "permissions": ["player:create", "report:view", "content:manage"]
}
```

---

## 3.2 Topics Management

**Base path**: `/dashboard/topics`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| POST | `/dashboard/topics` | `Create Topic` | Create topic |
| GET | `/dashboard/topics` | `Read Topic` | List all topics (including soft-deleted) |
| GET | `/dashboard/topics/:id` | `Read Topic` | Get single topic |
| PATCH | `/dashboard/topics/:id` | `Update Topic` | Update topic |
| DELETE | `/dashboard/topics/:id` | `Delete Topic` | Soft-delete topic |

### Create Topic — POST `/dashboard/topics`

**Request Body**
```json
{
  "name": "Business English",
  "category": "real-life",
  "status": "active",
  "priority": 10
}
```

**Enums**:
- `category`: `learning` | `real-life`
- `status`: `active` | `draft` | `archived` (default: `active`)
- `priority`: integer, higher = higher priority (default: `0`)

**Response 201**
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6607c3e2f4a2b1c9e8d00010",
    "name": "Business English",
    "category": "real-life",
    "status": "active",
    "priority": 10,
    "deletedAt": null,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  },
  "error": null
}
```

---

## 3.3 Content Management (CMS)

**Base path**: `/dashboard/content`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| POST | `/dashboard/content` | `Create Content` | Create content entry |
| GET | `/dashboard/content` | `Read Content` | List all content (including soft-deleted) |
| GET | `/dashboard/content/:id` | `Read Content` | Get single content |
| PATCH | `/dashboard/content/:id` | `Update Content` | Update content |
| DELETE | `/dashboard/content/:id` | `Delete Content` | Soft-delete content |

### Create Content — POST `/dashboard/content`

**Request Body**
```json
{
  "type": "terms-of-service",
  "title": "Terms of Service",
  "content": "<h1>Terms of Service</h1><p>...</p>"
}
```

**Enums**:
- `type`: `terms-of-service` | `privacy-policy`

**Response 201**
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6607c3e2f4a2b1c9e8d00020",
    "type": "terms-of-service",
    "title": "Terms of Service",
    "content": "<h1>Terms of Service</h1><p>...</p>",
    "deletedAt": null,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  },
  "error": null
}
```

---

## 3.4 Client Users Management

**Base path**: `/dashboard/client-users`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| GET | `/dashboard/client-users` | `Read ClientUser` | List mobile/web users with filters |
| GET | `/dashboard/client-users/:id` | `Read ClientUser` | Get single client user with stats |
| PATCH | `/dashboard/client-users/:id/suspend` | `Update ClientUser` | Suspend user account |
| PATCH | `/dashboard/client-users/:id/restore` | `Update ClientUser` | Restore suspended account |
| DELETE | `/dashboard/client-users/:id` | `Delete ClientUser` | Permanently delete user |

### List Client Users — GET `/dashboard/client-users`

**Query Parameters**
```
page=1&limit=20&status=active&oauthProvider=google&search=user@example.com
```

| Param | Type | Options | Default |
|-------|------|---------|---------|
| `page` | number | min 1 | `1` |
| `limit` | number | min 1 | `20` |
| `status` | string | `active` \| `deleted` \| `suspended` | — |
| `oauthProvider` | string | `google` \| `apple` \| `preview` | — |
| `search` | string | email substring match | — |

**Response 200**
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "data": [
      {
        "_id": "6607c3e2f4a2b1c9e8d00030",
        "email": "user@example.com",
        "oauthProvider": "google",
        "status": "active",
        "isPreview": false,
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "total": 1
  },
  "error": null
}
```

---

## 3.5 Flashcards Management

**Base path**: `/dashboard/flashcards`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| GET | `/dashboard/flashcards` | `Read Flashcard` | List flashcards with filters |
| GET | `/dashboard/flashcards/reports` | `Read FlashcardReport` | List pending/checked reports |
| GET | `/dashboard/flashcards/:id` | `Read Flashcard` | Get flashcard detail |
| PATCH | `/dashboard/flashcards/reports/:reportId` | `Update FlashcardReport` | Resolve a report |

### List Flashcards — GET `/dashboard/flashcards`

**Query Parameters**
```
page=1&limit=20&status=error&userId=6607c3e2f4a2b1c9e8d00030&isReported=true&search=apple
```

| Param | Type | Options | Default |
|-------|------|---------|---------|
| `page` | number | min 1 | `1` |
| `limit` | number | min 1 | `20` |
| `status` | string | `in_progress` \| `error` \| `active` \| `deleted` \| `archived` \| `is_existed` | — |
| `userId` | MongoId | — | — |
| `isReported` | boolean | `true` \| `false` | — |
| `search` | string | word search | — |

### List Reports — GET `/dashboard/flashcards/reports`

**Query Parameters**
```
page=1&limit=20&isAdminChecked=false
```
> `isAdminChecked=false` (default) returns pending reports; `true` returns reviewed reports

### Resolve Report — PATCH `/dashboard/flashcards/reports/:reportId`

**Request Body**
```json
{
  "isAdminChecked": true,
  "isVerified": true,
  "note": "Confirmed incorrect definition"
}
```

---

## 3.6 Statistics

**Base path**: `/dashboard/statistics`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| GET | `/dashboard/statistics/overview` | `Read all` | System overview counts |
| GET | `/dashboard/statistics/user-growth` | `Read all` | Daily new user registrations |
| GET | `/dashboard/statistics/flashcard-stats` | `Read all` | Daily flashcard creation + error rate |
| GET | `/dashboard/statistics/subscription-stats` | `Read all` | Active subscriptions by plan + revenue |
| GET | `/dashboard/statistics/engagement` | `Read all` | DAU/MAU, avg flashcards/user, audio usage |

### Query Parameter (user-growth, flashcard-stats)

```
?days=30
```

| Param | Type | Options | Default |
|-------|------|---------|---------|
| `days` | number | `7` \| `30` \| `90` | `30` |

### Overview — GET `/dashboard/statistics/overview`

**Response 200**
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "totalUsers": 1250,
    "totalFlashcards": 45000,
    "activeSubscribers": 320,
    "newSignupsToday": 15
  },
  "error": null
}
```

---

## 3.7 Subscriptions & Plans

**Base path**: `/dashboard/subscriptions`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| GET | `/dashboard/subscriptions/plans` | `Read Plan` | List all plans |
| POST | `/dashboard/subscriptions/plans` | `Create Plan` | Create plan |
| PATCH | `/dashboard/subscriptions/plans/:id` | `Update Plan` | Update plan |
| DELETE | `/dashboard/subscriptions/plans/:id` | `Delete Plan` | Delete plan |
| GET | `/dashboard/subscriptions/plans/:id/features` | `Read Plan` | Get plan features |
| PUT | `/dashboard/subscriptions/plans/:id/features` | `Update Plan` | Upsert plan features |
| GET | `/dashboard/subscriptions` | `Read Subscription` | List subscriptions |
| GET | `/dashboard/subscriptions/invoices` | `Read Invoice` | List invoices |

### Create Plan — POST `/dashboard/subscriptions/plans`

**Request Body**
```json
{
  "name": "premium",
  "displayName": "Premium Plan",
  "price": 99000,
  "currency": "VND",
  "isActive": true
}
```
**Enums**: `name`: `free` | `premium`

### Upsert Plan Features — PUT `/dashboard/subscriptions/plans/:id/features`

**Request Body**
```json
{
  "features": [
    { "featureKey": "maxCardsPerDay", "featureValue": 50 },
    { "featureKey": "maxAudioPerMonth", "featureValue": -1 }
  ]
}
```

**Feature Keys**: `maxCardsPerDay` | `maxCardsLifetime` | `maxUserSentencesPerCard` | `maxAudioPerMonth`
> `-1` = unlimited

### List Subscriptions — GET `/dashboard/subscriptions`

**Query Parameters**
```
page=1&limit=20&status=active&userId=<MongoId>&planId=<MongoId>
```

**SubscriptionStatus values**: `trialing` | `active` | `past_due` | `canceled` | `unpaid` | `incomplete` | `expired`

### List Invoices — GET `/dashboard/subscriptions/invoices`

**Query Parameters**
```
page=1&limit=20&status=paid&subscriptionId=<MongoId>
```

**InvoiceStatus values**: `pending` | `paid` | `failed`

---

## 3.8 Notifications (Push)

**Base path**: `/dashboard/notifications`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| POST | `/dashboard/notifications/broadcast` | `Create DeviceToken` | Send to ALL users |
| POST | `/dashboard/notifications/send-to-user` | `Create DeviceToken` | Send to specific user |
| POST | `/dashboard/notifications/send-to-filter` | `Create DeviceToken` | Send to filtered segment |

### Broadcast — POST `/dashboard/notifications/broadcast`

**Request Body**
```json
{
  "title": "New feature available!",
  "body": "Check out the latest update.",
  "data": {
    "screen": "home",
    "action": "open"
  }
}
```

### Send to User — POST `/dashboard/notifications/send-to-user`

**Request Body**
```json
{
  "userId": "6607c3e2f4a2b1c9e8d00030",
  "title": "Your account has been updated",
  "body": "Please review your settings.",
  "data": {}
}
```

### Send to Filter — POST `/dashboard/notifications/send-to-filter`

**Request Body**
```json
{
  "title": "Premium feature!",
  "body": "Exclusive for subscribers.",
  "data": {},
  "platform": "ios",
  "hasActiveSubscription": true
}
```

**Filter Options**:
- `platform`: `ios` | `android` | `web`
- `hasActiveSubscription`: `true` | `false`

---

## 3.9 App Config

**Base path**: `/dashboard/app-config`

| Method | Path | CASL | Description |
|--------|------|------|-------------|
| GET | `/dashboard/app-config` | `Read AppConfig` | Get current app configuration |
| PATCH | `/dashboard/app-config` | `Update AppConfig` | Update app version/update config |

### Update App Config — PATCH `/dashboard/app-config`

**Request Body** (all fields optional)
```json
{
  "minVersion": "1.0.0",
  "latestVersion": "1.2.0",
  "forceUpdate": false,
  "updateMessage": "Please update to get the latest features",
  "iosUrl": "https://apps.apple.com/app/flashca/id123456",
  "androidUrl": "https://play.google.com/store/apps/details?id=com.flashca",
  "reviewVersion": "1.1.0"
}
```

**Response 200**
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "minVersion": "1.0.0",
    "latestVersion": "1.2.0",
    "forceUpdate": false,
    "updateMessage": "Please update to get the latest features",
    "iosUrl": "https://apps.apple.com/app/flashca/id123456",
    "androidUrl": "https://play.google.com/store/apps/details?id=com.flashca",
    "reviewVersion": "1.1.0"
  },
  "error": null
}
```

---

# 4. Standard Response Format

**Success**
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "error": null,
  "message": "Success"
}
```

**Error**
```json
{
  "success": false,
  "statusCode": 400,
  "data": null,
  "message": "Validation failed",
  "error": "BAD_REQUEST"
}
```

**Quota Exceeded**
```json
{
  "success": false,
  "statusCode": 429,
  "data": null,
  "message": "Daily quota exceeded",
  "error": "OUT_OF_QUOTA"
}
```
