# My Diary App

A beginner-friendly diary app with a plain HTML/CSS/JavaScript frontend and a Node.js, Express, and MongoDB backend.

## Folder structure

```text
diary-app/
  backend/
    .env.example
    package.json
    server.js
    middleware/
      requireLogin.js
    models/
      Entry.js
      User.js
    routes/
      authRoutes.js
      entryRoutes.js
  frontend/
    index.html
    calendar.html
    note.html
    style.css
    js/
      config.js
      login.js
      calendar.js
      note.js
```

## Run the backend

1. Make sure MongoDB is running locally.
2. Open a terminal in `backend/` and install the packages:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env` and set the values:

   ```text
   MONGO_URI=mongodb://127.0.0.1:27017/diaryApp
   PORT=5000
   SESSION_SECRET=some-secret-string
   ```

4. Start the server from `backend/`:

   ```sh
   node server.js
   ```

The backend prints a message when it connects to MongoDB and when it starts listening.

## Run the frontend

Serve the `frontend/` folder on port 5500. For example, from the project folder use VS Code Live Server and set its port to 5500, or run:

```sh
npx serve frontend -l 5500
```

Then open `http://localhost:5500`. The backend allows the local `localhost:5500` and `127.0.0.1:5500` frontend addresses. The API address is set in `frontend/js/config.js`.

## How the app works

- Register and login send requests to the Express API. Passwords are hashed with bcrypt before they are stored.
- Express sessions remember the signed-in user in a browser cookie.
- The calendar is drawn with vanilla JavaScript. Selecting a date opens that day's notebook page.
- A MongoDB entry stores both diary and notes text for one user and one date. A unique index prevents duplicate entries for that pair.
