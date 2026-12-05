# My Diary App (Node.js + Express + File System)

A simple web app with:
1. **Login / Register page** (email + password)
2. **Calendar page** — shows a month, click any date
3. **Notebook page** — for that date, choose between two options:
   - **Diary** — what happened on that day
   - **Notes** — plain notes, like a notebook

No database is used. Everything is saved with the Node.js **`fs`** (file
system) module, exactly as taught in class — `fs.readFileSync`,
`fs.writeFileSync`, `fs.existsSync`, `fs.mkdirSync`.

## How to run it

```
npm install
npm start
```

Then open `http://localhost:3000` in your browser.

## Folder structure

```
diary-app/
  server.js          <- all backend code (routes, fs logic)
  package.json       <- lists our two dependencies
  public/            <- everything the browser loads
    index.html       <- login/register page
    calendar.html    <- calendar page
    note.html        <- diary/notes page
    style.css
    js/
      login.js       <- talks to /api/login and /api/register
      calendar.js    <- draws the calendar, handles date clicks
      note.js        <- loads/saves diary & notes for one date
  data/              <- created automatically when the app runs
    users.json       <- list of registered users (password is hashed)
    entries/
      <user_folder>/
        2026-12-05.json   <- { "diary": "...", "notes": "..." }
```

## How to explain this to your teacher (simple version)

**1. Login/Register**
- When you register, `server.js` reads `data/users.json` with
  `fs.readFileSync`, adds your email + a hashed password, and writes
  it back with `fs.writeFileSync`. We never save the real password —
  only a scrambled version made with `crypto.createHash('sha256')`.
- When you log in, the server checks your email/password against
  `users.json` and remembers you are logged in using a **session**
  (a small cookie in your browser).

**2. Calendar**
- `calendar.js` (plain JavaScript, no library) works out how many
  days are in the current month and draws a box for each day.
- Clicking a day sends you to `note.html?date=2026-12-05`.

**3. Notebook (Diary / Notes)**
- Every date has its own small JSON file, e.g.
  `data/entries/your_email/2026-12-05.json`.
- The two buttons (Diary / Notes) just switch which text box is shown.
- Clicking **Save** sends the text to the server, which uses
  `fs.writeFileSync` to save it inside that date's JSON file — so your
  diary entry and your notes for the same day are kept separately but
  in one file.
- Clicking a date again later reads the same file back with
  `fs.readFileSync` and fills in what you wrote before.

**4. Why no database?**
Because the assignment asked us to use the file system module (`fs`)
like we learned in class, instead of MongoDB/MySQL. Each user and
each day's entry is simply a `.json` text file on disk.

## Notes / possible improvements (mention if asked)
- Passwords are hashed but not "salted" — in a real app you'd use
  something like `bcrypt` for stronger security.
- Right now `express-session` keeps sessions in memory, so logins
  reset if the server restarts — fine for a class project.
