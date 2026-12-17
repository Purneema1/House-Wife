# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Owner-Isolated Private Cloud Saves**: `playerProfiles/{uid}/saves/{saveId}` may only be read, created, updated, or deleted by `request.auth.uid == uid` with a verified email, and `existsAfter(/databases/$(database)/documents/playerProfiles/$(uid))` must hold.
2. **PII Isolation**: No email, phone, or physical address is stored in `/playerProfiles/{uid}` or `/giftInbox/{giftId}`. Public `list` on `/playerProfiles` strictly enforces `resource.data.isPublic == true`.
3. **Gift Integrity & Terminal Locking**: A gift document in `/giftInbox/{giftId}` can only be created when `fromUid == request.auth.uid`, `toUid != fromUid`, `claimed == false`, and `exists(/databases/$(database)/documents/playerProfiles/$(toUid))`. Only the recipient (`toUid == request.auth.uid`) can claim it (`false -> true` only, modifying only `claimed` and `updatedAt`).
4. **Strict Server Timestamps & Immutable Identity**: All `createdAt` / `updatedAt` fields must equal `request.time`, and `uid` / `ownerId` / `fromUid` / `toUid` / `createdAt` cannot be mutated after creation.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated Profile Read**: Unauthenticated client reads `/playerProfiles/userA` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Hijack**: `userB` writes `/playerProfiles/userA` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: `userA` writes `/playerProfiles/userA` with `{ ..., isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` check fails).
4. **Oversized DisplayName (DoW)**: `userA` writes `displayName` of 500 chars -> `PERMISSION_DENIED`.
5. **Client-Forged Timestamp**: `userA` supplies arbitrary past `updatedAt` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
6. **Private Cloud Save Snooping**: `userB` calls `get` on `/playerProfiles/userA/saves/cloud` -> `PERMISSION_DENIED`.
7. **Orphaned Save Creation**: `userA` writes save before parent `/playerProfiles/userA` exists -> `PERMISSION_DENIED`.
8. **Gift Self-Farming**: `userA` creates gift where `fromUid == 'userA'` and `toUid == 'userA'` -> `PERMISSION_DENIED`.
9. **Gift Pre-Claimed or Over-Amount**: `userA` sends gift with `amount: 999999` or `claimed: true` -> `PERMISSION_DENIED`.
10. **Gift Spoofed Sender**: `userA` creates gift with `fromUid: 'userB'` -> `PERMISSION_DENIED`.
11. **Gift Re-Claim / Unclaim**: `userB` updates claimed gift (`claimed: true`) back to `false` or alters `amount` -> `PERMISSION_DENIED`.
12. **Global Gift Scraping**: `userB` lists `/giftInbox` without filtering `toUid == 'userB'` -> `PERMISSION_DENIED`.
