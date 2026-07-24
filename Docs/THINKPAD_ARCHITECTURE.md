# Windows ThinkPad Architecture Overview

## How It All Works Together

```
┌─────────────────────────────────────────────────────────────────┐
│                    YOUR THINKPAD X1 (Windows)                    │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  BROWSER (Chrome/Firefox)                                │   │
│  │  http://localhost:3000/speaking                          │   │
│  │                                                           │   │
│  │  [React Frontend - SpeakingDrillSEN.jsx]                │   │
│  │  - Shows scenarios                                        │   │
│  │  - Records speech (Web Speech API)                        │   │
│  │  - Displays feedback                                      │   │
│  │                                                           │   │
│  └─────────────────────┬──────────────────────────────────┘   │
│                        │                                       │
│                        │ HTTP requests                         │
│                        │                                       │
│  ┌─────────────────────▼──────────────────────────────────┐   │
│  │  FLASK BACKEND SERVER                                  │   │
│  │  http://localhost:5000/api/evaluate-speech             │   │
│  │                                                         │   │
│  │  [app.py]                                               │   │
│  │  - Receives transcript + scenario                       │   │
│  │  - Calls Claude API                                     │   │
│  │  - Returns Pass/Fail + feedback                         │   │
│  │                                                         │   │
│  └─────────────────────┬──────────────────────────────────┘   │
│                        │                                       │
│                        │ HTTPS (internet)                      │
│                        │                                       │
│                        ▼                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  CLAUDE API (Anthropic - cloud)                         │   │
│  │  Evaluates speech responses                             │   │
│  │  Uses ANTHROPIC_API_KEY from .env                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                        │                                       │
│                        │ Returns feedback                      │
│                        │                                       │
│  ┌─────────────────────▼──────────────────────────────────┐   │
│  │  FIRESTORE DATABASE (Google - cloud)                    │   │
│  │                                                         │   │
│  │  Collections:                                           │   │
│  │  - speakingScenariosSEN (practice scenarios)            │   │
│  │  - speakingSessions (student responses & feedback)      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## File Locations on Your ThinkPad

```
C:\Users\YourUsername\Desktop\speech-training\
│
├── backend\                      ← Python Flask server
│   ├── app.py                    (main server code)
│   ├── requirements.txt          (Python dependencies)
│   ├── .env                      (ANTHROPIC_API_KEY)
│   └── venv\                     (virtual environment - auto created)
│
├── react-app\                    ← React frontend (StudyUp)
│   ├── src\
│   │   ├── components\
│   │   │   ├── SpeakingDrillSEN.jsx    (new - speech UI)
│   │   │   └── ... other components
│   │   ├── services\
│   │   │   ├── speakingEvaluationSEN.js (new - calls backend)
│   │   │   └── ... other services
│   │   └── App.jsx               (modified - added route)
│   ├── .env.local                (REACT_APP_BACKEND_URL, Firebase keys)
│   ├── node_modules\             (auto created by npm install)
│   └── ... rest of React files
│
└── start.bat                     (optional - launches both servers)
```

---

## Data Flow: Student Using the App

```
1. Student opens browser to http://localhost:3000/speaking
                              ▼
2. React loads scenarios from Firestore
   "Greeting a Classmate", "Joining a Group", etc.
                              ▼
3. Student selects "Greeting a Classmate"
   Sees: "You see a friend in the hallway. Say hello..."
                              ▼
4. Clicks "🔊 Hear It Again"
   Web Speech API speaks the scenario aloud
                              ▼
5. Clicks "🎙️ Start Talking"
   Web Speech API listens to student speak
   Shows transcript in real-time
                              ▼
6. Clicks "⏹️ Done!"
   React sends to Flask backend:
   {
     scenarioPrompt: "You see a friend...",
     userTranscript: "Hi, how are you doing?",
     scenarioCategory: "greeting"
   }
                              ▼
7. Flask receives request
   Calls Claude API with prompt:
   "Evaluate this greeting response..."
                              ▼
8. Claude returns:
   {
     passed: true,
     feedback: "You greeted them warmly! Next time try asking a follow-up."
   }
                              ▼
9. Flask returns to React
   React displays feedback:
   "✅ Good Try! You greeted them warmly..."
   Web Speech API speaks feedback aloud
                              ▼
