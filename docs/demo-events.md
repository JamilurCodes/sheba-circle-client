# Sheba Circle — Demonstration Event Dataset

**Status:** Prepared only. No demonstration records have been inserted into MongoDB, no insertion script has been run, and no user accounts or existing events have been modified.

**Important:** These are sample demonstration listings for showcasing the application. They are not confirmed real-world scheduled events, and no organisation or authority is claimed to have arranged them.

**Prepared on:** 22 December 2026 (Asia/Dhaka, UTC+06:00)  
**Date range:** 27 December 2026 – 17 January 2027 (seven future dates over the next four weeks)

---

## 1. Frontend origin / image URL placeholders

The currently configured origins in the local environment files are local development URLs only:

- Client (`BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`): `http://localhost:3000`
- Server (`CORS_ORIGINS`): `http://localhost:3000`

No public deployed frontend origin is configured or recorded in the repository READMEs or environment files inspected. **Do not insert localhost URLs into permanent demonstration records and do not guess a deployment URL.**

For this reason, every `imageUrl` in `docs/demo-events.json` uses a clearly marked placeholder origin:

```text
https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/<asset>.jpg
```

Before creating the events, replace `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example` (no trailing slash) with the actual public deployed frontend origin, for example:

```text
https://<your-actual-public-frontend-origin>/images/community/gallery-plantation.jpg
```

The placeholder is syntactically a valid HTTPS URL, so the request bodies pass schema validation, but the images will not load until the real origin is supplied. All seven referenced files exist in the client at:

- `public/images/community/gallery-plantation.jpg`
- `public/images/community/gallery-cleanup.jpg`
- `public/images/community/gallery-volunteering.jpg`
- `public/images/community/gallery-clothes.jpg`
- `public/images/community/gallery-food.jpg`
- `public/images/community/gallery-awareness.jpg`

`gallery-volunteering.jpg` is reused for the donation drive and volunteer orientation because there are six local community images for seven categories.

**Need from the project owner:** the actual public frontend origin before insertion.

---

## 2. Inspected backend and database details

### Backend validation (`C:\projects\sheba-circle-server\src\modules\events\event.validation.ts`)

`POST /api/events` validates the request body with a strict Zod object (`createEventSchema`):

| Field | Rule |
| --- | --- |
| `title` | string, trimmed, 5–120 characters |
| `description` | string, trimmed, 20–3000 characters |
| `eventType` | one of `Cleanup`, `Plantation`, `Donation`, `Clothes Distribution`, `Food Distribution`, `Awareness`, `Other` |
| `imageUrl` | string, trimmed, URL using `http://` or `https://` |
| `location` | string, trimmed, 3–180 characters |
| `eventDate` | valid date, strictly in the future (`> Date.now()`) |

The schema is `.strict()`, so unexpected fields such as creator metadata are rejected. Request bodies must contain only the six editable event fields.

### Backend service and document structure

- `C:\projects\sheba-circle-server\src\modules\events\event.types.ts` defines `EventDocument`:
  - Editable: `title`, `description`, `eventType`, `imageUrl`, `location`, `eventDate` (`Date`)
  - Server-populated: `createdById`, `createdByEmail`, `createdByName`, `createdAt`, `updatedAt`
  - MongoDB adds `_id`
- `C:\projects\sheba-circle-server\src\modules\events\event.service.ts` (`createEvent`) stores the validated fields and fills creator metadata from the verified JWT user (`req.authUser`), not from the request body.
- `C:\projects\sheba-circle-server\src\modules\events\event.controller.ts` returns `201` with the created event.
- `C:\projects\sheba-circle-server\src\modules\events\event.routes.ts`: `POST /api/events` is protected by `verifyToken` and `validateBody(createEventSchema)`.
- Home page featured list (`GET /api/events/upcoming`) returns at most the six nearest upcoming events (sorted by `eventDate` ascending). Upcoming Events (`GET /api/events`) defaults to 12 per page and supports search/type filtering.

### Target database and collections (read-only inspection)

