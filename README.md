# PrepTogether

A website where two students prepare for the same exam and see each other's progress.
The first exam is SEBI Grade A, Information Technology stream: all four written papers, in 19 steps and 160 topics.

- `client/` is the website (React and Vite).
- `server/` is the API (Node.js and Express). It saves everything in MongoDB.
- `mobile/` is the Android app (React Native and Expo). It uses the same server. See `mobile/README.md`.

You need **Node.js 22.13 or newer**: https://nodejs.org

## 1. Create a MongoDB Atlas database

The names of some buttons on the Atlas site may change a little over time.

1. Open https://www.mongodb.com/atlas and create a free account.
2. Create a cluster. Choose the **Free** plan and a region near you, for example Mumbai.
3. Create a **database user** with a username and a password. Use only letters and numbers in the
   password, so it works in the connection string without changes. Save it in a safe place.
4. Open **Network Access** and add your current IP address.
5. Open your cluster, press **Connect**, choose **Drivers**, and copy the connection string.

The string looks like this:

```
mongodb+srv://USER:PASSWORD@cluster0.abcde.mongodb.net/?retryWrites=true
```

Write your real password in place of `<db_password>`. Then add the database name `study_partner` after the `/`:

```
mongodb+srv://USER:PASSWORD@cluster0.abcde.mongodb.net/study_partner?retryWrites=true
```

You can also use MongoDB on your own computer: `mongodb://127.0.0.1:27017/study_partner`

## 2. Fill in server/.env

In the `server` folder, copy the file `.env.example` and name the copy `.env`. Then fill it in:

```
MONGODB_URI=your connection string
PORT=5000
```

Never share this file. `.gitignore` already keeps it out of Git.

## 3. Run it on your computer

Open two terminals.

Terminal 1, the server:

```
cd server
npm install
npm run dev
```

It must say: `Connected to MongoDB. The server is running on http://localhost:5000`

Terminal 2, the website:

```
cd client
npm install
npm run dev
```

Open http://localhost:5173. The website sends all `/api` requests to the server.

To use your online server instead, copy `client/.env.example` to `client/.env`, write the address in
`VITE_API_URL`, and start the website again. Then you need only terminal 2. This changes your real online data.

To try two students on one computer, use two different browsers, or one normal and one private window.

A link with `localhost` works only on your own computer. To invite a friend, put the site online first (step 5).

## 4. Run the tests

```
cd server
npm test
```

The tests use a MongoDB on your computer. If you do not have one, set `TEST_MONGODB_URI` in `server/.env`.
You may use the same Atlas cluster. The tests never read `MONGODB_URI`. They always make a new
database with a name like `sp_test_4f2a...` and delete only that one at the end.

## 5. Put the site online

