# Security Specification & Payload-First Verification

## 1. Data Invariants
1. **Default Deny:** Any path outside `site_content/main`, `inquiries/{inquiryId}`, `audit_logs/{logId}`, and `admins/{adminId}` is unconditionally denied.
2. **Admin Identity & Verification:** Admin privileges require `request.auth != null`, `request.auth.token.email_verified == true`, and either the server-configured primary administrator identity or an explicit document in `/admins/$(request.auth.uid)`.
3. **PII Isolation:** Visitor inquiries in `/inquiries` are never readable or listable by public users or unverified accounts. Only verified admins may `get`, `list`, `update`, or `delete` inquiries.
4. **Public Content Integrity:** `/site_content/main` is readable via `get` only (no open `list`), contains zero PII, and can only be created/updated by a verified admin with `updatedBy == request.auth.uid` and `updatedAt == request.time`.
5. **Inquiry State Machine:** Public inquiry creation strictly forces `status == 'جديد'`, forbids `adminReply`, requires `question` length 10–2000, and mandates `createdAt == request.time`. Terminal `'منشور'` inquiries cannot be modified back by non-admins.
6. **Audit Trail Integrity:** `/audit_logs/{logId}` entries can only be created/read/deleted by verified admins, cannot be updated (`allow update: if false`), and enforce `actorUid == request.auth.uid` and `createdAt == request.time`.

## 2. Verification Cases (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Write to Public Content:** Unauthenticated `setDoc` on `site_content/main` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoofing Admin Write:** Authenticated user with `email_verified: false` (even matching the primary administrator email) attempting `setDoc` on `site_content/main` -> `PERMISSION_DENIED`.
3. **Privilege Escalation (Self-Admin Registration):** Signed-in non-admin user attempting `setDoc` on `admins/{theirUid}` -> `PERMISSION_DENIED`.
4. **Shadow/Ghost Field on Inquiry Creation:** Public visitor creating `inquiries/inq_1` with `{ ..., isApproved: true }` or `{ ..., adminReply: "spoof" }` -> `PERMISSION_DENIED`.
5. **Inquiry Status Shortcutting:** Public visitor creating `inquiries/inq_2` with `status: "منشور"` instead of `"جديد"` -> `PERMISSION_DENIED`.
6. **Timestamp Spoofing on Inquiry Creation:** Public visitor creating `inquiries/inq_3` with a backdated client `createdAt` (`createdAt != request.time`) -> `PERMISSION_DENIED`.
7. **PII Scraping (Unauthenticated Inquiry List):** Public/unauthenticated `getDocs(collection(db, 'inquiries'))` -> `PERMISSION_DENIED`.
8. **PII Scraping (Non-Admin Inquiry Get):** Signed-in non-admin user calling `getDoc(doc(db, 'inquiries', 'inq_1'))` -> `PERMISSION_DENIED`.
9. **Path Variable ID Poisoning:** Attempting `setDoc` with a 1500-char or invalid-char document ID `inquiries/bad$id` -> `PERMISSION_DENIED`.
10. **Denial-of-Wallet Oversized Question:** Visitor submitting a `question` string exceeding 2000 characters -> `PERMISSION_DENIED`.
11. **Audit Log Tampering (Update):** Even an admin attempting `updateDoc` on `audit_logs/{logId}` to rewrite history -> `PERMISSION_DENIED`.
12. **Site Content List Enumeration:** Unauthenticated `getDocs(collection(db, 'site_content'))` -> `PERMISSION_DENIED` (only `get` on `site_content/main` is permitted).
13. **Settings Map Shadow Field Injection:** Attempting to store an unlisted key inside `site_content/main.settings` -> `PERMISSION_DENIED`.
14. **Whitespace-Only Inquiry Spam:** Submitting whitespace-only `senderName` or `question` to `inquiries/{id}` -> `PERMISSION_DENIED`.
15. **Array Element Type Poisoning:** Writing a non-map primitive inside `site_content/main` arrays (e.g., `books: ["invalid"]`) -> `PERMISSION_DENIED`.
16. **Unverified User Admin Registry Probe:** Signed-in user with `email_verified: false` probing `admins/{theirUid}` -> `PERMISSION_DENIED`.