- Target database name from environment: **`shebacircle`** (same database name configured for client and server).
- Event collection: **`events`**.
- Other collections present: `account`, `eventParticipants`, `events`, `jwks`, `session`, `user`, `verification`.
- Existing events on 22 December 2026: **2** (`Commodi aut recusand`, Awareness, 2027-06-10; `Voluptas omnis ex do`, Food Distribution, 2031-03-11). They were left untouched.
- Existing demonstration matches: **none** — no existing event title matches any of the seven demonstration titles.
- After creating all seven, the database is expected to contain 9 events total. Because the two pre-existing events are dated 2027 and 2031, the six nearest upcoming events on the homepage should be demonstration events 1–6 (assuming insertion happens before 27 December 2026 and no other earlier events are added). Demonstration event 7 (17 January 2027) should still be accessible through the Upcoming Events listing, which shows up to 12 events per page.

---

## 3. Creation instructions (preferred: through the application)

Do not write directly to MongoDB or insert these documents manually. Create each event through the authenticated Create Event form so creator metadata, timestamps, and backend validation are handled by the application.

### Before you start

1. Send the actual public deployed frontend origin so the placeholder in `docs/demo-events.json` can be replaced. Confirm the replaced image URLs return the JPEG files.
2. Confirm the dates below are still in the future at the time of insertion. If any date has passed, update it to a new future Asia/Dhaka date before creating the event.
3. Check Upcoming Events and Manage Events for existing titles to avoid duplicates. Do not delete or edit the two pre-existing events.
4. Sign in at `/login` with the account that should be recorded as the creator. The app automatically attaches that account's user ID, name, and email to each created event.
5. Start the client and API with the shared MongoDB database (`shebacircle`).

### Creating each event

1. Open the Create Event page at `/create-event` (protected: sign in first).
2. Enter the event title, description, category, image URL, location, and date/time from the table and event sections below.
3. **Timezone note:** the form's date field is a `datetime-local` input that is interpreted in the **browser's local timezone** before being sent to the API, while the app displays event dates in **Asia/Dhaka** time. Set your browser/device timezone to Asia/Dhaka (GMT+06:00) and enter the Bangladesh-local date and time shown below exactly. If your browser is in another timezone, convert the listed Asia/Dhaka time to your local time so the stored UTC instant matches the ISO value in `docs/demo-events.json`.
4. Click **Publish Event**. Wait for the success toast and redirect to `/events`.
5. Repeat for all seven events. Avoid double-submitting; check the Upcoming Events list after each creation or after all seven.

### Quick reference table

| # | Title | Category | Bangladesh local date & time (Asia/Dhaka) | ISO request value (`eventDate`) | Location | Image asset |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Green Sylhet Tree Plantation Drive | Plantation | Sunday, 27 December 2026, 8:30 AM | `2026-12-27T08:30:00+06:00` | Shahi Eidgah area, Sylhet, Bangladesh | `gallery-plantation.jpg` |
| 2 | Surma Riverside Community Cleanup | Cleanup | Saturday, 2 January 2027, 9:00 AM | `2027-01-02T09:00:00+06:00` | Kazir Bazar riverfront, Surma River, Sylhet | `gallery-cleanup.jpg` |
| 3 | Community Essentials Donation Drive | Donation | Wednesday, 6 January 2027, 10:30 AM | `2027-01-06T10:30:00+06:00` | Zindabazar, Sylhet, Bangladesh | `gallery-volunteering.jpg` |
| 4 | Winter Clothes Sharing Day | Clothes Distribution | Saturday, 9 January 2027, 3:00 PM | `2027-01-09T15:00:00+06:00` | Ambarkhana, Sylhet, Bangladesh | `gallery-clothes.jpg` |
| 5 | Community Food Support Initiative | Food Distribution | Wednesday, 13 January 2027, 4:30 PM | `2027-01-13T16:30:00+06:00` | Tilagarh, Sylhet, Bangladesh | `gallery-food.jpg` |
| 6 | Youth Environmental Awareness Workshop | Awareness | Saturday, 16 January 2027, 11:00 AM | `2027-01-16T11:00:00+06:00` | Chouhatta, Sylhet, Bangladesh | `gallery-awareness.jpg` |
| 7 | Community Volunteer Orientation | Other | Sunday, 17 January 2027, 6:00 PM | `2027-01-17T18:00:00+06:00` | Subid Bazar, Sylhet, Bangladesh | `gallery-volunteering.jpg` |

