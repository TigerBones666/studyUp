# 🎤 Speech Training for Special Needs Students

A web-based speech practice tool for high school students with special needs. Students practice peer interaction scenarios, speak their responses, and get immediate AI-powered feedback.

## Features

✅ **Peer Interaction Focus** - Greetings, small talk, expressing opinions, asking for help  
✅ **Supportive Feedback** - Encouraging, non-judgmental grading  
✅ **AI-Powered Evaluation** - Claude API grades responses as Pass/Fail  
✅ **Text-to-Speech** - Machine speaks scenarios & feedback aloud  
✅ **Speech-to-Text** - Built-in Web Speech API (free)  
✅ **Progress Tracking** - Results stored in Firestore  
✅ **Teacher-Friendly** - Run on school server or teacher's laptop  

---

## Tech Stack

| Part | Technology |
|------|-----------|
| Frontend | React (part of StudyUp) |
| Backend | Python Flask |
| Speech Recognition | Web Speech API (browser) |
| Speech Synthesis | Web Speech API (browser) |
| AI Evaluation | Anthropic Claude API |
| Database | Firestore |
| Deployment | Local server or school server |

---

## Files Overview

### React Components
- **`SpeakingDrillSEN.jsx`** - Main UI component (accessibility-focused, large buttons)
- **`useSpeechRecognition.js`** - Hook for Web Speech API
- **`speakingEvaluationSEN.js`** - Service to call Python backend

### Python Backend
- **`app.py`** - Flask server with `/api/evaluate-speech` endpoint
- **`requirements.txt`** - Python dependencies
- **`.env.example`** - Template for environment variables

### Data & Scenarios
- **`peer_interaction_scenarios.seed.json`** - 15 curated scenarios for peer interaction practice

### Documentation
- **`DEPLOYMENT_GUIDE_SEN.md`** - Complete setup & deployment instructions

---

## Quick Start (5 minutes)

### 1. Backend Setup

```bash
# 1. Get API key from https://console.anthropic.com/
# 2. Create .env file:
ANTHROPIC_API_KEY=sk-ant-xxx

# 3. Install Python packages
pip install -r requirements.txt

# 4. Run Flask server
python app.py
# Should see: Running on http://127.0.0.1:5000
```

### 2. Frontend Setup

In your React project (StudyUp):

```bash
# 1. Copy SpeakingDrillSEN.jsx to src/components/
# 2. Copy speakingEvaluationSEN.js to src/services/
# 3. Create .env.local:
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_PROJECT_ID=...

# 4. Add route to App.jsx:
import SpeakingDrillSEN from './components/SpeakingDrillSEN';
<Route path="/speaking" element={<SpeakingDrillSEN userId={userId} />} />

# 5. Start React
npm start
```

### 3. Firestore Setup

In Firebase Console:
1. Create collection: `speakingScenariosSEN`
2. Paste scenarios from `peer_interaction_scenarios.seed.json`

### 4. Test It!

1. Open http://localhost:3000/speaking
2. Select a scenario
3. Click "🎤 Start Talking"
4. Say your response
5. Get feedback!

---

## How It Works

```
User speaks → Web Speech API transcribes → Sent to Python backend
                                                      ↓
Claude API grades the response → Returns Pass/Fail + feedback
                                                      ↓
React displays result + speaks feedback aloud
                                                      ↓
Result saved to Firestore for progress tracking
```

---

## Scenarios Included

- Greeting a classmate
- Joining a conversation
- Asking to sit at lunch
- Sharing opinions
- Talking about hobbies
- Giving compliments
- Making plans
- Responding to jokes
- Asking for help
- Saying goodbye
- ...and 5 more

---

## Deployment

### Local (Best for Testing)
Just run `python app.py` - that's it!

### School Server
See `DEPLOYMENT_GUIDE_SEN.md` for:
- Option A: Simple local server (teacher's laptop)
- Option B: Linux server with systemd
- Option C: Docker container

---

## Browser Support

- ✅ Chrome (best)
- ✅ Firefox
- ✅ Safari
- ❌ Internet Explorer (use Chrome!)

Requires microphone access in browser.

---

## Customization

### Add Your Own Scenarios

In Firebase Console, create a new document in `speakingScenariosSEN`:
```json
{
  "title": "Your Scenario Title",
  "prompt": "The scenario description here",
  "category": "peer_interaction",
  "visibility": "public",
  "createdAt": "2026-06-22T00:00:00Z"
}
```

### Change Feedback Style

Edit the evaluation prompt in `app.py` to be more/less detailed, formal/casual, etc.

### Add New Scenario Categories

In `app.py`, add new key to `EVALUATION_PROMPTS` dict:
```python
EVALUATION_PROMPTS = {
    'peer_interaction': '...',
    'your_category': 'Your custom evaluation prompt...'
}
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Can't connect to backend" | Make sure `python app.py` is running, check `REACT_APP_BACKEND_URL` |
| "No speech detected" | Use Chrome, check microphone, try quieter room |
| "API key error" | Create `.env` file with `ANTHROPIC_API_KEY=sk-ant-xxx` |
| "Firestore not saving" | Check security rules, verify user is authenticated |

See `DEPLOYMENT_GUIDE_SEN.md` for more troubleshooting.

---

## Cost

- **Claude API**: ~$0.01 per student evaluation (20-50 evaluations = $0.20-$0.50)
- **Anthropic Free Trial**: $5 credits (covers ~500 evaluations)
- **Firestore**: Free tier covers 50K reads/month (plenty for small class)
- **Web Speech API**: Free (built into browser)

---

## Privacy & Safety

- Student speech transcripts are sent to Claude for evaluation only
- No names/IDs sent to Claude (anonymous evaluation)
- Results stored securely in Firestore
- Teachers control what data is accessible
- No personal data shared outside your school

---

## Teacher Dashboard Ideas (Future)

Track student progress:
- Pass rate by scenario
- Most/least confident topics
- Time series (improvement over weeks)
- Class statistics (aggregate)

Want me to build this? Let me know!

---

## Questions?

See:
- `DEPLOYMENT_GUIDE_SEN.md` - Full setup & deployment
- `app.py` - Backend code (well-commented)
- `SpeakingDrillSEN.jsx` - Frontend UI code

---

**Kevin**, you've got a great idea. This tool can really help these teens develop confidence in social communication. Let me know how the rollout goes! 🎤
