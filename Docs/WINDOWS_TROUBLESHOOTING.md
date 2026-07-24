# Windows Troubleshooting Guide - Speech Training App

## Common Windows Issues & Fixes

---

## Python Issues

### "python: command not found" or "'python' is not recognized"

**Problem**: Python installed but not in PATH

**Fix**:
1. Uninstall Python (Control Panel → Uninstall Program)
2. Download from https://www.python.org/downloads/
3. Run installer
4. **CHECK THE BOX: "Add Python to PATH"** ← This is key!
5. Install
6. Restart Command Prompt (close and reopen)
7. Type: `python --version`

**Alternative**: Use full path:
```
C:\Users\YourUsername\AppData\Local\Programs\Python\Python311\python.exe --version
```

---

### "ModuleNotFoundError: No module named 'flask'"

**Problem**: Dependencies not installed or venv not activated

**Fix**:
1. Make sure prompt shows `(venv)`:
   ```
   cd Desktop\speech-training\backend
   venv\Scripts\activate
   ```
   Should show: `(venv) C:\Users\...>`

2. If venv not activated, try:
   ```
   venv\Scripts\activate.bat
   ```

3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

4. If still failing, try:
   ```
   pip install flask flask-cors anthropic python-dotenv
   ```

---

### "pip: command not found"

**Problem**: Pip not installed with Python

**Fix**:
1. Reinstall Python (same as above, check PATH box)
2. Or use:
   ```
   python -m pip install flask
   ```

---

## Flask Issues

### "Address already in use" Error

**Problem**: Port 5000 already taken by another app

**Fix**:
1. Close Flask (Ctrl+C in Command Prompt)
2. Wait 30 seconds
3. Try again: `python app.py`

Or use a different port:
```python
# Edit app.py, change last line:
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)  # Changed to 5001
```

Then update React `.env.local`:
```
REACT_APP_BACKEND_URL=http://localhost:5001
```

### ".env file not loading"

**Problem**: Flask can't find API key

**Fixes**:
1. Make sure `.env` is in `backend\` folder
2. Make sure it's named `.env` (not `.env.txt`!)
   - In Notepad, Save As → change "Save as type" to "All Files"
   - Type filename: `.env`
3. Content should be:
   ```
   ANTHROPIC_API_KEY=sk-ant-your-actual-key
   FLASK_ENV=development
   FLASK_DEBUG=True
   ```
4. Restart Flask: `python app.py`

To verify Python sees the key:
```python
# Open Python console:
python

# Then type:
import os
from dotenv import load_dotenv
load_dotenv()
print(os.getenv('ANTHROPIC_API_KEY'))
```

Should print your key (not None).

### "ANTHROPIC_API_KEY not configured"

**Problem**: API key missing or invalid

**Fix**:
1. Get key from https://console.anthropic.com/
2. Should start with `sk-ant-`
3. Create `.env` file with it
4. Test: `python app.py` should work

### Flask starts but returns errors when evaluating speech

**Problem**: Claude API error (bad key, rate limit, etc.)

**Fixes**:
1. Check API key is correct:
   ```
   python -c "import os; from dotenv import load_dotenv; load_dotenv(); print(os.getenv('ANTHROPIC_API_KEY'))"
   ```

2. Check you have API credits:
   - Go to https://console.anthropic.com/
   - Check account balance (should have >$0 or active trial)

3. Check internet connection: `ping google.com`

4. Enable debug logging in Flask:
   ```python
   # Add to app.py after creating app:
   app.logger.setLevel(logging.DEBUG)
   import logging
   ```

---

## React / Node.js Issues

### "npm: command not found"

**Problem**: Node.js not installed

**Fix**:
1. Download from https://nodejs.org/ (LTS version)
2. Run installer
3. Restart Command Prompt
4. Verify: `npm --version`

### ".env.local not working in React"

**Problem**: React can't reach backend

**Fixes**:
1. File must be named `.env.local` (in root of `react-app` folder)
2. Content should have `REACT_APP_` prefix:
   ```
   REACT_APP_BACKEND_URL=http://localhost:5000
   REACT_APP_FIREBASE_API_KEY=...
   ```
3. Stop React dev server (`Ctrl+C`)
4. Start again: `npm start`
5. Reload browser: `Ctrl+Shift+R` (hard refresh)

### "Failed to compile" or syntax errors

**Problem**: Invalid JavaScript in components

**Fix**:
1. Check you copied `SpeakingDrillSEN.jsx` correctly
2. Make sure it's in `src\components\` folder
3. Make sure `SpeakingDrillSEN.jsx` is valid file (not `SpeakingDrillSEN.jsx.txt`)
4. Check `App.jsx` for typos in route
5. Check browser console for errors (F12 → Console tab)

### "react-scripts: command not found"

**Problem**: Dependencies not installed

**Fix**:
```
cd Desktop\speech-training\react-app
npm install
npm start
```

---

## Network / Browser Issues

### "Can't connect to backend" (when visiting http://localhost:3000/speaking)

**Checklist**:
- [ ] Flask server running in Command Prompt? (see `http://127.0.0.1:5000`)
- [ ] React server running in Command Prompt? (see `http://localhost:3000`)
- [ ] `.env.local` has `REACT_APP_BACKEND_URL=http://localhost:5000`?
- [ ] Using Chrome or Firefox (best support)?
- [ ] Firewall not blocking port 5000?

