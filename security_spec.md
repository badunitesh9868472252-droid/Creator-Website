# CodeNCraft Firestore Security Specification

## 1. Data Invariants
1. **Identity & Privilege Escalation**: Regular users cannot assign themselves `role: 'admin'` in `/users/{userId}` or write to `/admins/{userId}`. Only the default admin Gmail accounts (`badunitesh9868472252@gmail.com`, `codencraft.dev@gmail.com`, `niteshprasadbadu@gmail.com` with `email_verified == true`) or an existing verified admin in `/admins/{uid}` have admin privileges.
2. **PII Isolation**: User email addresses are stored exclusively in `/users/{userId}/private/info` and are readable/writable only by the account owner (`request.auth.uid == userId`) or an admin. Public user docs `/users/{userId}` never store PII and are readable only by the owner or an admin.
3. **Catalog Integrity**: Only admins may create, edit, or delete `/projects`, `/playlists`, `/categories`, `/files`, `/activities`, and `/settings`. Unauthenticated visitors and standard users can read published `/projects` (`resource.data.status == 'Published'`), `/playlists`, `/categories`, and `/settings`. Draft projects are readable only by admins.
4. **Download Counter Integrity**: Signed-in standard users may only increment `downloads` on a published project by `+1` along with server `updatedAt == request.time`, and cannot alter any other field.
5. **Relational Consistency (Bookmarks)**: A `/users/{userId}/savedProjects/{projectId}` document requires `userId == request.auth.uid`, `projectId` matching an existing `/projects/{projectId}` document, and `savedAt == request.time`.
6. **Temporal & Path Integrity**: All document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), `createdAt` is immutable and equals `request.time` on create, `updatedAt == request.time` on update, and every string/array field enforces bounded sizes.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Self-Assigned Admin Role**: Non-admin user creates `/users/{uid}` with `{ uid, displayName: "Attacker", role: "admin", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }`.
2. **Role Promotion Update**: Non-admin user updates `/users/{uid}` changing `role` from `"user"` to `"admin"`.
3. **Ghost Field Injection (Shadow Update)**: User creates `/users/{uid}` with extra field `{ isSuperUser: true }`.
4. **Email Spoofing Without Verification**: User signs in with unverified email token matching `badunitesh9868472252@gmail.com` (`email_verified == false`) and attempts admin write to `/projects/proj-1`.
5. **Cross-User PII Read**: Signed-in user A reads `/users/{userB}/private/info`.
6. **Non-Admin Project Creation**: Signed-in regular user attempts to create `/projects/hack-proj`.
7. **Unauthorized Project Field Mutation via Download Action**: Signed-in regular user updates `/projects/proj-1` changing `downloads` by +1 AND modifying `githubUrl` or `status`.
8. **Download Counter Manipulation**: Signed-in regular user updates `/projects/proj-1` setting `downloads` to `999999` instead of `existing.downloads + 1`.
9. **Orphaned Bookmark**: Signed-in user creates `/users/{uid}/savedProjects/nonexistent-id` where `/projects/nonexistent-id` does not exist.
10. **Path ID Poisoning**: User attempts to write `/users/{uid}/savedProjects/bad$id` or 200-char ID string.
11. **Client-Forged Timestamp**: Admin or user writes `createdAt` set to a past date instead of `request.time`.
12. **Draft Leakage**: Unauthenticated visitor or regular user lists or gets a `/projects/{id}` document where `status == 'Draft'`.
