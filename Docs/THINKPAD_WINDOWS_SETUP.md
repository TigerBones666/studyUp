# Speech Training App - ThinkPad X1 Windows Setup

Your ThinkPad X1 (32GB RAM) is perfect for this. You'll run Flask backend + React frontend on the same machine.

---

## Step 1: Install Python (5 minutes)

### Download Python 3.11

1. Go to https://www.python.org/downloads/
2. Click **"Download Python 3.11.x"** (or latest 3.11)
3. Run the installer

**⚠️ IMPORTANT**: Check the box **"Add Python to PATH"**

![Python install screenshot would show this checkbox]

4. Click **"Install Now"**
5. Wait for completion (~2 minutes)

### Verify Python Installed

Open **Command Prompt** (press `Win+R`, type `cmd`, press Enter):

```
python --version
```

Should show: `Python 3.11.x`

---

## Step 2: Create Project Folder (2 minutes)

In **File Explorer**, create a folder structure:

```
C:\Users\YourUsername\Desktop\speech-training\
├── backend\
├── react-app\
└── README.txt
```

### Quick way:
1. Right-click Desktop
2. New → Folder → name it `speech-training`
3. Open it, create two folders inside: `backend` and `react-app`

---

## Step 3: Set Up Python Backend (5 minutes)

### 1. Copy backend files

In the `backend\` folder, create/copy these files:
- `app.py` (the Flask server)
- `requirements.txt` (Python dependencies)
- `.env` (your API key - see next step)

### 2. Create `.env` file

In `C:\Users\YourUsername\Desktop\speech-training\backend\`, create a new file called `.env`:

**How to create .env on Windows:**
1. Open Notepad
2. Paste this:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
FLASK_ENV=development
FLASK_DEBUG=True
```
3. Replace `sk-ant-your-key-here` with your **actual API key** from https://console.anthropic.com/
4. File → Save As → name it `.env` (with the dot!)
5. Change "Save as type" to **"All Files"** (important!)
6. Save in `backend\` folder

### 3. Open Command Prompt in backend folder

1. Press `Ctrl+L` in the `backend\` folder (File Explorer address bar)
2. Type: `cmd`
3. Press Enter

Or manually:
1. Open Command Prompt
2. Type: `cd Desktop\speech-training\backend`
3. Press Enter

### 4. Create Python Virtual Environment

In Command Prompt:

```
python -m venv venv
```

This creates a `venv\` folder (2-3 minutes).

### 5. Activate Virtual Environment

```
venv\Scripts\activate
```

You should see: `(venv) C:\Users\...>`

### 6. Install Dependencies

```
pip install -r requirements.txt
```

This downloads Flask, Anthropic SDK, etc. (2-3 minutes).

### 7. Test Flask

```
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

✅ Flask is running! Keep this Command Prompt open.

---

## Step 4: Set Up React Frontend (5 minutes)