In production, the server also sends the built website, so you need only one service and one address.
These steps are for [Render](https://render.com). Other Node.js hosts work in the same way.

1. Put this folder in a GitHub repository. Check that `server/.env` is **not** in it.
2. On Render, press **New > Web Service** and choose the repository.
3. Fill in the form:
   - Language: `Node`
   - Root Directory: the folder that holds `client` and `server`. Leave it empty if they are at the top of the repository.
   - Build Command: `cd client && npm ci --include=dev && npm run build && cd ../server && npm ci`
   - Start Command: `cd server && npm start`
4. Add these environment variables:
   - `MONGODB_URI`: your connection string
   - `TRUST_PROXY`: `1`
   - Do not add `PORT`. Render sets it.
5. In Atlas, open **Network Access** and allow the outgoing IP addresses of your Render service.
   Render shows them in its **Connect** menu. The easy way is to allow `0.0.0.0/0` (every address).
   Then only the database password protects your data, so make it long and random.
6. Deploy, then open the address that Render gives you.

Render stops a free server after 15 minutes without a visit. To prevent this, the server visits its own
address every 10 minutes. This starts by itself on Render and does nothing on your computer.

- A free Render workspace has 750 hours a month for all its free servers together. One server that is always
  awake uses up to 744. **If a second free server also runs in the same workspace, the hours can run out, and
  Render then stops all of them until the next month.**
- To turn it off, add the environment variable `KEEP_AWAKE` with the value `0` on Render.
- If the server stops for another reason, it cannot wake itself. The next visitor waits about a minute.

To test this mode on your own computer: run `npm run build` in `client`, run `npm start` in `server`,
and open http://localhost:5000.

### The website on Vercel, the server on Render

You can also put only the website on Vercel. In Vercel, set **Root Directory** to `client`. The file
`client/vercel.json` sends every `/api` request to the server on Render, and opens the right page when someone
uses a link or reloads. If the address of the server changes, change it in that file and deploy again.
`VITE_API_URL` is only for `npm run dev` and has no effect on Vercel.

## 6. Add a new exam

All exam content is in `server/src/data/exams.json`. You do not need to change any page.

The structure is: exam > stream > step > topic. To open an exam:

1. Find the exam and the stream, or add new ones. Set `"status": "open"` on **both**.
   With `"status": "soon"` they are shown as "Coming later".
2. Fill in the stream. This is a complete small example:

```json
{
  "id": "general",
  "name": "General",
  "status": "open",
  "dailyPractice": [
    { "id": "quant", "name": "Quant" }
  ],
  "details": {
    "notice": "This pattern may change. Check the official notification.",
    "facts": [
      { "label": "Posts", "value": "50" }
    ],
    "phases": [
      {
        "name": "Phase 1",
        "role": "For shortlisting only",
        "papers": ["phase1-paper1"],
        "rule": "You need 40% overall."
      }
    ],
    "rules": ["A wrong answer loses 1/4 of its marks."]
  },
  "papers": [
    {
      "id": "phase1-paper1",
      "phase": "Phase 1",
      "name": "Paper 1",
      "title": "Economics and finance",
      "shortTitle": "Economics",
      "subjects": "Economics, finance",
      "marks": 100,
      "minutes": 60,
      "passPercent": 30,
      "counts": "For shortlisting only."
    }
  ],
  "steps": [
    {
      "id": "economics",
      "section": "Subjects",
      "name": "Economics",
      "marks": [{ "paper": "phase1-paper1", "marks": 20 }],
      "why": "Start here, because it has the most marks.",
      "topics": [
        {
          "id": "eco-demand",
          "name": "Demand",
          "priority": "high",
          "covers": ["law of demand", "elasticity"],
          "pastQuestions": { "2024": 3, "2025": 2 }
        },
        { "id": "eco-supply", "name": "Supply", "priority": "low", "pastQuestions": { "2024": 1, "2025": 2 } }
      ]
    }
  ]
}
```

The order of the steps and topics in the file is the study order. In a topic, `priority` (`high`, `medium` or
`low`), `covers` and `pastQuestions` can be left out. If you use `pastQuestions` in a step, add it to every topic
of that step, with the same years.

3. Restart the server. It checks the file and tells you if an id is used twice or a paper is missing.

**Never change the `id` of a topic after students started to use it.** Progress is saved under this id.
You can change its `name` at any time.

## 7. Change the name of the site

Change `SITE_NAME` in `client/site.config.js`, then build the client again.

## 8. The API

The website and the Android app use the same API. After register or login, the answer holds a `token`.
Send it with every request: `Authorization: Bearer <token>`. A login lasts 90 days.

`day` is the student's own calendar date, for example `2026-12-30`.

| Request | What it does | Send |
| --- | --- | --- |
| `POST /api/auth/signup` | New account | `{ name, username, email, password }` |
| `POST /api/auth/login` | Log in. `username` can hold the username or the email | `{ username, password }` |
| `POST /api/auth/logout` | Log out on this device | |
| `GET /api/exams` | All exam content | |
| `PUT /api/me/exam` | Choose exam | `{ examId, streamId }` |
| `PUT /api/me/email` | Add or change my email | `{ email, password }` |
| `PUT /api/me/password` | Change my password and log out my other devices | `{ password, newPassword }` |
| `PUT /api/me/guide` | The guide for new students is finished or skipped | |
| `POST /api/me/delete` | Delete my account and all my data | `{ password }` |
| `GET /api/state?day=...` | My progress, my partner's progress, my open invite | |
| `PUT /api/progress/:topicId` | Mark a topic done | `{ day }` |
| `DELETE /api/progress/:topicId` | Undo a topic | |
| `PUT /api/daily/:itemId` | Mark daily practice done | `{ day }` |
| `DELETE /api/daily/:itemId?day=...` | Undo daily practice | |
| `PUT /api/revisions/:topicId` | Mark a finished topic as revised today | `{ day }` |
| `DELETE /api/revisions/:topicId?day=...` | Undo a revision | |
| `PUT /api/difficult/:topicId` | Mark a topic as difficult | |
| `DELETE /api/difficult/:topicId` | Remove this mark | |
| `PUT /api/me/plan` | Start a study plan from today | `{ targetDay, day }` |
| `DELETE /api/me/plan` | Remove the plan | |
| `PUT /api/goal` | Set the weekly goal of both partners | `{ topics }` |
| `DELETE /api/goal` | Remove the weekly goal | |
| `POST /api/invites` | Make a new code (the old one stops) | |
| `GET /api/invites/:code` | See who invited me | |
| `POST /api/invites/:code/join` | Join | |
| `DELETE /api/partner` | Stop studying together | |

Errors look like this: `{ "error": { "code": "bad_code", "message": "..." } }`

## Good to know

- **Revision:** a finished topic comes back 1, 7 and 30 days after finishing. A late revision moves the
  next ones: 6 days after the first revision, then 23 days after the second.
- **Study plan:** it spreads the unfinished topics evenly over the days. It does not count revisions.
- **Weekly goal:** each partner finishes this many topics from Monday to Sunday. Revisions do not count.
- Partners see each other's name, finished topics, study days, streak and topics per week. They do not
  see difficult topics, revisions, the study plan or the email.
- Students can log in with a username or an email. The site does not send emails yet, so it does not check
  that an email really belongs to the student, and there is no "forgot password".
- A deleted account cannot come back. The partner keeps their own progress and goes on alone.
- Accounts from the first version have no email. Those students can add one on the **Account** page.
- The limits for wrong passwords and wrong codes are kept in the server's memory. They start again
  when the server restarts. If you ever run more than one server at the same time, move them to MongoDB.
- A student with a partner cannot change the exam. They must stop studying together first.
