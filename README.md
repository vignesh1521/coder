# Coder

Short Python questions for beginners, solved in the browser. Built with Next.js and Firebase.

- Learners log in with email or Google and see their recent questions first.
- Code runs in the learner's own browser with [Pyodide](https://pyodide.org), so no server runs their code.
- Each learner's code and progress is stored in Firestore under `users/{uid}/progress/{questionId}`.

## Connect Firebase

1. Create a project at https://console.firebase.google.com.
2. **Authentication > Sign-in method**: turn on **Email/Password** and **Google**.
3. **Firestore Database**: create a database in production mode.
4. **Firestore Database > Rules**: paste in the contents of `firestore.rules` and publish.
5. **Project settings > General > Your apps**: add a **Web app** and copy its config values.
6. Run `cp .env.example .env.local` and fill in the values.

## Run it

```sh
npm install
npm run dev
```

## Put it on Vercel

1. Push this folder to GitHub and import the repository at https://vercel.com/new.
2. Add the four `NEXT_PUBLIC_FIREBASE_…` values under **Environment Variables**, then deploy.
   If you add or change them later, redeploy.
3. In Firebase, open **Authentication > Settings > Authorized domains** and add your
   `….vercel.app` domain. Google login does not work without this.

## Add questions

Add an entry to `src/lib/questions.json` and a matching answer in `tests/solutions.py`, then check them:

```sh
python3 -m unittest discover tests
```

Keep `fn` unchanged once learners have used a question, because saved progress is linked to it.