UTC equivalents for reference: `02:30Z`, `03:00Z`, `04:30Z`, `09:00Z`, `10:30Z`, `05:00Z`, `12:00Z` on the same respective dates.

---

## 4. The seven demonstration events

### 1. Green Sylhet Tree Plantation Drive

- **Category:** `Plantation`
- **Bangladesh local date & time:** Sunday, 27 December 2026, 8:30 AM (Asia/Dhaka, UTC+06:00)
- **ISO datetime:** `2026-12-27T08:30:00+06:00`
- **Location:** Shahi Eidgah area, Sylhet, Bangladesh
- **Image URL:** `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/gallery-plantation.jpg`

**Description:**

> Join local volunteers for a morning of tree planting along a busy roadside in Sylhet. We will prepare planting pits, set young shade trees into the soil, and water them before the day warms up. Saplings, gloves, watering cans, and light refreshments will be available on site. Wear comfortable shoes and bring a reusable water bottle if you can. Volunteers of all ages are welcome, and no previous gardening experience is needed.

### 2. Surma Riverside Community Cleanup

- **Category:** `Cleanup`
- **Bangladesh local date & time:** Saturday, 2 January 2027, 9:00 AM (Asia/Dhaka, UTC+06:00)
- **ISO datetime:** `2027-01-02T09:00:00+06:00`
- **Location:** Kazir Bazar riverfront, Surma River, Sylhet
- **Image URL:** `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/gallery-cleanup.jpg`

**Description:**

> Help keep the Surma riverfront clean and welcoming for everyone. Volunteers will collect litter and plastic waste along the riverbank, sort recyclable material into separate bags, and record what we gather so the community can track progress. Gloves, collection bags, and drinking water will be provided. Please wear clothes you do not mind getting dusty and bring a reusable water bottle. Families and first-time volunteers are welcome to join for as long as they are able.

### 3. Community Essentials Donation Drive

- **Category:** `Donation`
- **Bangladesh local date & time:** Wednesday, 6 January 2027, 10:30 AM (Asia/Dhaka, UTC+06:00)
- **ISO datetime:** `2027-01-06T10:30:00+06:00`
- **Location:** Zindabazar, Sylhet, Bangladesh
- **Image URL:** `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/gallery-volunteering.jpg`

**Description:**

> Support neighbours by contributing essential household items for a community donation drive. Volunteers will welcome donors, check and sort donated items into family packs, and label boxes so they are easy to distribute. Items needed include soap, toothpaste, sanitary products, notebooks, pens, and clean towels. If you are helping to organise, please arrive a little early to set up the sorting tables. Donations gathered during the drive will be shared with community volunteers for local distribution.

### 4. Winter Clothes Sharing Day

- **Category:** `Clothes Distribution`
- **Bangladesh local date & time:** Saturday, 9 January 2027, 3:00 PM (Asia/Dhaka, UTC+06:00)
- **ISO datetime:** `2027-01-09T15:00:00+06:00`
- **Location:** Ambarkhana, Sylhet, Bangladesh
- **Image URL:** `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/gallery-clothes.jpg`

**Description:**

> Share warm winter clothing with families who need extra layers during the colder weeks. Volunteers will collect, sort, and pack clean jackets, sweaters, blankets, and socks by size before they are handed on to neighbours in Sylhet. Please bring gently used items that are washed and in good condition, or come along to help sort and pack. Small tables, bags, and cups of tea will be ready at the venue. Every pair of helping hands makes the morning feel warmer.

### 5. Community Food Support Initiative

- **Category:** `Food Distribution`
- **Bangladesh local date & time:** Wednesday, 13 January 2027, 4:30 PM (Asia/Dhaka, UTC+06:00)
- **ISO datetime:** `2027-01-13T16:30:00+06:00`
- **Location:** Tilagarh, Sylhet, Bangladesh
- **Image URL:** `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/gallery-food.jpg`

**Description:**

> Join a community food packing and distribution session for households facing a difficult stretch. Volunteers will check supplies, pack rice, lentils, oil, vegetables, and dry food into balanced family parcels, then help distribute parcels to nearby households with care and respect for privacy. Please wear comfortable clothing and bring a reusable water bottle. Those with experience handling food should let the coordinator know on arrival. We will work together in small teams and take breaks regularly.

