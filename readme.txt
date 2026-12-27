# Brush Guru — customer account frontend integration

## Included
- `index.html` and `contact.html`: copies of your supplied pages with a **My Account** navigation link added.
- `account.html`: sign-in, create-account and customer dashboard interface.
- `css/account.css`: account/dashboard styles using your existing sky-blue, white, Playfair Display and Inter design system.
- `js/account.js`: frontend logic prepared for the Express API.

## Install into your existing project
1. Back up your current project.
2. Copy the included `account.html` into your project root.
3. Copy `css/account.css` into your existing `css` folder.
4. Copy `js/account.js` into your existing `js` folder.
5. Replace your current `index.html` and `contact.html` with the included versions, or manually copy the new `account.html` navigation link into your current navbar.
6. Keep your existing `css/style.css` and `js/main.js` unchanged for now.

## Important: frontend stage only
The account forms are wired to these future API routes:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/bookings/my`

Those routes do not exist yet, so registration/login and live customer data will not work until we build the Node.js/Express/MySQL backend. This package deliberately does **not** save passwords or pretend that browser-only login is secure.

## Booking policy
This starter keeps the public booking flow available to guests. In the backend phase, we can associate a booking with the signed-in customer when a session exists, while still accepting guest bookings.

## Before deployment
Your existing `main.js` is shared by `index.html` and `contact.html`; it contains a few page-specific element lookups that should be guarded before the next release. We'll safely correct those when integrating the booking API. Also confirm the official business phone number and email before publishing them.
# Now the backend is in progress now
#After need to start with the api endpoints
