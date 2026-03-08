# Women’s Skill Swap Platform (MVP)

A clean, cute web platform for women to **offer skills**, **discover skills**, and **request to learn** from each other. This MVP is a fully client-side app using HTML, CSS, and vanilla JavaScript with `localStorage` for data.

## Features

- **Landing / Hero**: Tagline, CTAs for “Offer a Skill” and “Discover Skills”.
- **Skill Dashboard**:
  - Grid of skill cards with category emoji, mentor name, description, and contact tag.
  - **Search** by keyword and **filter** by category.
  - **Sort** by recently added or skill name.
- **Offer a Skill**:
  - Form with validation for name, skill, category, description, and contact info.
  - On submit, adds a new skill card and persists it to `localStorage`.
- **Request to Learn**:
  - “Request to Learn” button on each card opens a modal.
  - Request form logs the request in `localStorage` for future backend integration.
- **Cute UI**:
  - Pastel palette, rounded cards/buttons, hover effects, and mobile-responsive layout.

## Getting Started

1. Open the project folder:
   - `e:\womens-skill-swap`
2. Run the app:
   - Easiest: double-click `index.html` to open it in your browser, **or**
   - From that folder, run a simple static server, e.g.:
     - `npx serve .` (Node.js) or any other HTTP server.
3. Interact with the site:
   - Use **Discover Skills** to browse sample skills.
   - Use **Offer a Skill** to add your own (saved in your browser).
   - Click **Request to Learn** on a skill to open the modal and log a request.

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Storage**: Browser `localStorage` (skills and requests)
- **No backend** yet – ready for future integration with Firebase, Airtable, or a Node/Express API.

