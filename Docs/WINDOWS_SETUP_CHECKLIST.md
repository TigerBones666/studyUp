# Speech Training App - Windows ThinkPad Quick Checklist

## Pre-Setup (Before You Start)
- [ ] Have your Anthropic API key ready (https://console.anthropic.com/)
- [ ] Have your Firebase credentials (from StudyUp project)
- [ ] Have StudyUp React project folder ready
- [ ] 32GB RAM on ThinkPad ✓ (you're good!)
- [ ] ~2 GB free disk space

---

## Step 1: Python Setup (5 min)

- [ ] Download Python 3.11 from https://www.python.org/downloads/
- [ ] **CHECKBOX: "Add Python to PATH"** (IMPORTANT!)
- [ ] Run installer
- [ ] Verify: Open Command Prompt, type `python --version`

---

## Step 2: Project Folder (2 min)

Create folder structure:
```
C:\Users\YourUsername\Desktop\speech-training\
├── backend\
└── react-app\
```

- [ ] Folder created
- [ ] `backend\` subfolder created
- [ ] `react-app\` subfolder created

---

## Step 3: Backend Setup (10 min)

### Copy Files
- [ ] Copy `app.py` to `backend\`
- [ ] Copy `requirements.txt` to `backend\`

### Create .env
In `backend\` folder:
- [ ] Create new file `.env` (Notepad → Save As → "All Files")
- [ ] Add: `ANTHROPIC_API_KEY=sk-ant-xxx` (your actual key)
- [ ] Add: `FLASK_ENV=development`
- [ ] Add: `FLASK_DEBUG=True`
- [ ] Save file

### Install Python Dependencies
```bash
cd Desktop\speech-training\backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

- [ ] `venv\` folder created
- [ ] Activated (prompt shows `(venv)`)
- [ ] Dependencies installed (no errors)

### Test Flask
```bash
python app.py
```

- [ ] Flask running on `http://127.0.0.1:5000`
- [ ] See message: "Running on..."
- [ ] Keep this Command Prompt open!

---

## Step 4: React Setup (10 min)

**Open NEW Command Prompt** (don't close Flask one!)

### Copy Files
- [ ] Copy `SpeakingDrillSEN.jsx` to `react-app\src\components\`
- [ ] Copy `speakingEvaluationSEN.js` to `react-app\src\services\`

### Create .env.local
In `react-app\` root folder:
- [ ] Create `.env.local` file
- [ ] Add: `REACT_APP_BACKEND_URL=http://localhost:5000`
- [ ] Add: `REACT_APP_FIREBASE_API_KEY=your-key`
- [ ] Add: `REACT_APP_FIREBASE_PROJECT_ID=your-project`

### Update App.jsx
- [ ] Open `src\App.jsx`
- [ ] Add import: `import SpeakingDrillSEN from './components/SpeakingDrillSEN';`
- [ ] Add route: `<Route path="/speaking" element={<SpeakingDrillSEN userId={userId} />} />`
- [ ] Save

### Start React
```bash
cd Desktop\speech-training\react-app
npm start
```

- [ ] See "Compiled successfully!"
- [ ] Browser opens to http://localhost:3000
- [ ] Keep this Command Prompt open!

---

## Step 5: Firestore Setup (5 min)

### Create Collection
- [ ] Go to https://console.firebase.google.com/
- [ ] Select your StudyUp project
- [ ] Firestore Database → Create Collection
- [ ] Name: `speakingScenariosSEN`

### Add Scenarios
- [ ] Create first document (auto ID)
- [ ] Copy one scenario from `peer_interaction_scenarios.seed.json`
- [ ] Paste into Firestore
- [ ] Add at least 2-3 scenarios

Example:
```json
{
  "title": "Greeting a Classmate",
  "prompt": "You see a friend in the hallway. Say hello and ask them how they're doing.",
  "category": "greeting",
  "visibility": "public",
  "createdAt": "2026-06-22"
}
```

---

## Step 6: Test! 🎉

### Open Browser
- [ ] Visit http://localhost:3000/speaking
- [ ] See "🎤 Let's Practice Talking!"
- [ ] See list of scenarios

### Test Full Flow
- [ ] Select "Greeting a Classmate"
- [ ] Click "🔊 Hear It Again"
- [ ] Click "🎙️ Start Talking"
- [ ] Say: "Hi, how are you doing?"
- [ ] Click "⏹️ Done!"
- [ ] Wait 3-5 seconds
- [ ] See feedback like "✅ Good Try!"
- [ ] Click "🔊 Hear Feedback Again"
- [ ] Machine speaks the feedback

---

## SUCCESS! ✅

If all checks pass, you have a working speech training app on your ThinkPad!

### Daily Startup (from now on)
1. Open Command Prompt, run: `cd Desktop\speech-training\backend && venv\Scripts\activate && python app.py`
2. Open new Command Prompt, run: `cd Desktop\speech-training\react-app && npm start`
3. Wait for both to say "running"
4. Open browser to http://localhost:3000/speaking
5. Done!

**Or** use the optional `start.bat` batch file for one-click startup!

---

## If Something Fails

Consult `THINKPAD_WINDOWS_SETUP.md` for detailed troubleshooting.

Common issues:
- "Python not found" → Reinstall with "Add to PATH"
- "flask not found" → Make sure venv is activated
- "npm not found" → Install Node.js from nodejs.org
- "Can't connect to backend" → Make sure both servers running

---

## Need Help?

- Flask errors → Check `THINKPAD_WINDOWS_SETUP.md` troubleshooting
- React errors → Check `README_SEN.md`
- Firestore issues → Check Firebase docs
- Anthropic API errors → Check https://docs.anthropic.com/

---

**You've got this!** 🎤
