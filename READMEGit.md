# StudyUp

A personal study RPG. Turn studying into a game — earn XP, level up through 14 ranks (Wandering Student → The Sage), unlock badges, and get AI-graded feedback as you work through real coursework.

Built with React, Firebase, and the Claude API. Deployed on Netlify.

## Features

- **XP & Ranks** — every study session, problem, or drill earns XP that rolls up into an overall rank
- **Calculus** — algebra through Calc 2, staged unlocks, AI-generated practice problems
- **C++ / Java** — topic-based problem generation and AI code grading (correctness, quality, style)
- **Assembly** — x86 fundamentals with the same problem/grading loop
- **Speech practice** — spoken scenario drills graded by Claude for clarity and appropriateness (uses the browser's Web Speech API)
- **Typing & Listen-and-Type drills**
- **Guest mode** — try it without an account (progress isn't saved)
- **Firebase Auth + Firestore** — accounts and progress sync across devices

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Create React App |
| Auth / Data | Firebase (Auth + Firestore) |
| AI grading | Anthropic Claude API |
| Backend functions | Netlify Functions |
| Email | Resend |
| Hosting | Netlify |

## Project structure

```
StudyUp/
├── speech-app/              # the React app (this is what gets deployed)
│   ├── src/
│   │   ├── components/      # Dashboard, SubjectView, Auth, drills, etc.
│   │   ├── hooks/           # useAuth, useUserData, useSpeechRecognition
│   │   ├── config/          # firebase.js
│   │   └── data/            # constants.js — subjects, ranks, badges, prompts
│   └── netlify/functions/   # evaluate-speech.js, send-reset-email.js
├── Data/                    # seed data (scenarios, etc.)
├── Docs/                    # setup & deployment notes
└── *.command / *.bat        # local dev shortcuts (macOS / Windows)
```

## Getting started

```bash
cd speech-app
npm install
npm start
```

Runs at `http://localhost:3000`.

### Environment variables

The Firebase client config in `src/config/firebase.js` is safe to keep as-is (Firebase web API keys aren't secret — access is controlled by Firestore security rules, not key secrecy).

The Netlify functions need their own environment variables, set in the Netlify dashboard (or a local `.env` for `netlify dev`):

| Variable | Used for |
|---|---|
| `CLAUDE_API_KEY` | AI grading (`evaluate-speech.js`) |
| `FIREBASE_SERVICE_ACCOUNT` | Server-side Firebase admin access |
| `RESEND_API_KEY` | Password reset emails |
| `RESEND_FROM` | Sender address for reset emails (optional, has a default) |

Never commit a `.env` file — it's already excluded via `.gitignore`.

## Deployment

```bash
cd speech-app
npm run build
```

Drag the resulting `build/` folder into Netlify, or connect this repo to a Netlify site for automatic deploys. See `Docs/` for more detailed platform-specific notes.
