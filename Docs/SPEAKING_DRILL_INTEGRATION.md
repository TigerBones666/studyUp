# Speaking Drill Integration Guide for StudyUp

## Overview
The Speaking Drill is a new module in StudyUp that lets you practice situational responses (job interviews, customer service, presentations, etc.). The machine grades your speech response using Claude API and gives feedback.

---

## Setup Steps

### 1. Install Dependencies
```bash
npm install @anthropic-ai/sdk
# (already have firebase, so no need to reinstall)
```

### 2. Add Files to Your Project

```
StudyUp/
├── src/
│   ├── components/
│   │   ├── SpeakingDrill.jsx          (NEW)
│   │   └── [existing modules]
│   ├── hooks/
│   │   ├── useSpeechRecognition.js    (NEW)
│   │   └── [existing hooks]
│   ├── services/
│   │   ├── speakingEvaluation.js      (NEW)
│   │   └── [existing services]
│   └── App.jsx                        (MODIFY - add navigation)
├── functions/
│   ├── evaluateSpeech.js              (NEW)
│   └── [existing functions]
└── netlify.toml                       (already exists)
```

### 3. Firestore Schema

Add these Firestore collections:

**Collection: `speakingScenarios`**
```
- id (auto-generated)
- title: string
- prompt: string
- category: string ("job_interview", "customer_service", "presentation", etc.)
- createdBy: string (userId)
- visibility: string ("public" | "user" | userId)
- createdAt: timestamp
```

**Collection: `speakingSessions`**
```
- id (auto-generated)
- userId: string
- scenarioId: string (reference to speakingScenarios)
- scenarioTitle: string
- userTranscript: string
- evaluation: {
    passed: boolean,
    feedback: string
  }
- timestamp: timestamp
- passed: boolean
```

### 4. Environment Variables

Add to your `.env.local`:
```
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_PROJECT_ID=...
# (your existing Firebase vars)

# Netlify sets this automatically, but verify in Netlify dashboard:
ANTHROPIC_API_KEY=sk-ant-...
```

### 5. Seed Initial Scenarios

Run this in Firestore console to add starter scenarios:

```javascript
// In Firebase Console > Firestore > speakingScenarios > Add Document
[
  {
    "title": "Job Interview: Tell Me About Yourself",
    "prompt": "Walk into a tech company's HR interview. The interviewer asks: 'So, tell me about yourself and why you're interested in this role.'",
    "category": "job_interview",
    "visibility": "public",
    "createdAt": new Date()
  },
  // ... (see speakingScenarios.seed.json for full list)
]
```

Or use the Firebase Admin SDK:
```javascript
const scenarios = require('./speakingScenarios.seed.json');
for (const scenario of scenarios) {
  await db.collection('speakingScenarios').add(scenario);
}
```

---

## Integration into StudyUp App

### In `App.jsx`, add navigation:

```jsx
import SpeakingDrill from './components/SpeakingDrill';

function App() {
  return (
    <Router>
      <Routes>
        {/* Existing routes */}
        <Route path="/study" element={<StudyHub />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* NEW: Speaking Drill */}
        <Route path="/speaking" element={<SpeakingDrill userId={userId} />} />
      </Routes>
    </Router>
  );
}
```

### Add to navigation menu:

```jsx
// In your navbar/menu component
<NavLink to="/speaking">
  🎤 Speaking Practice
</NavLink>
```

---

## XP Integration (Speaking Skill Tracker)

### Option A: Automatic XP Award

Modify `SpeakingDrill.jsx` after evaluation is stored:

```javascript
// In handleStopRecording(), after storing evaluation:
if (evaluation.passed) {
  // Award XP to "Speaking" skill
  await addXpEntry({
    userId,
    skillName: 'Speaking',
    xpEarned: 10,
    reason: `Passed: ${currentScenario.title}`,
    timestamp: new Date()
  });
  
  // Update user's Speaking skill XP total
  const userSkillsRef = doc(db, 'users', userId, 'skills', 'Speaking');
  await updateDoc(userSkillsRef, {
    totalXp: increment(10),
    practiceCount: increment(1)
  });
}
```