### 6. Youth Environmental Awareness Workshop

- **Category:** `Awareness`
- **Bangladesh local date & time:** Saturday, 16 January 2027, 11:00 AM (Asia/Dhaka, UTC+06:00)
- **ISO datetime:** `2027-01-16T11:00:00+06:00`
- **Location:** Chouhatta, Sylhet, Bangladesh
- **Image URL:** `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/gallery-awareness.jpg`

**Description:**

> Join an interactive workshop on practical environmental care in everyday life. Participants will explore waste separation, water conservation, tree care, and how small changes at home, school, or work can help keep Sylhet cleaner and greener. The session includes short talks, group activities, and a planning exercise where teams design an action they can start in their own neighbourhood. Notebooks, worksheets, and drinking water will be provided. No prior knowledge is required, and questions are welcome throughout.

### 7. Community Volunteer Orientation

- **Category:** `Other`
- **Bangladesh local date & time:** Sunday, 17 January 2027, 6:00 PM (Asia/Dhaka, UTC+06:00)
- **ISO datetime:** `2027-01-17T18:00:00+06:00`
- **Location:** Subid Bazar, Sylhet, Bangladesh
- **Image URL:** `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example/images/community/gallery-volunteering.jpg`

**Description:**

> Learn how community volunteer activities are planned, run, and kept safe in Sylhet. This orientation introduces participants to event roles, team communication, respectful conduct, basic first aid reminders, and how to report concerns during an activity. Volunteers will meet the activity coordinators, walk through a simple event checklist, and take part in a short practice session. The session is useful for anyone who wants to host an event or join future activities with confidence. Light refreshments will be served, and no experience is needed.

---

## 5. Dataset validation results (preparation stage)

Validation of `docs/demo-events.json` against the actual backend `createEventSchema` and the requirements above:

- Seven request bodies present, each containing exactly the six accepted fields: `title`, `description`, `eventType`, `imageUrl`, `location`, `eventDate`.
- No creator metadata (`createdById`, `createdByEmail`, `createdByName`), timestamps, or database IDs in the JSON.
- Categories cover each supported value exactly once: `Cleanup`, `Plantation`, `Donation`, `Clothes Distribution`, `Food Distribution`, `Awareness`, `Other`.
- All titles are within 5–120 characters; all descriptions are within 20–3000 characters; all locations are within 3–180 characters.
- All `eventDate` values are valid ISO datetimes with `+06:00` offset, strictly in the future relative to 22 December 2026.
- All `imageUrl` values are valid HTTPS URLs using the required local asset filenames, but use the clearly marked placeholder origin `YOUR-DEPLOYED-FRONTEND-ORIGIN.example`. **Image loading is not verified until the real public frontend origin replaces the placeholder.** Do not insert until that replacement is complete.

---

## 6. Post-creation verification checklist (pending)

Not yet run — no records have been created. After the seven events are created through the application, verify and report:

- [ ] All seven records exist in the public Upcoming Events page with valid titles, categories, descriptions, locations, images, and future dates.
- [ ] Homepage displays the six nearest upcoming events.
- [ ] The seventh event is accessible through the Upcoming Events listing (and pagination if needed).
- [ ] Search and category filters return the expected events.
- [ ] Each event details page loads and shows the correct data.
- [ ] An authenticated user can join an event, and Joined Events reflects actual participation (no fake participants or counts were inserted).
- [ ] Manage Events lists the seven events under the actual creator account and shows correct creator metadata.
- [ ] All seven image URLs load successfully from the public frontend origin.
- [ ] All displayed dates are future dates in Asia/Dhaka time.
- [ ] The two pre-existing events remain untouched.

## 7. Remaining manual steps

1. Provide the actual public deployed frontend origin.
2. Replace `https://YOUR-DEPLOYED-FRONTEND-ORIGIN.example` in `docs/demo-events.json` and this document with that origin (no trailing slash).
3. Confirm the dates are still in the future; update them if insertion is delayed past any listed date.
4. Sign in with the intended creator account and publish the seven events through `/create-event` as described above.
5. Run the post-creation verification checklist and record the real results.