10. React saves to Firestore:
    - Student ID
    - Scenario title
    - Transcript
    - Evaluation
    - Timestamp
                              ▼
11. Student can click "🔄 Try Again" and repeat with same scenario
    Or select a different scenario from the list
```

---

## Two Command Prompt Windows (Must Keep Both Open)

### Window 1: Flask Backend
```
C:\Users\YourUsername\Desktop\speech-training\backend>venv\Scripts\activate

(venv) C:\Users\YourUsername\Desktop\speech-training\backend>python app.py
 * Running on http://127.0.0.1:5000
 * Debug mode: on
 * Restarting with reloader

<-- Keep this running! Don't close!
```

### Window 2: React Frontend
```
C:\Users\YourUsername\Desktop\speech-training\react-app>npm start

> speech-training@1.0.0 start
> react-scripts start

Compiled successfully!

You can now view the app in your browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.105:3000 (example IP)

<-- Keep this running! Don't close!
```

### Browser
```
http://localhost:3000/speaking
```

---

## What Happens When Something Breaks

### Flask Errors (Window 1)
If you see red text like:
```
ERROR in app.evaluateSpeechResponse: 'NoneType' object has no attribute 'create_message'
```

Usually means:
- ANTHROPIC_API_KEY not found in .env
- API key is invalid
- Claude API is down (rare)

**Fix**: Check .env file has correct API key, restart Flask

### React Errors (Window 2)
If you see:
```
Failed to compile.

./src/components/SpeakingDrillSEN.jsx
  Syntax error on line 42...
```

Usually means:
- Component file has a typo
- File not copied correctly
- Missing import

**Fix**: Check file is correct, restart React

### Browser Shows Nothing
If page is blank or shows "Cannot reach server":

**Check**:
1. Is Flask running in Window 1? (see `Running on...`)
2. Is React running in Window 2? (see `Compiled successfully!`)
3. Did you copy the component files?
4. Is .env.local in React project?

---

## Summary: 3 Pieces Working Together

| Piece | Location | What It Does |
|-------|----------|-------------|
| **Flask Backend** | Window 1: `python app.py` | Listens for speech, calls Claude API, returns grade |
| **React Frontend** | Window 2: `npm start` | Shows UI, records speech, displays feedback |
| **Browser** | `http://localhost:3000/speaking` | What students see and interact with |

All three must be running simultaneously.

---

## For Later: Connecting Other Devices

If you want students to use their own laptops/tablets:

1. **Find your ThinkPad's IP**:
   ```
   ipconfig
   # Look for "IPv4 Address" under Wi-Fi
   # Example: 192.168.1.105
   ```

2. **Student types in their browser**:
   ```
   http://192.168.1.105:3000
   ```

3. **Make sure both are on same Wi-Fi network**

That's it! Your ThinkPad becomes a server for the whole classroom.

---

## Checklist: Everything Running?

Before you test, make sure:
- [ ] Command Prompt Window 1: Flask running (`Running on http://127.0.0.1:5000`)
- [ ] Command Prompt Window 2: React running (`Compiled successfully!`)
- [ ] Browser: Can reach http://localhost:3000 (page loads)
- [ ] Browser: Microphone permission granted (click padlock in URL bar)
- [ ] Firestore: Collection `speakingScenariosSEN` created with scenarios
- [ ] .env: Has ANTHROPIC_API_KEY
- [ ] .env.local: Has REACT_APP_BACKEND_URL=http://localhost:5000

✅ All checked? You're ready to test!

---

## Troubleshooting Decision Tree

```
Does page load at http://localhost:3000?
  NO  → Is React running in Command Prompt Window 2?
        NO  → Run: cd react-app && npm start
        YES → Check error message, see WINDOWS_TROUBLESHOOTING.md
  YES → Does scenario list show?
        NO  → Check Firestore has speakingScenariosSEN collection
        YES → Can you click and select a scenario?
              NO  → See WINDOWS_TROUBLESHOOTING.md
              YES → Click "Start Talking" and speak
                    Do you get feedback after 5 seconds?
                    NO  → Check Flask running (Window 1)
                    YES → SUCCESS! 🎉
```

---

Good luck, Kevin! Your ThinkPad is about to become a speech coaching tool. 🎤
