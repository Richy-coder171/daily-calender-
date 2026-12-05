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
   NODE_ENV=development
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

## Deploying

### 1. Set up MongoDB Atlas

Create a free cluster on the [MongoDB Atlas website](https://www.mongodb.com/atlas). Copy its connection string; that value will be `MONGO_URI`. This setup is done on the Atlas website, not in the app code.

### 2. Deploy the backend to Render

1. Create a **New Web Service** in Render and connect this GitHub repository.
2. Set the root directory to `backend`.
3. Set the build command to `npm install` and the start command to `npm start`.
4. Add these environment variables in the Render dashboard:
   - `MONGO_URI`: the connection string from MongoDB Atlas
   - `SESSION_SECRET`: a private, hard-to-guess value
   - `FRONTEND_URL`: the Vercel frontend URL (set this after deploying the frontend)
   - `NODE_ENV`: `production`
5. Note the backend URL Render assigns, such as `https://diary-app-backend.onrender.com`.

### 3. Deploy the frontend to Vercel

1. Create a **New Project** in Vercel and connect the same GitHub repository.
2. Set the root directory to `frontend`.
3. Choose **Other** as the framework preset. No build step is needed for these static HTML, CSS, and JavaScript files.
4. Deploy and note the URL Vercel assigns, such as `https://your-app.vercel.app`.

### 4. Connect the deployed sites

Update `API_BASE_URL` in `frontend/js/config.js` to the real Render backend URL. Update `FRONTEND_URL` in Render's environment variables to the real Vercel URL, then redeploy both services. The backend uses production cookie settings only when `NODE_ENV=production`; local development keeps the `localhost` CORS addresses and `sameSite: 'lax'` cookies.

## How the app works

- Register and login send requests to the Express API. Passwords are hashed with bcrypt before they are stored.
- Express sessions remember the signed-in user in a browser cookie.
- The calendar is drawn with vanilla JavaScript. Selecting a date opens that day's notebook page.
- A MongoDB entry stores both diary and notes text for one user and one date. A unique index prevents duplicate entries for that pair.