### Option B: Manual Award

Add a button after passing:
```jsx
{evaluation.passed && (
  <button onClick={() => awardXp(10, 'Speaking')}>
    💰 Claim XP
  </button>
)}
```

---

## Netlify Function Setup

The `evaluateSpeech.js` function runs serverless. Make sure:

1. **File location**: `functions/evaluateSpeech.js`
2. **Handler name**: `exports.handler`
3. **netlify.toml** includes:
   ```toml
   [functions]
   node_bundler = "esbuild"
   ```

4. **ANTHROPIC_API_KEY** is set in Netlify dashboard:
   - Go to Site Settings > Build & Deploy > Environment
   - Add `ANTHROPIC_API_KEY=sk-ant-...`

5. **Test locally**:
   ```bash
   netlify dev
   # Opens http://localhost:8888
   ```

---

## Usage Flow

1. **User navigates** to `/speaking`
2. **Selects a scenario** or creates one
3. **Clicks "Hear Scenario"** → Web Speech API speaks the prompt
4. **Clicks "Start Speaking"** → Web Speech API records
5. **Speaks their response** → Real-time transcript displays
6. **Clicks "Stop & Evaluate"** → Sends transcript + prompt to Claude
7. **Claude grades** it as Pass/Fail with feedback
8. **Machine speaks** the feedback aloud
9. **Result stored** in Firestore under `speakingSessions`
10. **(Optional) XP awarded** to Speaking skill

---

## Customization Ideas

### 1. Add Progress Tracking
```javascript
// Dashboard: show Speaking progress
<SpeakingProgress userId={userId} />
// Displays: scenarios attempted, pass rate, categories practiced
```

### 2. Category Filtering
```jsx
<div className="category-filter">
  {['job_interview', 'customer_service', 'presentation'].map(cat => (
    <button onClick={() => filterByCategory(cat)}>
      {cat}
    </button>
  ))}
</div>
```

### 3. Custom Rubric
Modify the Claude prompt in `evaluateSpeech.js` to use a different rubric. Example for customer service:
```javascript
const rubricPrompt = `
Evaluate this customer service response on:
- Empathy: Does it acknowledge the customer's frustration?
- Solution: Does it offer a concrete resolution?
- Professionalism: Is the tone appropriate?
`;
```

### 4. Difficulty Levels
Add `difficulty` field to scenarios:
```javascript
{
  "title": "...",
  "prompt": "...",
  "difficulty": "beginner" | "intermediate" | "advanced",
  ...
}
```

### 5. AI-Generated Scenarios
Instead of hand-coding, have Claude generate scenarios:
```javascript
const generateScenario = async (category) => {
  const response = await fetch('/.netlify/functions/generateScenario', {
    body: JSON.stringify({ category })
  });
  return response.json();
};
```

---

## Browser Compatibility

Web Speech API support:
- ✅ Chrome/Edge (best)
- ✅ Firefox (good)
- ✅ Safari (good)
- ❌ IE (not supported)

Add fallback for unsupported browsers:
```jsx
if (!isSupported) {
  return <p>Your browser doesn't support speech recognition. Use Chrome, Firefox, or Safari.</p>;
}
```

---

## Troubleshooting

### "No speech detected"
- Check browser microphone permissions
- Ensure quiet environment
- Try a different browser (Chrome is most reliable)

### Evaluation returns error
- Check ANTHROPIC_API_KEY in Netlify dashboard
- Verify Netlify function logs: `netlify functions:log evaluateSpeech`
- Test locally with `netlify dev`

### Transcript is garbled
- Web Speech API sometimes struggles with accents or background noise
- Consider adding Whisper API as fallback if needed

### Firestore write fails
- Verify security rules allow authenticated users to write to `speakingSessions`
- Check user is logged in before component renders

---

## Next Steps

1. Deploy to Netlify
2. Seed scenarios in Firestore
3. Test with Chrome + microphone
4. Integrate XP tracking
5. Gather feedback & iterate on rubric

Good luck, Kevin! 🎤