Open a **NEW Command Prompt window** (don't close the Flask one!).

### 1. Navigate to react-app folder

Assume your StudyUp React app is already here. If not, clone/copy it:

```
cd Desktop\speech-training\react-app
```

### 2. Update .env.local

In the React project root, create/edit `.env.local`:

```
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_FIREBASE_API_KEY=your-firebase-key
REACT_APP_FIREBASE_PROJECT_ID=your-firebase-project
```

(Use your existing StudyUp Firebase credentials)

### 3. Install React Dependencies (if needed)

```
npm install
```

### 4. Add SpeakingDrillSEN Component

Copy `SpeakingDrillSEN.jsx` to:
```
src\components\SpeakingDrillSEN.jsx
```

Copy `speakingEvaluationSEN.js` to:
```
src\services\speakingEvaluationSEN.js
```

### 5. Update App.jsx

Open `src\App.jsx` and add this route:

```jsx
import SpeakingDrillSEN from './components/SpeakingDrillSEN';

// Inside your <Routes> component:
<Route path="/speaking" element={<SpeakingDrillSEN userId={userId} />} />
```

### 6. Start React Dev Server

```
npm start
```

You should see:
```
Compiled successfully!
On Your Network:   http://192.168.x.x:3000
```

A browser window opens to http://localhost:3000

---

## Step 5: Set Up Firestore (5 minutes)

### 1. Create Collection in Firebase Console

1. Go to https://console.firebase.google.com/
2. Select your StudyUp project
3. Firestore Database → Create Collection
4. Name: `speakingScenariosSEN` (exact spelling!)
5. Add first document (auto ID)
6. Paste one scenario from `peer_interaction_scenarios.seed.json`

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

### 2. Add More Scenarios (Quick Copy-Paste)

The easiest way:
1. Open `peer_interaction_scenarios.seed.json`
2. For each scenario, manually create a document in Firestore
3. Or use Firebase Admin SDK if you're comfortable with it

For now, 2-3 scenarios is enough to test.

---

## Step 6: Test Everything! 🎉

Open **Google Chrome** or **Firefox** and visit:

```
http://localhost:3000/speaking
```

You should see:
- 🎤 Let's Practice Talking!
- A list of scenarios
- "Pick a Scenario" button

### Test the Flow

1. Click on "Greeting a Classmate"
2. Click "🔊 Hear It Again" (machine speaks the prompt)
3. Click "🎙️ Start Talking"
4. Say: "Hi, how are you doing?"
5. Click "⏹️ Done!"
6. Wait a few seconds (Claude is evaluating)
7. See feedback: "✅ Good Try! You greeted them warmly..."
8. Machine speaks feedback

---

## If Something Goes Wrong

### "Python not found"
- Python didn't install correctly or PATH wasn't updated
- Restart Command Prompt or your computer
- Reinstall Python, checking "Add to PATH"

### Flask won't start
```
Error: ModuleNotFoundError: No module named 'flask'
```
- Make sure you're in the `backend\` folder
- Make sure venv is activated: `(venv)` should show in prompt
- Run: `pip install -r requirements.txt`

### React won't start
```
'npm' is not recognized
```
- Node.js isn't installed
- Download & install from https://nodejs.org/ (LTS version)
- Restart Command Prompt, try again

### "Can't connect to backend"
- Flask window still running? Keep it open!
- Check Flask is on `http://127.0.0.1:5000`
- Check `.env.local` has `REACT_APP_BACKEND_URL=http://localhost:5000`

### "No speech detected"
- Use Chrome (best support)
- Check Windows Settings → Privacy → Microphone (turn on)
- Test microphone: https://www.noisli.com/tools/microphone
- Try speaking louder/clearer

---

## Day-to-Day Usage

### Starting the App

Every time you want to use it:

**Window 1 - Flask Backend:**
```
cd Desktop\speech-training\backend
venv\Scripts\activate
python app.py
```

**Window 2 - React Frontend:**
```
cd Desktop\speech-training\react-app
npm start
```

Then open browser to http://localhost:3000/speaking

### Stopping

- Flask: Press `Ctrl+C` in Command Prompt
- React: Press `Ctrl+C` in Command Prompt

---

## Optional: Easy Startup Script

To make it easier, create a batch file.

### Create `start.bat`

In `C:\Users\YourUsername\Desktop\speech-training\`, create a new file:

```bat
@echo off
echo Starting Speech Training App...

echo Starting Flask backend...
start cmd /k "cd backend && venv\Scripts\activate && python app.py"

echo Starting React frontend...
start cmd /k "cd react-app && npm start"

echo Both servers starting...
echo Flask: http://localhost:5000
echo React: http://localhost:3000
pause
```

Now you can just **double-click `start.bat`** and both servers launch!

---

## Next: Connecting Other Devices (Optional)

If you want students to connect from their own laptops:

### 1. Find Your ThinkPad's IP

In Command Prompt:
```
ipconfig
```

Look for "IPv4 Address" under your Wi-Fi adapter. Example: `192.168.1.105`

### 2. On Student Laptop, use:
```
http://192.168.1.105:3000
```

(Replace `192.168.1.105` with your actual IP)

### 3. Update Flask CORS (if needed)

Edit `app.py`:
```python
CORS(app, resources={r"/api/*": {"origins": "*"}})
```

---

## Security Note for School Network

If running on school network:
- Only classroom students can access (same Wi-Fi)
- Firestore security rules prevent unauthorized access
- Student data encrypted in transit (HTTPS recommended for production)

For now, local testing is perfect.

---

## Troubleshooting Command Prompt

### "command not found" errors
- Make sure you're in the right folder: `cd Desktop\speech-training\backend`
- Try full path: `C:\Python311\python.exe app.py`

### Can't activate venv
- Try: `venv\Scripts\activate.bat`
- Or: `.venv\Scripts\activate` (if folder is `.venv`)

### Permission denied
- Right-click Command Prompt → "Run as Administrator"

---

## Files Checklist

Before starting, make sure you have:

```
C:\Users\YourUsername\Desktop\speech-training\
├── backend\
│   ├── app.py                   ✓
│   ├── requirements.txt         ✓
│   ├── .env                     ✓ (with ANTHROPIC_API_KEY)
│   └── venv\                    (will be created)
├── react-app\                   ✓ (your StudyUp project)
│   ├── src\
│   │   ├── components\
│   │   │   └── SpeakingDrillSEN.jsx  ✓
│   │   ├── services\
│   │   │   └── speakingEvaluationSEN.js  ✓
│   │   └── App.jsx              (modified)
│   ├── .env.local               ✓
│   └── node_modules\            (will be created)
└── start.bat                    (optional but handy)
```

---

## You're All Set! 🎉

Your ThinkPad is now a speech training server. Test locally, then if it works, we can set up for classroom use.

Questions? Let me know!