**Fixes**:
1. Make sure Flask is running:
   ```
   cd Desktop\speech-training\backend
   venv\Scripts\activate
   python app.py
   # Should show: Running on http://127.0.0.1:5000
   ```

2. Test Flask directly (in browser):
   ```
   http://localhost:5000/api/health
   ```
   Should show: `{"status": "ok"}`

3. Check Windows Defender Firewall:
   - Settings → Privacy & Security → Windows Defender Firewall
   - Advanced → Inbound Rules
   - Look for "Python" → Properties → Allow connection

4. Restart both servers and try again

### "Speech recognition not working"

**Problem**: "No speech detected" error

**Fixes**:
1. **Use Chrome** (best support for Web Speech API)
2. Check microphone:
   - Settings → Privacy → Microphone → Toggle ON
   - Test microphone: https://www.noisli.com/tools/microphone
3. Check browser permissions:
   - Click padlock in URL bar → Site settings → Microphone → Allow
4. Try from quieter environment (background noise causes issues)
5. Speak clearly and directly into mic

### Browser won't load React app (localhost:3000)

**Fixes**:
1. React not running? Restart:
   ```
   cd react-app
   npm start
   ```

2. Wait 30 seconds (React takes time to compile)

3. Browser cache issue? Hard refresh:
   ```
   Ctrl+Shift+R (Windows)
   ```

4. Try different browser (Chrome, Firefox)

---

## Firestore Issues

### "Can't save sessions to Firestore"

**Problem**: Security rules or auth issue

**Fixes**:
1. Check Firestore security rules (Firebase Console):
   ```
   match /speakingSessions/{document=**} {
     allow read, write: if request.auth != null;
   }
   ```

2. Make sure user is authenticated (check Firebase Auth)

3. Check collection name is exact: `speakingSessions`

4. Try creating a document manually in Firebase Console to test

### "Scenarios not loading"

**Problem**: Collection doesn't exist or is empty

**Fixes**:
1. Go to Firebase Console → Firestore
2. Check collection `speakingScenariosSEN` exists (exact name)
3. Add test scenario manually:
   - Collection name: `speakingScenariosSEN`
   - Document ID: auto
   - Fields:
     ```
     title: "Test"
     prompt: "Hello, how are you?"
     category: "greeting"
     visibility: "public"
     ```

---

## General Debugging

### See what Flask is doing

In Flask Command Prompt, you should see logs like:
```
127.0.0.1 - - [22/Jun/2026 10:30:45] "POST /api/evaluate-speech HTTP/1.1" 200 -
```

Errors will show in red. Example:
```
ERROR in app.run_server: 'NoneType' object has no attribute 'create_message'
```

This usually means `ANTHROPIC_API_KEY` is None (not loaded from .env).

### Enable verbose logging

Edit `app.py` and add at top:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Check what React is sending

Open browser DevTools (F12):
- Network tab → look for `POST /api/evaluate-speech`
- Click it → see request body
- See response body

---

## If All Else Fails

### Nuclear Option: Start Fresh

1. Delete `venv\` folder in backend
2. Delete `node_modules\` folder in react-app
3. Reinstall:
   ```
   cd backend
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   
   cd ..\react-app
   npm install
   ```

4. Check `.env` and `.env.local` files exist with content
5. Try again

### Check System Health

```bash
# Verify Python
python --version

# Verify Node.js
node --version
npm --version

# Test internet
ping 8.8.8.8

# Check open ports
netstat -ano | findstr 5000
```

---

## Windows-Specific Tips

### Use Windows Terminal (Better than Command Prompt)

Download from Microsoft Store → "Windows Terminal"
- Better colors
- Tab support
- Easier to use

### Create Shortcuts for Commands

Create `start-flask.bat`:
```batch
@echo off
cd /d %~dp0backend
call venv\Scripts\activate
python app.py
pause
```

Create `start-react.bat`:
```batch
@echo off
cd /d %~dp0react-app
npm start
pause
```

Now just double-click to start!

### Run as Administrator (if needed)

Right-click Command Prompt → "Run as administrator"

Needed for:
- Firewall changes
- Installing/uninstalling Python
- Some system-level debugging

---

## Still Stuck?

**Provide this info when asking for help**:
1. Full error message (copy-paste)
2. What you were doing when it happened
3. Output of: `python --version`, `npm --version`, `python -m pip list`
4. Full `.env` content (hide API key: `sk-ant-***`)

Good luck! 🎤
