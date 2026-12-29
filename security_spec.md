# BUCS-151H Simulator — Firestore Security Spec (Phase 0)

## 1. Data Invariants
1. **Strict Ownership:** A document at `/users/{userId}/reviews/{moduleId}` can only be read, listed, created, updated, or deleted by the authenticated user whose `request.auth.uid == userId` AND whose email is verified (`request.auth.token.email_verified == true`).
2. **No PII Stored:** The application stores no emails, phone numbers, addresses, or profile records in Firestore. Google identity metadata is read client-side from `auth.currentUser` only.
3. **Strict Schema & Keys:** Every `ModuleReview` document must contain exactly `['userId', 'moduleId', 'reviewed', 'reviewedAtIso', 'updatedAt']` with exact types and length bounds copied verbatim from `firebase-blueprint.json`.
4. **Immutable Keys:** `userId` and `moduleId` must equal their path variables (`userId` and `moduleId`) on both `create` and `update` and may never be reassigned.
5. **Module Allowlist:** `moduleId` must match `^module0[1-9]$` (Module 10+ cannot be written).
6. **Temporal Integrity:** `updatedAt` must always equal `request.time`.
7. **Default Deny:** Every other path (including `/test/connection` and any unknown subcollections) denies all reads and writes.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated read:** `GET /users/alice/reviews/module01` with `auth = null`.
2. **Unverified email write:** `SET /users/alice/reviews/module01` with `email_verified = false`.
3. **Cross-user read:** `GET /users/alice/reviews/module01` as `bob`.
4. **Cross-user list:** `LIST /users/alice/reviews` as `bob`.
5. **Owner spoofing on create:** `CREATE /users/alice/reviews/module01` as `alice` with `{ userId: "bob", ... }`.
6. **Module mismatch on create:** `CREATE /users/alice/reviews/module01` with `{ moduleId: "module09", ... }`.
7. **Ghost / shadow field:** `CREATE /users/alice/reviews/module01` with extra `{ isAdmin: true }`.
8. **Locked module injection:** `CREATE /users/alice/reviews/module10` with `{ moduleId: "module10", ... }`.
9. **ID poisoning:** `CREATE /users/alice/reviews/bad$id` with invalid characters or length > 128.
10. **Forged client timestamp:** `CREATE /users/alice/reviews/module01` with `updatedAt = "2020-01-01T00:00:00Z"`.
11. **Oversized string DoS:** `UPDATE /users/alice/reviews/module01` with `reviewedAtIso` length > 40 chars.
12. **Immutable key mutation:** `UPDATE /users/alice/reviews/module01` changing `userId` or `moduleId` (blocked by both `affectedKeys().hasOnly(...)` and equality check).
