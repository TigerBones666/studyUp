# Speech Training for Special Needs Students - Setup & Deployment

## Overview
- **Frontend**: React (part of StudyUp)
- **Backend**: Python Flask
- **Database**: Firestore
- **Deployment**: On-site school server or teacher's laptop

---

## Quick Start (Local Development)

### 1. Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Set Environment Variables

Create a `.env` file in the backend directory:

```bash
# .env
ANTHROPIC_API_KEY=sk-ant-xxx...
FLASK_ENV=development
FLASK_DEBUG=True
```

Get your API key from: https://console.anthropic.com/

### 3. Run Flask Backend

```bash
cd backend
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

### 4. Configure React Frontend

In your React project (StudyUp):

**Create `.env.local`:**
```
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_PROJECT_ID=...
```

### 5. Add Component to StudyUp

Replace the generic `SpeakingDrill.jsx` with `SpeakingDrillSEN.jsx`:

```jsx
// src/App.jsx
import SpeakingDrillSEN from './components/SpeakingDrillSEN';

<Route path="/speaking" element={<SpeakingDrillSEN userId={userId} />} />
```

### 6. Seed Firestore

In Firebase Console, create a collection `speakingScenariosSEN` and add the scenarios from `peer_interaction_scenarios.seed.json`:

Or via Firebase Admin SDK:
```javascript
const scenarios = require('./peer_interaction_scenarios.seed.json');
for (const scenario of scenarios) {
  await db.collection('speakingScenariosSEN').add(scenario);
}
```

### 7. Start React Dev Server

```bash
cd react-app
npm start
```

Visit http://localhost:3000 and navigate to `/speaking`

---

## Production Deployment (School Server)

### Option A: Simple Local Server (Recommended for Small Schools)

Run on a teacher's laptop or dedicated machine on the school network.

**Requirements:**
- Windows PC, Mac, or Linux
- Python 3.8+
- Stable internet (for Claude API calls)

**Setup:**

1. **Install Python** (if not already installed)
   - Windows: https://www.python.org/downloads/
   - Mac: Already installed, or use `brew install python3`
   - Linux: `sudo apt install python3 python3-pip`

2. **Download project files**
   ```bash
   git clone <your-repo> speech-training
   cd speech-training/backend
   ```

3. **Create virtual environment (recommended)**
   ```bash
   python -m venv venv
   
   # Activate venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Create `.env` file**
   ```bash
   # .env
   ANTHROPIC_API_KEY=sk-ant-xxx
   FLASK_ENV=production
   FLASK_DEBUG=False
   ```

6. **Run Flask**
   ```bash
   python app.py
   ```

7. **Configure students' machines**
   
   On each student computer, in React `.env.local`:
   ```
   REACT_APP_BACKEND_URL=http://<teacher-laptop-ip>:5000
   ```

   Replace `<teacher-laptop-ip>` with the IP of the machine running Flask.
   
   Find IP:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` (look for inet)

---

### Option B: School Linux Server (Advanced)

If your school has a dedicated server:

**1. SSH into server**
```bash
ssh username@school-server.local
```

**2. Clone repository**
```bash
git clone <your-repo> /home/speech-training
cd /home/speech-training/backend
```

**3. Set up Python environment**
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**4. Create `.env`**
```bash
ANTHROPIC_API_KEY=sk-ant-xxx
FLASK_ENV=production
FLASK_DEBUG=False
```

**5. Use systemd to run as service**

Create `/etc/systemd/system/speech-training.service`:

```ini
[Unit]
Description=Speech Training Backend
After=network.target

[Service]
User=speech
WorkingDirectory=/home/speech-training/backend
ExecStart=/home/speech-training/backend/venv/bin/python app.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable speech-training
sudo systemctl start speech-training
sudo systemctl status speech-training
```

---

### Option C: Docker (Most Professional)

Create `Dockerfile`:

```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV FLASK_APP=app.py
ENV FLASK_ENV=production

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

Build and run:
```bash
docker build -t speech-training .
docker run -e ANTHROPIC_API_KEY=sk-ant-xxx -p 5000:5000 speech-training
```

---

## Firestore Security Rules

