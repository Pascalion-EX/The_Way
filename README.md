# The Way

A full-stack church service platform built for **The Way Service at Saint George Church**. The application centralizes service resources and church activities in one authenticated platform, including lessons, games, activities, chants, trips/camps, user profiles, email verification, role-based management, and an administrative dashboard.

Repository: https://github.com/pascalion-EX/The_Way

---

## Table of Contents

- [Overview](#overview)
- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Roles and Permissions](#roles-and-permissions)
- [Frontend Routes](#frontend-routes)
- [Backend API](#backend-api)
- [Data Models](#data-models)
- [Authentication Flow](#authentication-flow)
- [Environment Variables](#environment-variables)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [Production Deployment](#production-deployment)
- [Project Structure](#project-structure)
- [Security Notes](#security-notes)
- [Current Implementation Notes](#current-implementation-notes)
- [Recommended Next Steps](#recommended-next-steps)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**The Way** is a MERN-style web application designed to support a church service team and its members.

The system provides a common place for:

- Church lessons and educational material
- Service games and activities
- Church chants in multiple languages
- Trips, camps, outings, and participant applications
- User profiles and role-based access
- Email verification and password recovery
- Administrative user management

The project is divided into two applications:

- `frontend/` — React + Vite client
- `backend/` — Express + MongoDB API

The frontend communicates with the backend through REST endpoints and uses an HTTP-only JWT cookie for authentication.

---

## Main Features

### Authentication and Accounts

- User registration
- User login
- User logout
- JWT authentication stored in an HTTP-only cookie
- Protected frontend routes
- Email verification using a one-time password (OTP)
- Password reset using an emailed OTP
- User profile viewing and editing
- Role-based authorization

### Lessons

curriculum organize existing lessons into named trees with connected lesson nodes.
See [Curriculum API](backend/CURRICULA.md) for endpoints, validation, and examples.
Open **curriculum** from the navigation menu (`/curriculum`) to explore the tree.
Drag the background to pan, drag individual nodes to rearrange the view, and click
a lesson to open it. Zoom, fit, reset, and wiggle controls are above the tree;
wiggle respects reduced-motion preferences. Layout changes are temporary.
The curriculum navigation button is shown to `admin`, `pascal`, `pamela`, and
`servant` roles. These users can create curriculum, edit lesson connections, and
delete curriculum on this page. Deleting a curriculum preserves its lessons.
Selected curriculum are retained in the URL as `?curriculum=<id>`.

- View all lessons
- Search by title, name, or lesson body
- Filter by school/service year
- View individual lesson pages
- Create lessons
- Edit lessons
- Delete lessons
- Optional video and activity fields
- Creator information stored with each lesson

Create Lesson can import DOCX, PDF, HTML, or text into an editable title and
partitions. The image, name, and year are still required before saving.
See [lesson import behavior and API](backend/LESSON_IMPORT.md) for heading
detection, upload limits, and supported document formats.

### Games

- View service games
- View detailed game instructions
- Store required materials
- Store explanations/how-to-play instructions
- Optional video support
- Image support
- Create, update, and delete games for authorized roles
- Export a game as a PDF from the game viewer

### Activities

- Store service activities separately from games
- Materials list
- Activity explanation
- Image support
- Optional video support
- Create, read, update, and delete API operations

### Chants

- Store church chants by title and category
- Supported categories:
  - Praise
  - Worship
  - Kids
  - Mass
  - Tasbeha
  - Other
- Multilingual lyrics:
  - Arabic
  - Coptic
  - English
- Search chants by title
- Filter by category
- Favorite/unfavorite chants
- Filter to favorite chants only
- Audio link support
- Video/embed support
- Lyrics split into presentation slides using blank lines
- Previous/next slide navigation
- Keyboard arrow navigation
- Full-screen mode
- Projector mode
- Export selected chant language to PDF
- Authorized create, edit, and delete operations

### Prayer

Open **Prayer** from the navigation menu to search and read saved prayers.
The prayer viewer shares the chant viewer's language buttons, slide navigation,
arrow-key controls, fullscreen, and projector mode. Prayers support Arabic,
Coptic, and English slides. Each slide can contain text, an uploaded image, or
both. Existing prayers still split their text at blank lines until edited.

On **Add prayer** or **Edit prayer**, each slide has its own image picker. Add,
remove, or reorder slide cards; images move with their text. JPEG, PNG, and WebP
uploads up to 5 MB are supported, and saving waits for uploads to finish. Images
appear alongside the slide text in the viewer and projector mode. Empty slide
cards are skipped when saving.

Only `admin`, `pascal`, and `pamela` accounts can add, edit, or delete prayers.
Deletion is available on the prayer list and viewer, with a confirmation prompt.
These permissions are checked against current database roles for every change.
Other verified members, including servants, can read and present prayers.

### Trips and Camps

The trip system supports the following trip types:

- Camp
- Trip
- Outing
- Other

Features include:

- Create trips/camps
- List all trips/camps
- View details
- Update trips/camps through the API
- Delete trips/camps
- Assign one or more eligible years/classes
- Search by title, organizer/name, body, type, or year on the frontend
- Filter by year
- Sort by year ascending or descending
- Apply for a trip
- Withdraw an application
- Role-specific application forms
- Set a price per applicant in EGP (0 for a free trip) and upload a payment QR image
- Require parents to attach a payment screenshot when applying to paid trips
- Review applicants and private payment screenshots from the trip details page
- Notify trip applicants by email

Application types currently used by the controller are:

- `parent_for_child`
- `child_self`
- `servant`

### Year 1–3 Activities

The `/activities/year-1-3` page contains a monthly Wednesday schedule with Date
and Day activity columns. The server generates every Wednesday for the selected
month and uses Cairo time for the current month. The page follows the current
month automatically and also supports browsing past and future months. Saved
activities remain attached to their dates in MongoDB. Access to the page and its
read/write API is limited to verified servants assigned to classes 1–3, plus
admin, Pascal, and Pamela users regardless of class. These users can edit and
clear activities. The navigation menu and Activities page show the schedule
link only to eligible users.

The API uses `GET /api/activities/year-1-3/schedule?month=YYYY-MM` (the month is
optional) and `PUT /api/activities/year-1-3/schedule/:date` with an `activity`
string. Both endpoints enforce the role and class restriction; writes also
require a valid Wednesday date.

### Admin Dashboard

Authorized administrators can:

- View total user count
- View total lesson count from the API
- View counts by role
- View registered users
- Filter users by role and class, separately or together
- See account verification status
- See user class/year information
- Delete users
- Prevent self-deletion at the backend level

Accounts with the `pascal` or `pamela` role cannot be deleted, including accounts
that also hold other roles. Only Pascal and Pamela users can assign either of
these roles or change the roles of an account that already holds one. They can
edit their own roles and each other's roles. The API and admin dashboard enforce
these permissions.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| Vite 7 | Development server and frontend build tool |
| React Router DOM | Client-side routing |
| Tailwind CSS 4 | Styling |
| Axios | HTTP/API communication |
| React Toastify | Notifications |
| Lucide React | Icons |
| Radix UI / shadcn dependencies | UI building blocks |
| jsPDF | Client-side PDF generation |
| html2pdf.js | HTML/PDF generation support |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API server |
| MongoDB | Database |
| Mongoose 9 | MongoDB ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT creation and validation |
| cookie-parser | Reading authentication cookies |
| CORS | Cross-origin request configuration |
| Nodemailer | Email/OTP delivery |
| dotenv | Environment configuration |
| Node.js watch mode | Development server restart |

---

## Architecture

```text
Browser
   |
   | HTTPS / REST requests
   v
React + Vite Frontend
   |
   | Axios with credentials
   v
Express REST API
   |
   +--> JWT Cookie Authentication
   |
   +--> Controllers
   |      |
   |      +--> Role checks
   |      +--> Business logic
   |      +--> Nodemailer
   |
   v
Mongoose
   |
   v
MongoDB
```

### Authentication Architecture

The application uses a cookie named `token`.

The backend signs a JWT containing the user's MongoDB ID:

```text
JWT payload
└── id: <MongoDB user id>
```

The `userAuth` middleware:

1. Reads `req.cookies.token`.
2. Verifies it with `JWT_SECRET`.
3. Extracts the user ID.
4. Stores the ID in `req.userId`.
5. Continues to the protected controller.

The JWT currently expires after **2 days**.

Registration and login issue the JWT in an `HttpOnly; Secure` cookie with a
two-day lifetime and `Path=/`. Logout clears it using the same cookie settings.
`HttpOnly` prevents JavaScript from reading the token; `Secure` restricts cookie
transmission to HTTPS (browsers make an exception for localhost).
See [MDN's cookie attribute documentation](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#attributes).

HTTPS-only cookies are enabled by default. For local development over plain HTTP,
you can set `AUTH_COOKIE_SECURE=false` in `backend/.env`. This override is ignored
when `NODE_ENV=production`. Production uses `SameSite=Lax` for the same-origin
frontend/API deployment; other environments use `SameSite=Strict`.

---

## Roles and Permissions

The user schema currently supports these role values:

```text
pascal
admin
servant
parent
pamela
unAssigned
```

New users start with the `unAssigned` role. Role assignments use an array with
exactly one role. When editing a legacy account with multiple roles, choose the
role to keep before saving.

### Intended Backend Permissions

| Feature | Roles |
|---|---|
| View authenticated content | Any logged-in user |
| Admin dashboard | `admin`, `pamela`, `pascal` |
| Delete users | `admin`, `pamela`, `pascal` |
| Manage lessons | `pascal`, `admin`, `servant`, `pamela` |
| Manage games | `admin`, `servant`, `pascal`, `pamela` |
| Manage chants | `admin`, `servant`, `pascal`, `pamela` |
| Add/edit/delete prayers | `admin`, `pascal`, `pamela` |
| Read/present prayers | Any verified account |
| Manage activities | `admin`, `servant`, `pascal`, `pamela` intended |
| Read/manage child profiles | `pascal`, `pamela` only |
| Read/manage attendance | `admin`, `servant`, `pascal`, `pamela` |
| Publish/broadcast/clear/delete shared notifications | `admin`, `servant`, `pascal`, `pamela` |
| Read own notifications and mark them seen | Any verified account |
| Create/manage trips | `admin`, `servant`, `pascal`, `pamela` intended by backend |
| Apply to trips | `parent`, `admin`, `servant`, `pascal` |
| View private trip applicant rosters | `admin`, `servant`, `pascal`, `pamela` |
| Notify trip applicants | `admin`, `servant`, `pascal` |

> See [Current Implementation Notes](#current-implementation-notes) for permission inconsistencies currently present between some frontend and backend checks.

---

## Frontend Routes

### Public Routes

| Route | Page | Description |
|---|---|---|
| `/login` | `Login.jsx` | Login and registration |
| `/email-verify` | `EmailVerify.jsx` | Verify account using OTP |
| `/reset-password` | `ResetPassword.jsx` | Password reset flow |

### Protected Routes

All routes below are wrapped in `ProtectedRoute` and require a valid authentication cookie.

| Route | Page | Description |
|---|---|---|
| `/` | `Home.jsx` | Main home page |
| `/info` | `Info.jsx` | Service information |
| `/profile` | `Profile.jsx` | User profile |
| `/admin` | `Admin.jsx` | Admin dashboard |
| `/lessons` | `Lessons.jsx` | Lessons list/search |
| `/lessons/:id` | `LessonViewer.jsx` | Lesson details |
| `/lessons/:id/edit` | `EditLesson.jsx` | Edit lesson |
| `/create-lesson` | `CreateLesson.jsx` | Create lesson |
| `/camps` | `Camps.jsx` | Trips and camps |
| `/camps/:id` | `CampDetails.jsx` | Trip/camp details |
| `/create-camp` | `Createcamp.jsx` | Create trip/camp |
| `/games` | `Games.jsx` | Games list |
| `/games/view` | `GamesViewer.jsx` | Game viewer |
| `/create-game` | `Creategame.jsx` | Create game |
| `/activities` | `Activities.jsx` | Activities list |
| `/chants` | `Chants.jsx` | Chants list/search |
| `/chants/:id` | `ChantViewer.jsx` | Chant viewer/presenter |
| `/create-chant` | `CreateChant.jsx` | Create chant |
| `/edit-chant/:id` | `EditChant.jsx` | Edit chant |
| `/prayer` | `Prayer.jsx` | Prayer list/search |
| `/prayer/:id` | `ChantViewer.jsx` | Shared prayer viewer/presenter |
| `/prayer/new` | `PrayerEditor.jsx` | Add prayer (admin, Pascal, Pamela) |
| `/prayer/:id/edit` | `PrayerEditor.jsx` | Edit prayer (admin, Pascal, Pamela) |

Unknown frontend routes are redirected to `/`.

---

## Backend API

Default development backend URL:

```text
http://localhost:4000
```

Most non-authentication endpoints use the `userAuth` middleware and require the JWT cookie.

### Health Check

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/` | No | Confirms that the API is running |

### Authentication API

Base path: `/api/auth`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/register` | No | Create account and issue JWT cookie |
| POST | `/login` | No | Authenticate user and issue JWT cookie |
| GET | `/check-auth` | Yes | Confirm authenticated user ID |
| POST | `/logout` | No middleware | Clear authentication cookie |
| POST | `/send-verify-otp` | Yes | Email account verification OTP |
| POST | `/verify-account` | Yes | Verify account OTP |
| GET | `/is-auth` | Yes | Check if current cookie is valid |
| POST | `/send-reset-otp` | No | Email password reset OTP |
| POST | `/reset-password` | No | Reset password using OTP |

The login page restores the current session before showing its form and
redirects signed-in users to the home page (or email verification when needed).
Login and registration requests with a valid active session return HTTP 409
with `ALREADY_AUTHENTICATED`; log out before changing accounts. Expired or
revoked cookies do not prevent a fresh sign-in. The existing persistent
sign-in cookie lasts up to two days.

#### Register Body

```json
{
  "name": "User Name",
  "email": "user@example.com",
  "password": "a unique account passphrase",
  "phone": "01234567890",
  "role": "parent",
  "acceptedTerms": true,
  "termsVersion": "2026-11-03"
}
```

Registration requires explicit acceptance of the current public
[`/terms-of-service`](https://theway-service.com/terms-of-service) page.
The API rejects missing or non-boolean acceptance and missing or stale versions
before creating an account. It records `termsAcceptedAt` using the server clock
and `termsVersion` with the new user. Existing accounts are not marked as having
accepted these terms and can continue to log in. Update
[`shared/termsOfService.mjs`](shared/termsOfService.mjs) and the page together when
the sign-up terms change; deploy matching frontend and backend versions.

#### Login Body

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

#### Verify Account Body

```json
{
  "otp": "123456"
}
```

#### Reset Password Body

```json
{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "new-password"
}
```

### User API

Base path: `/api/user`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/data` | Yes | Return current user's profile data |
| PUT | `/update-profile` | Yes | Update profile fields |

Supported profile update fields currently include:

```json
{
  "name": "Name",
  "email": "email@example.com",
  "phone": "01234567890",
  "class": 5,
  "emailUpdatesEnabled": true
}
```

Users can disable optional welcome and trip-update emails in their profile or
through the unsubscribe link in account emails. Verification, password-reset,
and security emails continue. The public `GET /api/email/unsubscribe?token=...`
link opens a confirmation page; submitting its form saves the opt-out without
requiring login. See [email subscription behavior](backend/services/EMAIL_QUEUE.md#email-subscriptions).

### Admin API

Base path: `/api/admin`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/dashboard` | Yes + admin-role check | User list and statistics |
| DELETE | `/users/:id` | Yes + admin-role check | Delete a user |

### Lessons API

Base path: `/api/lessons`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/` | Yes | List lessons |
| GET | `/:lessonId` | Yes | Get lesson by ID |
| POST | `/` | Yes + role check | Create lesson |
| POST | `/import` | Verified lesson creator | Convert a document into an editable draft |
| PUT | `/:lessonid` | Yes + role check | Update lesson |
| DELETE | `/:lessonId` | Yes + role check | Delete lesson |

Supported GET query parameters:

```text
search=<text>
year=<number>
```

Lesson create/update payload:

```json
{
  "title": "Lesson Title",
  "name": "Lesson Name",
  "body": "Lesson content",
  "image": "https://example.com/image.jpg",
  "year": 5,
  "video": "https://example.com/video",
  "activity": "Optional activity text"
}
```

### Camps and Trips API

Base path: `/api/camps`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/` | Yes + role check | Create trip/camp |
| GET | `/` | Yes | List trips/camps |
| GET | `/:id` | Yes | Get trip/camp by ID |
| GET | `/:id/applicants` | Verified staff | Read private applicant roster |
| GET | `/:id/applicants/:applicantId/payment` | Verified staff | View a private payment screenshot |
| PUT | `/:id` | Yes + role check | Update trip/camp |
| DELETE | `/:id` | Yes + role check | Delete trip/camp |
| POST | `/:id/apply` | Yes + role check | Apply to trip/camp |
| DELETE | `/:id/apply` | Yes | Withdraw application |
| POST | `/:id/notify` | Yes + role check | Email applicants |

List, detail, create, update, apply, and withdraw responses return a camp summary
with `applicantCount` and viewer-specific `hasApplied`. They omit applicant
records and creator contact details. The separate applicants endpoint requires
current database-backed staff permissions and returns application details,
user name/email/role, and protected payment screenshot URLs. Camp responses use
`Cache-Control: private, no-store`.

Create/update accepts `price` (a non-negative EGP amount with up to two decimal
places) and `paymentQrImage` (an image URL from `/api/uploads/images`). Paid
trips require a payment QR image. Existing trips default to free until staff set
their price using **Manage payment settings** on the details page.

Applications accept `multipart/form-data` with the existing application fields
and a `paymentScreenshot` file. Parent applications to paid trips require a
screenshot; servant and free-trip applications can still use JSON. Screenshots
must be still JPEG, PNG, or WebP images of at most 5 MB and 20 megapixels. They
are validated, resized, stripped of metadata, and stored as WebP in a separate
MongoDB collection. Staff can review them under **Applicants and payments**.
Withdrawing an application or deleting its camp also removes its screenshots.

Typical trip/camp data:

```json
{
  "title": "Summer Camp",
  "name": "Service Team",
  "body": "Camp description",
  "TripType": "Camp",
  "image": "https://example.com/image.jpg",
  "price": 1500,
  "paymentQrImage": "/uploads/<64-character-image-hash>.webp",
  "years": [4, 5, 6]
}
```

Application payloads vary by application type.

Parent applying for a child:

```json
{
  "applicationType": "parent_for_child",
  "childName": "Child Name",
  "childYear": 5,
  "parentPhone": "01234567890",
  "notes": "Optional notes"
}
```

Child applying for themselves:

```json
{
  "applicationType": "child_self",
  "childName": "Child Name",
  "childYear": 5,
  "parentPhone": "01234567890",
  "notes": "Optional notes"
}
```

Servant application:

```json
{
  "applicationType": "servant",
  "servantName": "Servant Name",
  "servantRole": "Service Role",
  "parentPhone": "01234567890",
  "notes": "Optional notes"
}
```

Applicant notification payload:

```json
{
  "subject": "Trip Update",
  "message": "Message sent to applicants"
}
```

### Event Updates API

`PUT /api/events/:id` requires a verified `admin`, `servant`, `pascal`, or `pamela`
account. It accepts partial edits to `title`, `description`, `eventType`,
`startDate`, `endDate`, `allDay`, `location`, and `years`. Author/calendar metadata,
MongoDB operators, dotted/prototype keys, unknown fields, and invalid values are
rejected in full with HTTP 400. Server-owned timestamps remain automatic.
Concurrent date changes return HTTP 409 for the client to reload and retry.
See [the event update remediation](security-review/EVENT_UPDATE_REMEDIATION.md)
for field limits, date formats, and regression coverage.

### Games API

Base path: `/api/games`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/create` | Yes + role check | Create game |
| GET | `/` | Yes | List games |
| GET | `/:id` | Yes | Get game by ID |
| PUT | `/:id` | Yes + role check | Update game |
| DELETE | `/:id` | Yes + role check | Delete game |

Game payload:

```json
{
  "name": "Game Name",
  "materials": "Required materials",
  "explanation": "How the game works",
  "image": "https://example.com/image.jpg",
  "video": "https://example.com/video"
}
```

### Chants API

Base path: `/api/chants`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/` | Yes | List/search chants |
| GET | `/:id` | Yes | Get chant by ID |
| POST | `/create` | Yes + role check | Create chant |
| PUT | `/:id` | Yes + role check | Update chant |
| DELETE | `/:id` | Yes + role check | Delete chant |
| PATCH | `/:id/favorite` | Yes | Toggle current user's favorite |

Supported GET query parameters used by the frontend:

```text
search=<title text>
category=<Praise|Worship|Kids|Mass|Tasbeha|Other>
favoriteOnly=true
```

Chant payload:

```json
{
  "title": "Chant Title",
  "category": "Praise",
  "image": "https://example.com/image.jpg",
  "audio": "https://example.com/audio",
  "video": "https://example.com/video",
  "lyrics": {
    "arabic": "Arabic lyrics",
    "coptic": "Coptic lyrics",
    "english": "English lyrics"
  }
}
```

At least one lyrics language is required by the controller.

### Prayers API

Base path: `/api/prayers`. All routes require a verified authenticated account.

| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| GET | `/` | Verified account | List prayer titles; supports `search` and `page` |
| GET | `/:id` | Verified account | Read prayer text |
| POST | `/` | Admin, Pascal, Pamela | Add prayer |
| PUT | `/:id` | Admin, Pascal, Pamela | Save prayer changes |
| DELETE | `/:id` | Admin, Pascal, Pamela | Delete prayer |

Create and update accept a `title` (1–120 characters) and `slides`, grouped by
`arabic`, `coptic`, and `english`. Each language contains an ordered array of
`{ "text": "Slide text", "image": "/uploads/<image-hash>.webp" }` entries.
Text or image can be omitted from a slide, but at least one must be present.
Image URLs must come from the existing image upload endpoint. At least one
language must contain a slide. Each card stays one slide even if its text has
blank lines.

Legacy `text` payloads with language strings are still accepted and split at
blank lines into slides without images. Text is also derived from structured
slides for older clients. The submitted JSON is limited to 80 KB; image files
are uploaded separately. Omitted languages are cleared on update. Author
metadata is stored by the server and excluded from API responses. Lists contain
only titles and IDs; details include slides, text, and timestamps.

### Activities API

Base path: `/api/activities`

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/` | Yes + intended role check | Create activity |
| GET | `/` | Yes | List activities |
| GET | `/:id` | Yes | Get activity by ID |
| PUT | `/:id` | Yes + intended role check | Update activity |
| DELETE | `/:id` | Yes + intended role check | Delete activity |

Activity payload:

```json
{
  "name": "Activity Name",
  "materials": "Required materials",
  "explanation": "Activity instructions",
  "image": "https://example.com/image.jpg",
  "video": "https://example.com/video"
}
```

---

## Data Models

### User

```text
name                 String, required
email                String, required, unique
password             String, required, hashed before storage by controller
verifyOtp             String
verifyOtpExpireAt     Number
isAccountVerified     Boolean
resetOtp              String
resetOtpExpireAt      Number
class                 Number
phone                 String
role                  String[]
```

Default role:

```text
unAssined
```

### Lesson

```text
title       String, required
name        String, required
body        String, required
image       String, required
video       String, optional
activity    String, optional
year        Number, required
createdBy   ObjectId -> user
createdAt   Date
updatedAt   Date
```

### Camp / Trip

Core fields:

```text
title       String, required
name        String, required
body        String, required
TripType    Camp | Trip | Outing | Other
image       String
price       Number, non-negative EGP amount, defaults to 0
paymentQrImage String, uploaded QR image URL
years       Number[]
createdBy   ObjectId -> user
applicants  Array
createdAt   Date
updatedAt   Date
```

The controller currently works with richer applicant fields including:

```text
user
applicationType
childName
childYear
parentPhone
servantName
servantRole
notes
appliedAt
```

See the schema warning in [Current Implementation Notes](#current-implementation-notes).

### Game

```text
name          String, required
materials     String, required
explanation   String, required
image         String, required
video         String, optional
createdBy     ObjectId -> user
createdAt     Date
updatedAt     Date
```

### Chant

```text
title               String, required
category            Praise | Worship | Kids | Mass | Tasbeha | Other
image               String
audio               String
video               String
lyrics.arabic       String
lyrics.coptic       String
lyrics.english      String
favorites           ObjectId[] -> user
createdBy           ObjectId -> user
createdAt           Date
updatedAt           Date
```

### Prayer model

```text
title          String, required, maximum 120 characters
text.arabic    String
text.coptic    String
text.english   String
slides.arabic  Array of { text, image }
slides.coptic  Array of { text, image }
slides.english Array of { text, image }
createdBy      ObjectId -> user
updatedBy      ObjectId -> user
createdAt      Date
updatedAt      Date
```

### Activity

```text
name          String, required
materials     String, required
explanation   String, required
image         String, required
video         String, optional
createdBy     ObjectId -> user
createdAt     Date
updatedAt     Date
```

---

## Authentication Flow

### Registration

```text
User submits name/email/password
        |
        v
Backend checks existing email
        |
        v
Password hashed with bcrypt
        |
        v
User saved in MongoDB
        |
        v
JWT generated
        |
        v
HTTP-only cookie returned
        |
        v
Welcome email sent
```

### Login

```text
Email/password submitted
        |
        v
Email normalized and validated
        |
        v
User loaded from MongoDB
        |
        v
bcrypt compares password hash
        |
        v
JWT generated for 2 days
        |
        v
HTTP-only token cookie returned
```

### Email Verification

```text
Authenticated user requests OTP
        |
        v
6-digit OTP generated
        |
        v
OTP + expiration saved to user
        |
        v
OTP emailed through Nodemailer
        |
        v
User submits OTP
        |
        v
Account marked verified
```

Verification OTPs expire after **10 minutes** and allow at most **five attempts**.
Attempt reservation and successful consumption use atomic database updates.

### Password Reset

```text
User submits email
        |
        v
Reset OTP generated and emailed
        |
        v
User submits email + OTP + new password
        |
        v
OTP validated
        |
        v
New password hashed and stored
```

Reset OTPs expire after **10 minutes** and allow at most **five attempts**.
Successful password replacement consumes the code atomically, preventing replay.
Verification and reset request/submission routes share MongoDB-backed rate limits:
100 requests per IP and 15 per verification account or recovery email in each
15-minute window. These limits apply across backend workers and survive restarts.

---


## Installation

### Prerequisites

Install:

- Node.js 20.19.0 or newer
- npm
- MongoDB or MongoDB Atlas
- An SMTP/Gmail account for verification and reset emails

### 1. Clone the Repository

```bash
git clone https://github.com/pascalion-EX/The_Way.git
cd The_Way
```

### 2. Install Root Dependencies

```bash
npm install
```

The root contains `concurrently` for development scripts. PDF dependencies are
declared in the frontend package that imports them.

After installing the frontend dependencies, run the CLS checks from the repository root.
They test the production build in Chromium at desktop and mobile sizes with delayed API and image responses.

```bash
npm exec --prefix frontend -- playwright install chromium --only-shell
npm run test:cls
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 5. Configure Environment Variables

Create:

```text
backend/.env
frontend/.env
```

Use the variables shown in the [Environment Variables](#environment-variables) section.

---

## Running the Project

The most reliable current development method is to run frontend and backend separately.

### Terminal 1 — Backend

```bash
cd backend
npm run server
```

Backend:

```text
http://localhost:4000
```

### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

Frontend normally starts at:

```text
http://localhost:5173
```

### Root Development Script

The root package defines:

```bash
npm run dev
```

which is intended to run both applications with `concurrently`.

`concurrently` is declared in the root development dependencies. Include development
dependencies when installing packages to use the root development scripts.

Then:

```bash
npm run dev
```

---

## Production Deployment

For the `leader` → `servant` rename, follow the coordinated
[servant role migration plan](deployment/SERVANT_ROLE_MIGRATION.md) before
releasing the new images. It includes a read-only preview, the user/notification/
trip data migration, verification, and rollback.

Follow the [step-by-step VPS deployment guide](DEPLOYMENT.md) to configure
GitHub Actions testing and publishing to GitHub Container Registry (GHCR),
then manually pull and start a selected release on Contabo. The guide includes
the publishing workflow and production Compose override to add before deployment.

To build both application images locally without a domain or runtime secrets:

```bash
npm run deploy:build
```

This uses [`compose.build.yaml`](compose.build.yaml) for an optional local build
check and does not start containers. Production images are built by GitHub
Actions and pushed to GHCR. The VPS downloads those published images; local
Docker images are not included in a Git push.

[`compose.yaml`](compose.yaml) runs MongoDB, two API processes, a dedicated email
worker, an internal Caddy frontend, and Traefik for public HTTPS and API load
balancing on one VPS. It creates the application database
user on a fresh volume and creates indexes before starting the APIs. Image
file pickers replace image-link inputs; uploaded images persist in a shared
`uploads_data` volume and are served by Caddy. Local development uses `uploads/`. To start
the deployment after completing the guide's workflow, registry override,
production `.env`, and registry-login setup, run from the VPS repository root:

```bash
sudo docker compose config --quiet
sudo docker compose pull
sudo docker compose up -d --no-build --pull never --wait --wait-timeout 300
```

For automatic delivery after the first successful deployment, enable
[Watchtower with GitHub Actions](deployment/WATCHTOWER.md). The workflow promotes
tested images to `production`; Watchtower updates both API containers, the worker, and both frontend
replicas while preserving persistent volumes.

See the [Compose guide](DOCKER.md) for environment variables, health checks,
backups, and recovery. Compose injects credentials at runtime, and
[`backend/config/secrets.js`](backend/config/secrets.js) reads them through
`process.env`. The root `.env` is ignored by Git and excluded from Docker builds.
The [backend](backend/DOCKER.md) and [frontend](frontend/DOCKER.md) guides also
cover standalone image builds.

## Project Structure

```text
The_Way/
├── README.md
├── package.json
├── package-lock.json
│
├── shared/
│   └── authValidation.mjs
│
├── backend/
│   ├── config/
│   │   ├── mongodb.js
│   │   └── nodemailer.js
│   │
│   ├── controllers/
│   │   ├── activitiesController.js
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── campController.js
│   │   ├── chantController.js
│   │   ├── gameController.js
│   │   ├── lessonController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   └── userAuth.js
│   │
│   ├── models/
│   │   ├── activitiesModel.js
│   │   ├── campsModel.js
│   │   ├── chantModel.js
│   │   ├── gamesModel.js
│   │   ├── lessonModel.js
│   │   └── userModel.js
│   │
│   ├── routes/
│   │   ├── activitiesRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── campRoutes.js
│   │   ├── chantRoutes.js
│   │   ├── gameRoutes.js
│   │   ├── lessonRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── Components/
    │   │   ├── Header.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── Waves.jsx
    │   │   ├── chantCard.jsx
    │   │   └── cusbutton.jsx
    │   │
    │   ├── Context/
    │   │   └── AppContext.jsx
    │   │
    │   ├── Pages/
    │   │   ├── Activities.jsx
    │   │   ├── Admin.jsx
    │   │   ├── CampDetails.jsx
    │   │   ├── Camps.jsx
    │   │   ├── ChantViewer.jsx
    │   │   ├── Chants.jsx
    │   │   ├── CreateChant.jsx
    │   │   ├── CreateLesson.jsx
    │   │   ├── Createcamp.jsx
    │   │   ├── Creategame.jsx
    │   │   ├── EditChant.jsx
    │   │   ├── EditLesson.jsx
    │   │   ├── EmailVerify.jsx
    │   │   ├── Games.jsx
    │   │   ├── GamesViewer.jsx
    │   │   ├── Home.jsx
    │   │   ├── Info.jsx
    │   │   ├── LessonViewer.jsx
    │   │   ├── Lessons.jsx
    │   │   ├── Login.jsx
    │   │   ├── Profile.jsx
    │   │   └── ResetPassword.jsx
    │   │
    │   ├── assets/
    │   ├── components/ui/
    │   ├── lib/
    │   ├── utils/
    │   │   └── axios.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    │
    ├── package.json
    └── vite.config.js
```

---

## Security Notes

### Existing Security Measures

The current project already includes several useful security practices:

- Password hashing with bcrypt
- HTTP-only authentication cookies
- JWT expiration
- Secure cookies by default, with a non-production HTTP development override
- Authentication middleware
- Server-side role checks for major protected operations
- Staff-only child profiles, attendance, and shared notification management
- Camp summaries omit rosters; applicant contact details require the separate staff-only endpoint
- Event updates enforce typed editable fields and preserve server-owned author/calendar metadata
- Ten-minute OTP expiry, five-attempt budgets, and atomic one-time consumption
- Shared database-backed IP, account, and global limits for login, registration, and OTP operations
- Shared recipient/IP/global email quotas and single-mailbox validation
- Shared registration/reset password policy: at least 12 characters, common-password screening, and an explicit bcrypt byte limit
- Generic invalid-login response to reduce account enumeration during login
- Mongoose `sanitizeFilter` / `strictQuery` usage in parts of the backend
- Sensitive user fields excluded from admin dashboard queries

Authentication thresholds, response behavior, and trusted-proxy deployment notes
are documented in [the authentication abuse remediation](security-review/AUTH_ABUSE_REMEDIATION.md).
Password/mailbox rules and legacy-account behavior are documented in
[the validation remediation](security-review/AUTH_VALIDATION_REMEDIATION.md).
Camp response fields and roster permissions are documented in
[the camp privacy remediation](security-review/CAMP_PRIVACY_REMEDIATION.md).

### Important Repository Security Issue

Environment files and installed `node_modules` directories are excluded from Git.
Install dependencies from the committed lockfiles; do not commit credentials or
installed package folders. The security remediation removed previously tracked
root/backend dependency folders from the index while preserving local files.

Recommended `.gitignore` entries:

```gitignore
# dependencies
node_modules/
backend/node_modules/
frontend/node_modules/

# environment variables
.env
.env.*
backend/.env
frontend/.env

# frontend build
frontend/dist/

# logs
*.log
npm-debug.log*
```

If any real database password, JWT secret, SMTP password, API key, or other credential has ever been committed to Git, assume that credential is exposed and **rotate it immediately**. Removing the file from the latest commit is not enough because old commits may still contain it.

### Additional Production Security Recommendations

- Configure trusted proxy addresses for deployed IP limits and monitor authentication/email quota usage.
- Add request validation with a schema validator such as Zod, Joi, or express-validator.
- Add request body size limits.
- Add Helmet security headers.
- Add CSRF protection or an equivalent strategy when using cross-site cookies.
- Keep CORS origins in environment configuration.
- Do not expose MongoDB directly to the public internet unless explicitly required and secured.
- Use a strong random `JWT_SECRET`.
- Use a Gmail App Password or dedicated SMTP provider rather than an account password.
- Add centralized error handling instead of returning raw database error messages in production.
- Add audit logging for destructive admin actions.
- Add automated backups.
- Add automated tests for authorization rules.

---

## Current Implementation Notes

These notes describe the repository as it currently exists and are useful before further development or deployment.

### 1. Environment Files Are Local

Backend and frontend `.env` files are local and ignored by Git. The security review
found no `.env` filenames in locally reachable history; credentials must still be
managed separately from source control.

### 2. Dependencies Are Recreated from Lockfiles

The previously tracked root/backend dependency folders have been removed from the
Git index. Use `npm ci` in the root, backend, and frontend directories to recreate
the versions captured by each lockfile.

### 3. Development CORS Is Hard-Coded

`backend/server.js` currently allows only:

```text
http://localhost:5173
```

Production origins must be added or loaded from environment configuration before deployment.

### 4. Root `concurrently` Dependency

The root `package.json` declares `concurrently` in development dependencies.

### 5. Camp Applications

The camp schema retains application details and references private payment
screenshots. Older applications containing only `user` and `appliedAt` remain
valid. Details already discarded by the former duplicate schema definition
cannot be recovered.

### 6. Activity Authorization Middleware Mismatch

`userAuth.js` currently assigns:

```js
req.userId = decodedToken.id;
```

The activity controller's permission helper currently checks `req.user` in several operations. Unless `req.user` is populated elsewhere, management operations may fail their role check. The controller should load the user from `req.userId` or the authentication middleware should consistently populate the user object.

### 7. `pamela` Role Case Normalization

Some controllers normalize roles to lowercase while their allowed-role arrays contain `"pamela"` with a capital `P`.

For example, a normalized value of:

```text
pamela
```

will not equal:

```text
pamela
```

Role values and permission checks should use one consistent case everywhere.

### 8. Frontend / Backend Role Differences

Some backend controllers allow `pamela`, while some frontend pages only show management actions for:

```text
admin
servant
pascal
```

This can cause a role to be authorized by the API but not shown the corresponding UI control.

### 9. User ID Is Not Returned by `/api/user/data`

The current user-data response includes:

```text
name
isAccountVerified
role
email
phone
class
```

but not `_id`/`id`. Some frontend logic attempts to detect the current user ID for trip application state and admin UI behavior. Returning a safe user ID may simplify these checks.

### 10. Lesson Route Parameter Naming Is Inconsistent

Most lesson routes use:

```text
:lessonId
```

while the update route uses:

```text
:lessonid
```

The controller currently matches the lowercase form for updates, so it can work, but consistent naming is recommended.

### 11. PDF Dependencies Are Split Across Packages

`jspdf` and `html2pdf.js` are currently root dependencies while PDF functionality is implemented inside frontend source files. Moving frontend-only dependencies into `frontend/package.json` would make the frontend package more self-contained.

---

## Recommended Next Steps

### Backend Improvements

- Add a centralized error middleware.
- Add validation schemas for all request bodies.
- Add pagination for lessons, games, chants, activities, camps, and admin users.
- Monitor and tune the authentication/email limits against legitimate traffic.
- Add Helmet.
- Add API tests.
- Add authorization middleware such as `requireRole(...)` instead of repeating role checks in controllers.
- Add consistent HTTP response shapes and status codes.
- Add refresh-token/session strategy if longer sessions are required.

### Frontend Improvements

- Centralize role checks in one utility or hook.
- Add route-level role guards for create/edit/admin pages.
- Add loading skeletons.
- Add empty/error states consistently.
- Move all API calls to reusable service modules.
- Add form validation.
- Add automated component and integration tests.
- Add a dedicated route such as `/games/:id` for shareable game URLs instead of relying only on navigation state.

### DevOps Improvements

- Add GitHub Actions for linting and tests.
- Add Docker Compose for local development.
- Validate the supplied production Compose deployment and HTTPS on the VPS.
- Schedule the supplied MongoDB backups and test restoration off the VPS.
- Add weekly off-site backups for uploaded assets if local file storage is introduced.
- Connect resource/uptime alerts to the supplied structured request/runtime logs.

---

## Contributing

A suggested workflow:

```bash
# create a feature branch
git checkout -b feature/feature-name

# make changes

git add .
git commit -m "Add feature description"

git push origin feature/feature-name
```

Then open a pull request into `main`.

Recommended commit prefixes:

```text
feat: new feature
fix: bug fix
docs: documentation
refactor: code restructuring
style: UI/styling change
test: tests
chore: maintenance
```

---


## Maintainer Note

This README documents the current repository structure and implementation. Keep it updated whenever you add:

- New roles
- New API routes
- New MongoDB models or fields
- New frontend pages
- New environment variables
- New deployment requirements
- New authentication or authorization behavior

A README is most useful when it remains part of the development process rather than being updated only at release time.
