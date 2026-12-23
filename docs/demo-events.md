# Sheba Circle — Demonstration Event Dataset

**Status:** Inserted into the production database on 23 December 2026 via the deployed production API.

**Live site:** https://sheba-circle-client.vercel.app  
**Live API:** https://sheba-circle-server.vercel.app

**Important:** These are sample demonstration listings for showcasing the application. They are not confirmed real-world scheduled events, and no organisation or authority is claimed to have arranged them.

**Date range:** 27 December 2026 – 17 January 2027 (seven future dates, all after the insertion date).

---

## What was inserted

All seven events in `docs/demo-events.json` were created through `POST /api/events` on the deployed API using a signed Better Auth JWT. Their image URLs point to the public community image assets served by the deployed frontend:

```text
https://sheba-circle-client.vercel.app/images/community/gallery-plantation.jpg
https://sheba-circle-client.vercel.app/images/community/gallery-cleanup.jpg
https://sheba-circle-client.vercel.app/images/community/gallery-volunteering.jpg
https://sheba-circle-client.vercel.app/images/community/gallery-clothes.jpg
https://sheba-circle-client.vercel.app/images/community/gallery-food.jpg
https://sheba-circle-client.vercel.app/images/community/gallery-awareness.jpg
```

`gallery-volunteering.jpg` is reused for the donation drive and volunteer orientation because there are six local community images for seven categories.

| # | Event | Type | Location | Date (Asia/Dhaka) | Image asset |
|---:|---|---|---|---|---|
| 1 | Green Sylhet Tree Plantation Drive | Plantation | Shahi Eidgah area, Sylhet | 27 Dec 2026, 8:30 AM | `gallery-plantation.jpg` |
| 2 | Surma Riverside Community Cleanup | Cleanup | Kazir Bazar riverfront, Surma River, Sylhet | 2 Jan 2027, 9:00 AM | `gallery-cleanup.jpg` |
| 3 | Community Essentials Donation Drive | Donation | Zindabazar, Sylhet | 6 Jan 2027, 10:30 AM | `gallery-volunteering.jpg` |
| 4 | Winter Clothes Sharing Day | Clothes Distribution | Ambarkhana, Sylhet | 9 Jan 2027, 3:00 PM | `gallery-clothes.jpg` |
| 5 | Community Food Support Initiative | Food Distribution | Tilagarh, Sylhet | 13 Jan 2027, 4:30 PM | `gallery-food.jpg` |
| 6 | Youth Environmental Awareness Workshop | Awareness | Chouhatta, Sylhet | 16 Jan 2027, 11:00 AM | `gallery-awareness.jpg` |
| 7 | Community Volunteer Orientation | Other | Subid Bazar, Sylhet | 17 Jan 2027, 6:00 PM | `gallery-volunteering.jpg` |

## Accounts and participation

- Events are owned by the demonstration organiser account **Sheba Circle Team** (`team@shebacircle.org`).
- Two demonstration volunteer accounts exist: **Ayesha Rahman** (`ayesha@shebacircle.org`) and **Rafiq Hasan** (`rafiq@shebacircle.org`).
- Ayesha joined events 1, 3, 5, and 7. Rafiq joined events 1, 2, and 4.
- Before insertion, the database was cleared of Lorem-style placeholder events and placeholder accounts. Existing genuine events created by the project owner were left untouched.

## Verification checklist

- [x] Deployed frontend and API origins configured in environment variables.
- [ ] Google OAuth production callback: Google currently returns `redirect_uri_mismatch` because the production origin has not been added in Google Cloud Console. Add authorized JavaScript origin `https://sheba-circle-client.vercel.app` and authorized redirect URI `https://sheba-circle-client.vercel.app/api/auth/callback/google` to the OAuth 2.0 Web client. Better Auth itself is already configured with the production callback URL.
- [x] All seven future events created through the production API with JWT authorization.
- [x] Creator metadata stored from the verified JWT (`createdByEmail`, `createdById`, `createdByName`).
- [x] Public event listing returns future events sorted by date.
- [x] Homepage upcoming endpoint returns the six nearest upcoming events.
- [x] Participants persisted and joined-events listing returns them sorted by date.
- [x] Placeholder `YOUR-DEPLOYED-FRONTEND-ORIGIN.example` URL removed from `docs/demo-events.json`.
- [x] Logged-in reload of private routes returns 200 on production; anonymous access redirects to `/login?callbackUrl=...`.