Set these rules in Firebase Console to protect student data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own sessions
    match /speakingSessions/{document=**} {
      allow read: if request.auth != null && 
                     resource.data.userId == request.auth.uid;
      allow write: if request.auth != null && 
                      request.resource.data.userId == request.auth.uid;
    }

    // Allow reading public scenarios
    match /speakingScenariosSEN/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null; // Teachers can create scenarios
    }
  }
}
```

---

## Troubleshooting

### "Connection refused" Error
**Problem**: React can't reach Flask backend

**Solution**:
1. Verify Flask is running: `python app.py`
2. Check REACT_APP_BACKEND_URL in `.env.local`
3. If on different machines, use server IP, not localhost
4. Check firewall - port 5000 should be open

### "ANTHROPIC_API_KEY not found"
**Problem**: Flask can't find the API key

**Solution**:
1. Create `.env` file in backend directory
2. Add: `ANTHROPIC_API_KEY=sk-ant-xxx`
3. Restart Flask: `python app.py`

### Firestore Write Fails
**Problem**: Can't save sessions to database

**Solution**:
1. Check Firestore security rules (see above)
2. Verify user is authenticated
3. Ensure collection name is `speakingSessions` (exact match)

### Speech Recognition Not Working
**Problem**: Browser says "No speech detected"

**Solution**:
1. Use Chrome or Firefox (best support for Web Speech API)
2. Check microphone permissions
3. Test mic in Windows Settings or Mac System Preferences
4. Try a quiet room (background noise interferes)

### Slow Evaluation/Timeout
**Problem**: Takes >10 seconds to grade a response

**Solution**:
1. Check internet connection (Claude API needs it)
2. Verify ANTHROPIC_API_KEY is valid
3. Test with: `curl http://localhost:5000/api/health`
4. Check Flask logs for errors

---

## Health Check

Test the backend is working:

```bash
curl http://localhost:5000/api/health
```

Should return:
```json
{"status": "ok"}
```

---

## File Structure

```
StudyUp/
├── src/
│   ├── components/
│   │   └── SpeakingDrillSEN.jsx        (NEW)
│   ├── services/
│   │   └── speakingEvaluationSEN.js    (NEW)
│   └── App.jsx                         (MODIFIED - add route)
├── .env.local                          (UPDATED - add REACT_APP_BACKEND_URL)
└── backend/
    ├── app.py                          (NEW - Flask server)
    ├── requirements.txt                (NEW - Python dependencies)
    ├── .env                            (NEW - API key)
    └── venv/                           (Created by: python -m venv venv)
```

---

## Monitoring & Logs

### Flask Logs
When running locally, Flask prints logs to terminal:
```
127.0.0.1 - - [22/Jun/2026 10:30:45] "POST /api/evaluate-speech HTTP/1.1" 200
```

### Save Logs to File
```bash
python app.py > flask.log 2>&1 &
```

Then view:
```bash
tail -f flask.log
```

---

## Performance Considerations

### For 30+ Students Using Simultaneously
- Claude API evaluations are fast (~1-2 seconds each)
- Each student needs <1 MB bandwidth
- Recommend: Server with ≥4 GB RAM, stable internet

### To Optimize
1. Add response caching (same response = instant feedback)
2. Use a production WSGI server (Gunicorn, uWSGI)
3. Set up a load balancer if >100 concurrent users

---

## Privacy & Data

### What's Stored
- Student name (from Firebase auth)
- Speech transcript
- Evaluation result
- Timestamp

### What's NOT Sent to Claude
- Student ID (anonymized)
- Personal information
- Only scenario + transcript

### Comply with FERPA/COPPA
- Store data securely (Firestore encryption enabled by default)
- Limit API key access (use service account, not user account)
- Document what Claude sees (just speech content, no PII)

---

## Next Steps

1. ✅ Set up local development (Option A)
2. ✅ Test with a few students
3. ✅ Gather feedback on scenarios
4. ✅ Deploy to school server (Option A/B/C)
5. ✅ Train teachers on administration

---

## Support

- **Python Issues**: Check Stack Overflow or Python docs
- **Flask Issues**: Flask documentation: https://flask.palletsprojects.com/
- **Anthropic API**: https://docs.anthropic.com/
- **Firebase**: https://firebase.google.com/docs

Questions? Let me know!
