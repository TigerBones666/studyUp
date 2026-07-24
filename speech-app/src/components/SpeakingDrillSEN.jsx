import React, { useState, useEffect, useRef } from 'react';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import useSpeechRecognition from '../hooks/useSpeechRecognition';
import { callClaude, getSubjectMilestone, getSubjectPrevMilestone } from '../data/constants';

// `opening` is a hand-written first line for a natural, consistent start to
// each scenario — all set in real public places a student is likely to
// actually encounter. Every reply after that is generated live by Claude
// based on what the student actually said, so the conversation is genuinely
// tailored, not scripted. See advanceToNextTurn().
const SEED_SCENARIOS = [
  // ── Food & Dining ──────────────────────────────────────────
  { title: 'Ordering at a Restaurant', category: 'food_and_dining', prompt: 'The waiter comes to your table. Order your meal clearly and politely, including any special requests.', turns: 5,
    opening: "Hi there! Welcome in. Can I start you off with something to drink?" },
  { title: 'Ordering at a Fast Food Counter', category: 'food_and_dining', prompt: "You're at the counter of a fast food restaurant, ready to order lunch.", turns: 4,
    opening: "Hi, welcome in! What can I get started for you today?" },
  { title: 'Ordering a Drink at a Coffee Shop', category: 'food_and_dining', prompt: 'You step up to the counter to order your coffee.', turns: 4,
    opening: "Hey there! What can I get for you today?" },
  { title: 'Getting a Table at a Busy Restaurant', category: 'food_and_dining', prompt: 'You arrive at a busy restaurant and need to get a table.', turns: 4,
    opening: "Hi there! How many in your party today?" },
  { title: 'Asking About a Menu Item', category: 'food_and_dining', prompt: "You're not sure what's in one of the dishes and want to ask before ordering.", turns: 4,
    opening: "Take your time looking over the menu — let me know if you have any questions!" },
  { title: 'Sending Food Back Politely', category: 'food_and_dining', prompt: 'Your order came out wrong. You need to let your server know without being rude.', turns: 4,
    opening: "How's everything tasting so far?" },
  { title: 'Ordering at an Ice Cream Shop', category: 'food_and_dining', prompt: "You're deciding what flavor and size to get.", turns: 4,
    opening: "Welcome in! What flavor can I scoop for you today?" },
  { title: 'Splitting the Bill with Friends', category: 'food_and_dining', prompt: 'The check arrives and you need to sort out who owes what with your friends.', turns: 4,
    opening: "Here's your check whenever you're ready — just let me know how you'd like to split it!" },
  { title: 'Picking Up a Takeout Order', category: 'food_and_dining', prompt: 'You arrive at the restaurant to pick up an order you called in.', turns: 4,
    opening: "Hi there, do you have a pickup order with us today?" },

  // ── Shopping & Errands ──────────────────────────────────────
  { title: 'Checking Out at the Grocery Store', category: 'shopping_and_errands', prompt: "You're at the checkout with a cart full of groceries.", turns: 4,
    opening: "Hi there! Did you find everything okay today?" },
  { title: 'Returning an Item to a Shop', category: 'shopping_and_errands', prompt: "You bought a shirt that doesn't fit and need to return or exchange it.", turns: 4,
    opening: "Hi there, welcome back! What can I help you with today?" },
  { title: 'Asking a Store Employee for Help', category: 'shopping_and_errands', prompt: "You can't find something in the store and need help.", turns: 4,
    opening: "Hi, are you finding everything okay?" },
  { title: 'Buying Stamps at the Post Office', category: 'shopping_and_errands', prompt: 'You need to mail a package and buy some stamps.', turns: 4,
    opening: "Next in line! What can I help you with today?" },
  { title: 'Picking Up a Prescription at the Pharmacy', category: 'shopping_and_errands', prompt: "You're picking up medicine the doctor prescribed.", turns: 4,
    opening: "Hi there, what name is the prescription under?" },
  { title: 'Asking About a Price or Discount', category: 'shopping_and_errands', prompt: "You want to ask if an item is on sale or if there's a discount available.", turns: 4,
    opening: "Let me know if you have any questions about anything!" },
  { title: "Handling a Cashier's Mistake", category: 'shopping_and_errands', prompt: 'The cashier gave you the wrong change and you need to point it out.', turns: 4,
    opening: "Here's your change, have a great day!" },
  { title: 'Depositing a Check at the Bank', category: 'shopping_and_errands', prompt: 'You need to make a deposit at the bank counter.', turns: 4,
    opening: "Hi there, how can I help you today?" },
  { title: 'Asking Where Something Is in a Store', category: 'shopping_and_errands', prompt: "You're looking for an item and can't find the right aisle.", turns: 4,
    opening: "Hi there, can I help you find something?" },

  // ── Appointments & Services ─────────────────────────────────
  { title: "Checking In at the Doctor's Office", category: 'appointments_and_services', prompt: "You arrive at the front desk for a doctor's appointment.", turns: 4,
    opening: "Hi there, do you have an appointment with us today?" },
  { title: 'Making a Phone Call to Book an Appointment', category: 'appointments_and_services', prompt: 'You need to call and schedule a haircut or checkup.', turns: 4,
    opening: "Hello, thanks for calling! How can I help you today?" },
  { title: 'Getting a Haircut', category: 'appointments_and_services', prompt: "You're in the chair and the stylist wants to know what you'd like done.", turns: 4,
    opening: "So, what are we doing for you today?" },
  { title: 'Checking In at the Dentist', category: 'appointments_and_services', prompt: 'You arrive for a dental cleaning appointment.', turns: 4,
    opening: "Hi there, what's your name for check-in?" },
  { title: 'Talking to a Mechanic About Your Car', category: 'appointments_and_services', prompt: "Something's wrong with your car and you're dropping it off at the shop.", turns: 4,
    opening: "Hi there, what seems to be the problem with your car today?" },
  { title: 'Renewing Your ID at the DMV', category: 'appointments_and_services', prompt: "You're at the counter to renew your license or ID.", turns: 4,
    opening: "Next! What are you here for today?" },
  { title: 'Explaining a Symptom to a Nurse', category: 'appointments_and_services', prompt: "The nurse is asking about how you've been feeling.", turns: 4,
    opening: "So, what brings you in today?" },
  { title: 'Rescheduling an Appointment', category: 'appointments_and_services', prompt: 'You need to call and change the time of an appointment.', turns: 4,
    opening: "Hi there, thanks for calling — how can I help?" },
  { title: 'Checking Out After a Doctor Visit', category: 'appointments_and_services', prompt: "You're at the front desk after finishing your appointment.", turns: 4,
    opening: "All set! Did you want to go ahead and schedule your next visit?" },

  // ── Transportation ───────────────────────────────────────────
  { title: 'Buying a Bus Ticket', category: 'transportation', prompt: 'You need to take the bus to the town centre.', turns: 4,
    opening: "Morning! Where are you headed today?" },
  { title: 'Asking for Directions in Public', category: 'transportation', prompt: "You're lost and need to ask a stranger for directions.", turns: 4,
    opening: "Hi there — you looked a little lost. Can I help you find something?" },
  { title: 'Checking In at the Airport', category: 'transportation', prompt: "You're at the counter checking in for your flight.", turns: 4,
    opening: "Hi there, can I see your ID and confirmation number?" },
  { title: 'Getting in a Rideshare Car', category: 'transportation', prompt: 'Your rideshare driver has just arrived to pick you up.', turns: 4,
    opening: "Hey! Are you the one who called for a ride?" },
  { title: 'Asking the Bus Driver Which Stop Is Yours', category: 'transportation', prompt: 'You want to make sure you get off at the right stop.', turns: 4,
    opening: "Where you headed today?" },
  { title: 'Finding Your Seat on a Train', category: 'transportation', prompt: 'You board the train and the conductor is checking tickets.', turns: 4,
    opening: "Tickets, please — can I see yours?" },
  { title: 'Asking a Parking Attendant for Help', category: 'transportation', prompt: "You can't find your car in a big parking garage.", turns: 4,
    opening: "Hi there, can I help you with something?" },
  { title: 'Calling to Book a Taxi', category: 'transportation', prompt: 'You need to call and arrange a taxi pickup.', turns: 4,
    opening: "Hello, taxi service — where can we pick you up?" },

  // ── Leisure & Community ─────────────────────────────────────
  { title: 'Buying Movie Tickets', category: 'leisure_and_community', prompt: "You're at the box office buying tickets for a movie.", turns: 4,
    opening: "Hi there, what movie can I get you tickets for?" },
  { title: 'Checking Out Books at the Library', category: 'leisure_and_community', prompt: "You're at the library counter with some books to check out.", turns: 4,
    opening: "Hi there, did you find everything you were looking for?" },
  { title: 'Joining a Club or Group', category: 'leisure_and_community', prompt: "You want to join a class or club activity you're interested in.", turns: 4,
    opening: "Hi! Are you interested in joining us today?" },
  { title: 'Asking About a Gym Membership', category: 'leisure_and_community', prompt: "You're asking the front desk about signing up for a membership.", turns: 4,
    opening: "Hi there, are you looking to sign up for a membership today?" },
  { title: 'Talking to a Museum Guide', category: 'leisure_and_community', prompt: "You have a question about one of the exhibits.", turns: 4,
    opening: "Welcome! Let me know if you have any questions about the exhibit." },
  { title: 'Ordering at a Food Truck', category: 'leisure_and_community', prompt: "You're ordering lunch from a food truck at a local festival.", turns: 4,
    opening: "Hey there! What can I get started for you?" },
  { title: 'Asking to Share a Table at a Crowded Café', category: 'leisure_and_community', prompt: 'All the tables are full and you need to ask to share one.', turns: 4,
    opening: "Oh, sure — go ahead and have a seat!" },
  { title: 'Buying a Ticket at an Amusement Park', category: 'leisure_and_community', prompt: "You're at the ticket booth at the entrance.", turns: 4,
    opening: "Hi there, how many tickets today?" },
  { title: 'Checking In at a Hotel Front Desk', category: 'leisure_and_community', prompt: "You've just arrived at your hotel.", turns: 4,
    opening: "Welcome! Do you have a reservation with us?" },
];

const CATEGORIES = [
  { key: 'food_and_dining',          label: 'Food & Dining',              emoji: '🍽️' },
  { key: 'shopping_and_errands',     label: 'Shopping & Errands',         emoji: '🛍️' },
  { key: 'appointments_and_services', label: 'Appointments & Services',   emoji: '🗓️' },
  { key: 'transportation',           label: 'Transportation',             emoji: '🚌' },
  { key: 'leisure_and_community',    label: 'Leisure & Community',        emoji: '🎉' },
];

// Per-turn XP (each scenario is now a multi-turn mini-conversation)
const XP_PASS = 8;
const XP_PASS_WITH_HINT = 5;
const XP_ATTEMPT = 3;
// Bonus XP awarded once for the whole conversation at the end
const XP_CONVO_BONUS_PASS = 20;
const XP_CONVO_BONUS_ATTEMPT = 10;
// Each scenario plays out as a mini-conversation of this many student turns
const MIN_TURNS = 4;
const MAX_TURNS = 5;
const pickTurnCount = () => MIN_TURNS + Math.floor(Math.random() * (MAX_TURNS - MIN_TURNS + 1));

// Short, low-friction reactions spoken (and flashed on screen) after every single
// response, so the student gets quick feedback without breaking the flow of the
// conversation — the full explanation still lives in the practice thread.
const SHORT_PASS_PHRASES = ['Nice!', 'Good job!', 'Great!', 'Well done!', 'Nice one!'];
const SHORT_FAIL_PHRASES = ['Not quite.', 'Keep trying!', 'Almost!', "Let's try that again."];
const pickShortPhrase = (passed) => {
  const pool = passed ? SHORT_PASS_PHRASES : SHORT_FAIL_PHRASES;
  return pool[Math.floor(Math.random() * pool.length)];
};

const SpeakingDrillSEN = ({ userId = 'guest', onXP, currentUser, isGuest, speechData }) => {
  const [scenarios, setScenarios] = useState([]);
  const [currentScenario, setCurrentScenario] = useState(null);
  const [userTranscript, setUserTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newCategory, setNewCategory] = useState('food_and_dining');
  const [saving, setSaving] = useState(false);

  // Gate: nothing speaks until the student explicitly clicks Start.
  const [started, setStarted] = useState(false);
  // Adjustable speech rate — starts noticeably slower than the old fixed ~0.9-0.95.
  const [speechRate, setSpeechRate] = useState(0.6);

  // Gamification
  const [scenarioResults, setScenarioResults] = useState({});
  const [consecutiveStreak, setConsecutiveStreak] = useState(0);
  const [sessionXP, setSessionXP] = useState(0);
  const [xpPopup, setXpPopup] = useState(null);

  // Category overview
  const [showCategoryView, setShowCategoryView] = useState(false);
  const [focusedCategory, setFocusedCategory] = useState(null);
  const categoryRefs = useRef({});

  // ── New features ──────────────────────────────────────────
  // 1. Conversation history (always tracked; display is optional via toggle)
  const [conversationHistory, setConversationHistory] = useState([]);
  const [showConversationHistory, setShowConversationHistory] = useState(false);
  const conversationEndRef = useRef(null);

  // Hints (loaded on scenario select, revealed on demand only)
  const [vocabularyBanks, setVocabularyBanks] = useState({});
  const [hintIndex, setHintIndex] = useState(0);
  const [hintUsedThisAttempt, setHintUsedThisAttempt] = useState(false);

  // 2. Hands-free timed response cycle (replaces the manual "touch to speak" button)
  // countdown !== null while we're waiting for the student to start talking.
  const [countdown, setCountdown] = useState(null);
  const countdownIntervalRef = useRef(null);
  const noResponseTimeoutRef = useRef(null);
  const silenceTimeoutRef = useRef(null);
  const retryTimeoutRef = useRef(null);
  const cycleTokenRef = useRef(0); // invalidated whenever the scenario changes, so stale timers/callbacks no-op
  const currentScenarioRef = useRef(null);

  // 3. Each scenario is now a mini-conversation of several student turns.
  // npcLine is whatever the "other person" just said and the student is responding to.
  const [npcLine, setNpcLine] = useState('');
  const [turnNumber, setTurnNumber] = useState(1);
  const [totalTurns, setTotalTurns] = useState(MIN_TURNS);
  const [overallResult, setOverallResult] = useState(null); // set once the whole conversation is scored
  const [introMessage, setIntroMessage] = useState(null); // "Let's practice... get ready" lead-in, shown while spoken
  const [turnBadge, setTurnBadge] = useState(null); // brief visual "Nice!" / "Not quite" flash after each response
  const [isPaused, setIsPaused] = useState(false); // freezes the timer/listening/audio until resumed
  const convRef = useRef({ npcLine: '', turnNumber: 1, totalTurns: MIN_TURNS });
  const conversationHistoryRef = useRef([]); // mirrors conversationHistory for use inside async callbacks
  // ─────────────────────────────────────────────────────────

  const { isListening, startListening, stopListening, transcript } = useSpeechRecognition();

  const clearAllTimers = () => {
    clearInterval(countdownIntervalRef.current);
    clearTimeout(noResponseTimeoutRef.current);
    clearTimeout(silenceTimeoutRef.current);
    clearTimeout(retryTimeoutRef.current);
  };

  // Keeps render state and the ref (used by async callbacks) in sync.
  const updateConv = (patch) => {
    convRef.current = { ...convRef.current, ...patch };
    if ('npcLine' in patch) setNpcLine(patch.npcLine);
    if ('turnNumber' in patch) setTurnNumber(patch.turnNumber);
    if ('totalTurns' in patch) setTotalTurns(patch.totalTurns);
  };

  const appendHistory = (record) => {
    conversationHistoryRef.current = [...conversationHistoryRef.current, record];
    setConversationHistory(conversationHistoryRef.current);
    return conversationHistoryRef.current;
  };

  const scaffoldKey = (scenario, turnNum) => `${scenario.id}::${turnNum}`;

  useEffect(() => { currentScenarioRef.current = currentScenario; }, [currentScenario]);

  useEffect(() => {
    loadScenarios();
    if (userId !== 'guest') loadScenarioResults();
    // Cancel any in-progress speech when the component unmounts
    return () => { window.speechSynthesis.cancel(); clearAllTimers(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const pickBestVoice = (available) => {
      const priority = [
        v => v.name.includes('Google'),
        v => v.name.includes('Natural'),
        v => v.name.includes('Neural'),
        v => v.name.includes('Online'),
        v => v.name.includes('Zira'),
        v => !v.name.includes('David'),
      ];
      for (const test of priority) {
        const match = available.find(test);
        if (match) return match;
      }
      return available[0];
    };
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
      setVoices(available);
      if (available.length > 0 && !selectedVoice) setSelectedVoice(pickBestVoice(available));
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { setUserTranscript(transcript); }, [transcript]);

  // Auto-scroll to latest conversation turn
  useEffect(() => {
    if (conversationHistory.length > 0) {
      conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationHistory]);

  const loadScenarios = async () => {
    // Guests are unauthenticated — bypass Firestore entirely and use local seed data
    if (userId === 'guest') {
      const guestScenarios = SEED_SCENARIOS.map((s, i) => ({ ...s, id: `seed-${i}` }));
      setScenarios(guestScenarios);
      selectScenarioOnly(guestScenarios[0]);
      return;
    }
    try {
      const q = query(collection(db, 'speakingScenariosSEN'), where('visibility', 'in', ['public', 'user']));
      const snapshot = await getDocs(q);
      let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (data.length === 0) {
        for (const s of SEED_SCENARIOS) {
          await addDoc(collection(db, 'speakingScenariosSEN'), { ...s, visibility: 'public', createdAt: new Date() });
        }
        const seeded = await getDocs(q);
        data = seeded.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      }
      setScenarios(data);
      if (data.length > 0) {
        selectScenarioOnly(data[0]);
      }
    } catch (err) {
      setError('Failed to load scenarios: ' + err.message);
    }
  };

  const loadScenarioResults = async () => {
    try {
      const q = query(collection(db, 'speakingSessions'), where('userId', '==', userId));
      const snap = await getDocs(q);
      const results = {};
      snap.docs.forEach(d => {
        const data = d.data();
        if (!results[data.scenarioId]) results[data.scenarioId] = { passed: false, attempts: 0 };
        results[data.scenarioId].attempts++;
        if (data.passed) results[data.scenarioId].passed = true;
      });
      setScenarioResults(results);
    } catch (err) {
      console.warn('Could not load scenario history:', err.message);
    }
  };

  // Load hints for the current line of a scenario's mini-conversation (cached per turn)
  const loadScaffold = async (scenario, line, key) => {
    if (!scenario || !line || !key) return;
    if (vocabularyBanks[key]) return; // already cached
    try {
      const prompt = `You are preparing hints for a SEN student in the middle of practicing a social communication roleplay. The hints will only be shown if the student asks for help — they should not give away the answer too easily.

Overall scenario: "${scenario.prompt}"
What was just said to the student, that they need to respond to right now: "${line}"
Category: ${scenario.category.replace(/_/g, ' ')}

Return ONLY valid JSON with exactly this field:
{
  "hints": [
    "Hint 1: a very gentle, general nudge — e.g. think about how the other person might feel",
    "Hint 2: a more specific suggestion about what to say or do",
    "Hint 3: a near-complete example they could adapt in their own words"
  ]
}

Keep hints warm and encouraging, appropriate for a high school student with special educational needs.`;

      const raw = await callClaude(prompt);
      const hints = Array.isArray(raw?.hints) ? raw.hints.filter(h => typeof h === 'string') : [];
      setVocabularyBanks(prev => ({ ...prev, [key]: { hints } }));
    } catch (err) {
      console.warn('Could not load hints:', err.message);
      // Cache empty so we don't retry on every render
      setVocabularyBanks(prev => ({ ...prev, [key]: { hints: [] } }));
    }
  };

  // Turns the student's freeform "what should happen" description into an actual
  // in-character opening line, the same way premade scenarios have a hand-written
  // one — otherwise the raw instructional prompt would get spoken as if it were
  // dialogue, and the "conversation" would really just be a single one-off prompt
  // instead of a full multi-turn back-and-forth.
  const generateOpeningLine = async (title, prompt, category) => {
    try {
      const raw = await callClaude(`You are designing a short roleplay practice scenario for a student practicing real-world social communication skills.

Scenario title: "${title}"
Category: ${category.replace(/_/g, ' ')}
What the student is meant to practice: "${prompt}"

Write ONE natural opening line that the OTHER PERSON in this scenario would say first, out loud, to kick off the conversation with the student. This is actual spoken dialogue in character (e.g. what a waiter, cashier, receptionist, friend, etc. would really say) — not instructions to the student, and not a restatement of the scenario. Keep it short, 1-2 sentences.

Return ONLY valid JSON:
{ "opening": "..." }`);
      const opening = raw?.opening && typeof raw.opening === 'string' ? raw.opening.trim() : '';
      return opening || prompt;
    } catch (err) {
      console.warn('Could not generate an opening line, falling back to the raw prompt:', err.message);
      return prompt;
    }
  };

  const handleCreateScenario = async () => {
    if (!newTitle.trim() || !newPrompt.trim()) { setError('Please fill in both the title and the prompt.'); return; }
    setSaving(true);
    try {
      const title = newTitle.trim();
      const prompt = newPrompt.trim();
      const category = newCategory;
      // A real in-character opening line, plus a full random-length mini-conversation
      // (see pickTurnCount in startConversation) — same treatment as premade scenarios,
      // so created scenarios play out as a whole conversation, not just one prompt.
      const opening = await generateOpeningLine(title, prompt, category);

      // Guests aren't authenticated, so Firestore writes are rejected by the
      // security rules ("Missing or insufficient permissions"). Keep guest-created
      // scenarios in memory for this session instead of trying to persist them.
      if (userId === 'guest') {
        const newScenario = {
          id: `custom-${Date.now()}`,
          title, prompt, category, opening,
        };
        setScenarios(prev => [...prev, newScenario]);
      } else {
        await addDoc(collection(db, 'speakingScenariosSEN'), {
          title, prompt, category, opening,
          visibility: 'public', createdAt: new Date(),
        });
        await loadScenarios();
      }
      setNewTitle(''); setNewPrompt(''); setNewCategory('food_and_dining');
      setShowCreate(false);
    } catch (err) {
      setError('Failed to save: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Single source of truth for all per-scenario reset ───────────────────
  // Add new per-scenario state here and it automatically resets everywhere.
  const resetScenarioState = () => {
    setUserTranscript('');
    setConversationHistory([]);
    conversationHistoryRef.current = [];
    setShowConversationHistory(false);
    setHintIndex(0);
    setHintUsedThisAttempt(false);
    setError('');
    setOverallResult(null);
    setTurnBadge(null);
    setIntroMessage(null);
    setIsPaused(false);
  };
  // ─────────────────────────────────────────────────────────────────────────

  const speak = (text, rate = speechRate, pitch = 1, onEnd) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    if (selectedVoice) utterance.voice = selectedVoice;
    if (onEnd) utterance.onend = onEnd;
    window.speechSynthesis.speak(utterance);
  };

  // ── Hands-free timed cycle ──────────────────────────────────────────────
  // Each scenario is a mini-conversation: the other person's line plays →
  // student gets a visible 5s countdown to start talking → if they start, we
  // auto-stop on silence and evaluate that turn → if they don't start in
  // time, we reveal a hint and immediately mark that turn wrong → either way
  // we move on to the next line, and once all turns are done we score the
  // whole conversation and loop back into a fresh one.

  // Starts the 5s "waiting for the student to begin" window.
  const beginListeningCycle = (token) => {
    if (token !== cycleTokenRef.current) return;
    setTurnBadge(null);
    setUserTranscript('');
    setError('');
    setCountdown(5);
    startListening();
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => (prev === null || prev <= 1 ? 0 : prev - 1));
    }, 1000);
    noResponseTimeoutRef.current = setTimeout(() => {
      handleNoResponse(token);
    }, 5000);
  };

  // Speaks a line, then automatically starts the listening cycle for it.
  const playPromptAndListen = (text, token) => {
    if (!text) return;
    clearAllTimers();
    stopListening();
    setCountdown(null);
    speak(text, speechRate, 1, () => beginListeningCycle(token));
  };

  // "Hear it again" replays whatever line is currently active, on the same cycle token.
  const speakScenario = () => { playPromptAndListen(convRef.current.npcLine, cycleTokenRef.current); };

  // Freezes everything right where it is — audio, the 5s timer, listening, all
  // pending timeouts — until the student is ready to continue.
  const handlePause = () => {
    if (!currentScenarioRef.current || isPaused) return;
    clearAllTimers();
    stopListening();
    window.speechSynthesis.cancel();
    cycleTokenRef.current++; // invalidate anything already in flight
    setCountdown(null);
    setIntroMessage(null);
    setTurnBadge(null);
    setLoading(false);
    setIsPaused(true);
  };

  // Picks back up by replaying the current line and restarting its listening cycle.
  const handleResume = () => {
    const scenario = currentScenarioRef.current;
    if (!scenario || !isPaused) return;
    setIsPaused(false);
    const token = ++cycleTokenRef.current;
    playPromptAndListen(convRef.current.npcLine, token);
  };

  // Fires when the 5s window elapses with no speech detected.
  const handleNoResponse = (token) => {
    if (token !== cycleTokenRef.current) return;
    stopListening();
    clearAllTimers();
    setCountdown(null);

    const scenario = currentScenarioRef.current;
    const key = scenario ? scaffoldKey(scenario, convRef.current.turnNumber) : null;
    const scaffold = key ? vocabularyBanks[key] : null;
    if (scaffold?.hints?.length) {
      setHintIndex(prev => Math.max(prev, 1));
      setHintUsedThisAttempt(true);
    }

    finalizeTurn({
      passed: false,
      score: 0,
      feedback: "Time's up! That's okay — take a look at the hint and let's try again.",
      clarity: 'No response was given within the time limit.',
      appropriateness: '',
    }, '(no response — time ran out)', token);
  };

  // Auto-stop on silence: called once the student pauses after speaking.
  const handleStopRecording = async (token) => {
    stopListening();
    clearAllTimers();
    setCountdown(null);

    const scenario = currentScenarioRef.current;
    if (!scenario) return;
    const spokenText = userTranscript.trim();
    if (!spokenText) { handleNoResponse(token); return; }

    setLoading(true);
    setError('');

    try {
      // Evaluation via the general Claude endpoint (same path that was working before).
      // callSpeechEval / evaluate-speech.js is ready for when CLAUDE_API_KEY is
      // configured on Netlify and CV/VR data is available.
      const result = await callClaude(`You are a supportive speech coach evaluating one reply in the middle of an ongoing roleplay conversation for a social communication exercise.

Scenario category: ${scenario.category.replace(/_/g, ' ')}
Overall scenario: "${scenario.prompt}"
What was just said to the student, that they were replying to: "${convRef.current.npcLine}"
Student's spoken reply: "${spokenText}"

Return ONLY a valid JSON object with these exact fields:
{
  "passed": true or false,
  "score": number from 0 to 100,
  "feedback": "one short encouraging sentence about this specific reply and, if helpful, one thing to improve",
  "clarity": "brief note on how clearly they communicated",
  "appropriateness": "brief note on how appropriate and on-topic the reply was"
}

Be encouraging and supportive. A reply passes if it is on-topic, reasonably clear, and a sensible response to what was said. Only fail if completely off-topic or too short to evaluate.`);

      await finalizeTurn(result, spokenText, token);
    } catch (err) {
      setError('Evaluation failed: ' + err.message);
      setLoading(false);
    }
  };

  // Shared bookkeeping for a single turn — whether from a real evaluation or an
  // auto-fail no-response turn. Then either advances to the next line, or (on
  // the final turn) scores the whole conversation.
  const finalizeTurn = async (result, transcriptUsed, token) => {
    const scenario = currentScenarioRef.current;
    if (!scenario || token !== cycleTokenRef.current) { setLoading(false); return; }

    // XP — reduced slightly if hint was used on a pass
    const xpEarned = result.passed
      ? (hintUsedThisAttempt ? XP_PASS_WITH_HINT : XP_PASS)
      : XP_ATTEMPT;

    if (onXP) await onXP('speech', xpEarned, 1);
    setSessionXP(prev => prev + xpEarned);

    setXpPopup({ amount: xpEarned, passed: result.passed });
    setTimeout(() => setXpPopup(null), 2000);

    const turnRecord = {
      npcLine: convRef.current.npcLine,
      transcript: transcriptUsed,
      evaluation: result,
      xpEarned,
      hintUsed: hintUsedThisAttempt,
      turnNumber: convRef.current.turnNumber,
    };
    const historySoFar = appendHistory(turnRecord);

    setHintUsedThisAttempt(false);
    setUserTranscript('');
    setLoading(false);

    const isLastTurn = convRef.current.turnNumber >= convRef.current.totalTurns;

    // Quick, low-friction reaction — spoken and flashed on screen — before we
    // move on. Keeps every response acknowledged without slowing the conversation.
    const isTimeout = transcriptUsed === '(no response — time ran out)';
    const shortPhrase = isTimeout ? "Time's up!" : pickShortPhrase(result.passed);
    setTurnBadge({ passed: result.passed, text: shortPhrase });
    setTimeout(() => setTurnBadge(prev => (prev?.text === shortPhrase ? null : prev)), 1800);

    speak(shortPhrase, speechRate, result.passed ? 1.08 : 0.95, () => {
      if (token !== cycleTokenRef.current) return;
      if (isLastTurn) {
        finalizeConversation(scenario, historySoFar, token);
      } else {
        advanceToNextTurn(scenario, historySoFar, token);
      }
    });
  };

  // Generates the other person's next line in character, based on the conversation so far.
  const advanceToNextTurn = async (scenario, historyList, token) => {
    setLoading(true);
    try {
      const transcriptSoFar = historyList.map((t, i) =>
        `Turn ${i + 1} — They said: "${t.npcLine}"\nStudent replied: "${t.transcript}"`
      ).join('\n\n');

      const raw = await callClaude(`You are role-playing as the other person in a social-communication scenario with a student, having a short back-and-forth conversation with them. Stay fully in character and keep your line natural and short (1-2 sentences), appropriate for a high-school student with special educational needs.

Scenario category: ${scenario.category.replace(/_/g, ' ')}
Scenario setup: "${scenario.prompt}"

Conversation so far:
${transcriptSoFar}

Write the NEXT thing you (the other person in the scenario) would naturally say next — a follow-up question or comment that keeps the conversation going and responds to what the student just said. Do not repeat earlier lines. Return ONLY valid JSON:
{ "line": "..." }`);

      if (token !== cycleTokenRef.current) return;
      const nextLine = (raw?.line && typeof raw.line === 'string' && raw.line.trim()) ? raw.line.trim() : 'Can you tell me a bit more about that?';
      const nextTurnNumber = convRef.current.turnNumber + 1;
      updateConv({ npcLine: nextLine, turnNumber: nextTurnNumber });
      setHintIndex(0);
      loadScaffold(scenario, nextLine, scaffoldKey(scenario, nextTurnNumber));
      setLoading(false);
      playPromptAndListen(nextLine, token);
    } catch (err) {
      console.warn('Follow-up generation failed, wrapping up the conversation early:', err.message);
      setLoading(false);
      await finalizeConversation(scenario, historyList, token);
    }
  };

  // Scores the whole mini-conversation once all turns are complete, then loops
  // back into a brand-new conversation for the same scenario.
  const finalizeConversation = async (scenario, historyList, token) => {
    setLoading(true);
    try {
      const transcriptSoFar = historyList.map((t, i) =>
        `Turn ${i + 1} — They said: "${t.npcLine}" / Student replied: "${t.transcript}"`
      ).join('\n');

      const raw = await callClaude(`You are a supportive speech coach reviewing a student's full mini-conversation roleplay practice for a social communication scenario.

Scenario category: ${scenario.category.replace(/_/g, ' ')}
Scenario setup: "${scenario.prompt}"

Full conversation:
${transcriptSoFar}

Return ONLY valid JSON with these exact fields:
{
  "passed": true or false,
  "score": number from 0 to 100,
  "summary": "2-3 encouraging sentences about how the whole conversation went, with one specific thing to work on next time",
  "strengths": "brief note on what they did well across the conversation",
  "growthArea": "brief note on one thing to improve"
}

Be encouraging. The conversation passes overall if the student engaged appropriately and communicated reasonably clearly across most of the turns.`);

      if (token !== cycleTokenRef.current) { setLoading(false); return; }

      const bonusXP = raw?.passed ? XP_CONVO_BONUS_PASS : XP_CONVO_BONUS_ATTEMPT;
      if (onXP) await onXP('speech', bonusXP, 0);
      setSessionXP(prev => prev + bonusXP);
      setXpPopup({ amount: bonusXP, passed: !!raw?.passed });
      setTimeout(() => setXpPopup(null), 2800);

      setOverallResult({ ...raw, bonusXP });

      setScenarioResults(prev => ({
        ...prev,
        [scenario.id]: {
          passed: !!raw?.passed || (prev[scenario.id]?.passed ?? false),
          attempts: (prev[scenario.id]?.attempts || 0) + 1,
        },
      }));
      setConsecutiveStreak(prev => raw?.passed ? prev + 1 : 0);

      if (userId !== 'guest') {
        addDoc(collection(db, 'speakingSessions'), {
          userId,
          scenarioId: scenario.id,
          scenarioTitle: scenario.title,
          scenarioCategory: scenario.category,
          conversation: historyList,
          overallEvaluation: raw,
          timestamp: new Date(),
          passed: !!raw?.passed,
          xpEarned: bonusXP,
        }).catch(err => console.warn('Session save failed:', err.message));
      }

      const closingSpeech = raw?.passed
        ? `Nice conversation! ${raw.summary || 'Well done!'}`
        : `Good effort! ${raw.summary || "Keep practising — you'll get there!"}`;

      setLoading(false);
      speak(closingSpeech, speechRate, 1.1, () => {
        retryTimeoutRef.current = setTimeout(() => {
          if (token !== cycleTokenRef.current) return;
          startConversation(scenario, { isRetry: true });
        }, 1200);
      });
    } catch (err) {
      setError('Evaluation failed: ' + err.message);
      setLoading(false);
      retryTimeoutRef.current = setTimeout(() => {
        if (token !== cycleTokenRef.current) return;
        startConversation(scenario, { isRetry: true });
      }, 1500);
    }
  };

  // Watches the live transcript: cancels the "no response" countdown as soon
  // as the student starts talking, then auto-submits once they go quiet.
  useEffect(() => {
    if (!isListening) return;
    const trimmed = userTranscript.trim();
    if (trimmed && countdown !== null) {
      clearInterval(countdownIntervalRef.current);
      clearTimeout(noResponseTimeoutRef.current);
      setCountdown(null);
    }
    if (trimmed) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = setTimeout(() => {
        handleStopRecording(cycleTokenRef.current);
      }, 1600);
    }
  }, [userTranscript, isListening]); // eslint-disable-line react-hooks/exhaustive-deps
  // ─────────────────────────────────────────────────────────────────────────

  // Starts (or restarts) a fresh mini-conversation for a scenario: picks a new
  // random turn count, resets state, and plays the opening line. Never jumps
  // straight into listening — a short spoken lead-in gives the student a beat
  // to settle in before the timer starts, so nothing feels abrupt.
  const startConversation = (scenario, { isRetry = false } = {}) => {
    if (!scenario) return;
    clearAllTimers();
    stopListening();
    window.speechSynthesis.cancel();
    const token = ++cycleTokenRef.current; // invalidate any in-flight cycle from before
    resetScenarioState();
    setCountdown(null);
    setTurnBadge(null);
    // Premade scenarios keep their hand-written opening line and turn count for a
    // consistent start; user-created ones get a random-length conversation instead.
    // Every reply after the opener is generated live by Claude either way.
    const total = scenario.turns || pickTurnCount();
    const openingLine = scenario.opening || scenario.prompt;
    updateConv({ npcLine: openingLine, turnNumber: 1, totalTurns: total });
    loadScaffold(scenario, openingLine, scaffoldKey(scenario, 1));

    const introText = isRetry
      ? "Let's try that one again. Get ready..."
      : `Let's practice: ${scenario.title}. Get ready...`;
    setIntroMessage(introText);
    speak(introText, speechRate, 1, () => {
      if (token !== cycleTokenRef.current) return;
      setIntroMessage(null);
      retryTimeoutRef.current = setTimeout(() => {
        if (token !== cycleTokenRef.current) return;
        playPromptAndListen(openingLine, token);
      }, 600);
    });
  };

  // Sets a scenario as current WITHOUT speaking — used on initial load, before
  // the student has clicked Start, so nothing plays automatically.
  const selectScenarioOnly = (scenario) => {
    if (!scenario) return;
    setCurrentScenario(scenario);
    currentScenarioRef.current = scenario;
  };

  // Sets a scenario as current and immediately starts its mini-conversation.
  // Only used once the student has already started the session.
  const activateScenario = (scenario) => {
    if (!scenario) return;
    selectScenarioOnly(scenario);
    startConversation(scenario);
  };

  const handleSelectScenario = (scenario) => {
    if (!scenario) return;
    activateScenario(scenario);
  };

  // Fires when the student clicks the big Start button — the first moment
  // any audio is allowed to play.
  const handleStart = () => {
    setStarted(true);
    if (currentScenario) startConversation(currentScenario);
  };

  const handleGetHint = () => {
    if (!currentScenario) return;
    const scaffold = vocabularyBanks[scaffoldKey(currentScenario, turnNumber)];
    if (!scaffold?.hints || hintIndex >= scaffold.hints.length) return;
    setHintIndex(prev => prev + 1);
    setHintUsedThisAttempt(true);
  };

  const handleOpenCategoryView = (catKey) => {
    setFocusedCategory(catKey);
    setShowCategoryView(true);
    window.scrollTo(0, 0);
  };

  const handlePracticeFromOverview = (scenario) => {
    handleSelectScenario(scenario);
    setShowCategoryView(false);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (showCategoryView && focusedCategory && categoryRefs.current[focusedCategory]) {
      setTimeout(() => categoryRefs.current[focusedCategory]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  }, [showCategoryView, focusedCategory]);

  // Derived stats
  const totalXP = (speechData?.totalXP || 0) + sessionXP;
  const passedCount = Object.values(scenarioResults).filter(r => r.passed).length;
  const attemptedCount = Object.keys(scenarioResults).length;
  const nextMilestone = getSubjectMilestone(totalXP);
  const prevMilestone = getSubjectPrevMilestone(totalXP);
  const xpPct = Math.min(100, Math.round(((totalXP - prevMilestone) / (nextMilestone - prevMilestone)) * 100));

  const categoryStats = CATEGORIES.map(cat => {
    const inCat = scenarios.filter(s => s.category === cat.key);
    const passed = inCat.filter(s => scenarioResults[s.id]?.passed).length;
    return { ...cat, total: inCat.length, passed };
  });

  const scaffold = currentScenario ? vocabularyBanks[scaffoldKey(currentScenario, turnNumber)] : null;
  const hasHistory = conversationHistory.length > 0;
  const isActive = isListening || loading || countdown !== null || !!introMessage || isPaused;

  return (
    <div style={styles.container}>
      <style>{`@keyframes pulseTimer{0%,100%{transform:scale(1);}50%{transform:scale(1.1);}}`}</style>
      {/* XP popup */}
      {xpPopup && (
        <div style={{ ...styles.xpPopup, background: xpPopup.passed ? '#5bc236' : '#f5a623' }}>
          +{xpPopup.amount} XP {xpPopup.passed ? '🌟' : '⭐'}
        </div>
      )}

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>🎤 Let's Practice Talking!</h2>
          <p style={styles.subtitle}>"Tell me and I forget. Teach me and I remember. Involve me and I learn." — Confucius</p>
        </div>
        <div style={styles.voicePickerWrap}>
          <label style={styles.voiceLabel}>🐢 Speech Speed</label>
          <div style={styles.speedRow}>
            <input
              type="range" min="0.4" max="1" step="0.05"
              value={speechRate}
              onChange={e => setSpeechRate(parseFloat(e.target.value))}
              style={styles.speedSlider}
            />
            <span style={styles.speedValue}>{speechRate < 0.6 ? 'Slow' : speechRate < 0.85 ? 'Medium' : 'Normal'}</span>
          </div>
        </div>
        {voices.length > 0 && (
          <div style={styles.voicePickerWrap}>
            <label style={styles.voiceLabel}>🔊 Voice</label>
            <select value={selectedVoice?.name || ''} onChange={e => setSelectedVoice(voices.find(v => v.name === e.target.value))} style={styles.voiceSelect}>
              {voices.map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Stats bar */}
      <div style={styles.statsBar}>
        <div style={styles.statItem}>
          <div style={styles.statValue}>{totalXP.toLocaleString()}</div>
          <div style={styles.statLabel}>Total XP</div>
        </div>
        <div style={styles.statDivider} />
        <div style={styles.statItem}>
          <div style={styles.statValue}>{passedCount}</div>
          <div style={styles.statLabel}>Passed</div>
        </div>
        <div style={styles.statDivider} />
        <div style={styles.statItem}>
          <div style={styles.statValue}>{attemptedCount}</div>
          <div style={styles.statLabel}>Attempted</div>
        </div>
        <div style={styles.statDivider} />
        <div style={styles.statItem}>
          <div style={{ ...styles.statValue, color: consecutiveStreak > 0 ? '#f5a623' : '#aaaacc' }}>
            {consecutiveStreak > 0 ? `🔥 ${consecutiveStreak}` : '—'}
          </div>
          <div style={styles.statLabel}>In a row</div>
        </div>
        <div style={styles.statDivider} />
        <div style={{ ...styles.statItem, flex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={styles.statLabel}>XP Progress</span>
            <span style={{ ...styles.statLabel, color: '#5bc236' }}>{nextMilestone.toLocaleString()} XP</span>
          </div>
          <div style={styles.xpTrack}><div style={{ ...styles.xpFill, width: xpPct + '%' }} /></div>
        </div>
        {sessionXP > 0 && (
          <>
            <div style={styles.statDivider} />
            <div style={styles.statItem}>
              <div style={{ ...styles.statValue, color: '#5bc236' }}>+{sessionXP}</div>
              <div style={styles.statLabel}>This session</div>
            </div>
          </>
        )}
      </div>

      {!started && (
        <div style={styles.startScreenWrap}>
          <div style={styles.startScreenCard}>
            <div style={styles.startScreenEmoji}>🎤</div>
            <h2 style={styles.startScreenTitle}>Ready to practice?</h2>
            <p style={styles.startScreenText}>
              Nothing plays until you click the button below. It'll say one line, then wait for you — take your time.
            </p>
            <button style={styles.btnBigStart} onClick={handleStart}>▶ Start Practicing</button>
          </div>
        </div>
      )}

      {started && (
      <>
      {error && <div style={styles.error} role="alert">⚠️ {error}</div>}

      {/* Category Overview Screen */}
      {showCategoryView && (
        <div style={styles.overviewContainer}>
          <div style={styles.overviewHeader}>
            <button style={styles.backBtn} onClick={() => setShowCategoryView(false)}>← Back to Practice</button>
            <h2 style={styles.overviewTitle}>🗂️ All Categories</h2>
            <p style={styles.overviewSub}>Click any scenario to jump straight into practice.</p>
          </div>
          {categoryStats.map(cat => {
            const catScenarios = scenarios.filter(s => s.category === cat.key);
            const isFocused = focusedCategory === cat.key;
            return (
              <div key={cat.key} ref={el => categoryRefs.current[cat.key] = el}
                style={{ ...styles.overviewSection, ...(isFocused ? styles.overviewSectionFocused : {}) }}>
                <div style={styles.overviewCatHeader}>
                  <span style={styles.overviewCatEmoji}>{cat.emoji}</span>
                  <div>
                    <div style={styles.overviewCatName}>{cat.label}</div>
                    <div style={styles.overviewCatMeta}>{cat.passed} of {cat.total} passed</div>
                  </div>
                  <div style={styles.overviewCatBarWrap}>
                    <div style={styles.overviewCatBar}>
                      <div style={{ ...styles.overviewCatFill, width: cat.total > 0 ? `${Math.round((cat.passed / cat.total) * 100)}%` : '0%', background: cat.passed === cat.total && cat.total > 0 ? '#5bc236' : '#5BA4D4' }} />
                    </div>
                  </div>
                </div>
                <div style={styles.overviewScenarioGrid}>
                  {catScenarios.map(scenario => {
                    const result = scenarioResults[scenario.id];
                    return (
                      <div key={scenario.id} style={styles.overviewScenarioCard}>
                        <div style={styles.overviewScenarioTop}>
                          <span style={styles.overviewScenarioTitle}>{scenario.title}</span>
                          {result?.passed ? <span style={styles.badgePassed}>✓</span> : result?.attempts ? <span style={styles.badgeAttempted}>○</span> : null}
                        </div>
                        <p style={styles.overviewScenarioPrompt}>{scenario.prompt}</p>
                        <button style={styles.overviewPracticeBtn} onClick={() => handlePracticeFromOverview(scenario)}>Practice →</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main drill layout */}
      <div style={{ display: showCategoryView ? 'none' : undefined }}>
        <div style={styles.drillContainer}>
          {/* ── Left: scenario selector + categories ── */}
          <div style={styles.scenarioSelector}>
            <h3 style={styles.selectorTitle}>🗺️ Choose a Mission</h3>
            <div style={styles.scenarioList}>
              {scenarios.map(scenario => {
                const result = scenarioResults[scenario.id];
                return (
                  <button key={scenario.id}
                    style={{ ...styles.scenarioBtn, ...(currentScenario?.id === scenario.id ? styles.scenarioBtnActive : {}) }}
                    onClick={() => handleSelectScenario(scenario)}>
                    <span style={styles.scenarioBtnText}>{scenario.title}</span>
                    {result?.passed ? <span style={styles.badgePassed}>✓</span> : result?.attempts ? <span style={styles.badgeAttempted}>○</span> : null}
                  </button>
                );
              })}
            </div>

            <button style={styles.btnCreate} onClick={() => setShowCreate(!showCreate)}>
              {showCreate ? '✕ Cancel' : '＋ Create Scenario'}
            </button>

            {showCreate && (
              <div style={styles.createForm}>
                <h4 style={styles.createTitle}>New Scenario</h4>
                <label style={styles.formLabel}>Title</label>
                <input style={styles.formInput} placeholder="e.g. Asking for directions" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                <label style={styles.formLabel}>Prompt</label>
                <textarea style={styles.formTextarea} placeholder="What should the student say or do?" value={newPrompt} onChange={e => setNewPrompt(e.target.value)} rows={4} />
                <label style={styles.formLabel}>Category</label>
                <select style={styles.formInput} value={newCategory} onChange={e => setNewCategory(e.target.value)}>
                  <option value="food_and_dining">Food & Dining</option>
                  <option value="shopping_and_errands">Shopping & Errands</option>
                  <option value="appointments_and_services">Appointments & Services</option>
                  <option value="transportation">Transportation</option>
                  <option value="leisure_and_community">Leisure & Community</option>
                </select>
                <button style={styles.btnSave} onClick={handleCreateScenario} disabled={saving}>{saving ? 'Saving...' : '💾 Save Scenario'}</button>
              </div>
            )}

            {/* Category progress */}
            {scenarios.length > 0 && (
              <div style={styles.categoryPanel}>
                <h3 style={styles.selectorTitle}>📊 Categories</h3>
                {categoryStats.map(cat => (
                  <div key={cat.key} style={{ ...styles.catRow, cursor: 'pointer' }} onClick={() => handleOpenCategoryView(cat.key)} title={`View all ${cat.label} scenarios`}>
                    <span style={styles.catEmoji}>{cat.emoji}</span>
                    <div style={styles.catInfo}>
                      <div style={{ ...styles.catLabel, color: '#3c3c5a' }}>{cat.label}</div>
                      <div style={styles.catBar}>
                        <div style={{ ...styles.catFill, width: cat.total > 0 ? `${Math.round((cat.passed / cat.total) * 100)}%` : '0%', background: cat.passed === cat.total && cat.total > 0 ? '#5bc236' : '#5BA4D4' }} />
                      </div>
                    </div>
                    <span style={{ ...styles.catCount, color: cat.passed === cat.total && cat.total > 0 ? '#5bc236' : '#aaaacc' }}>{cat.passed}/{cat.total} →</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: main drill area ── */}
          <div style={styles.drillMain}>
            {currentScenario ? (
              <>
                {/* Scenario header */}
                <div style={styles.scenarioDisplay}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    <div style={styles.scenarioBadge}>{currentScenario.category?.replace(/_/g, ' ')}</div>
                    <div style={styles.turnBadge}>Turn {turnNumber} of {totalTurns}</div>
                    {scenarioResults[currentScenario.id]?.passed && <div style={styles.passedBadge}>✓ Passed</div>}
                  </div>
                  <h3 style={styles.scenarioTitle}>{currentScenario.title}</h3>
                  <p style={styles.scenarioSetup}>{currentScenario.prompt}</p>
                  <div style={styles.scenarioPrompt}>
                    <h4 style={styles.npcLineLabel}>💬 They say:</h4>
                    <p style={{ margin: 0, fontSize: '20px', lineHeight: '1.6' }}>{npcLine}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button style={styles.btnSpeak} onClick={speakScenario} disabled={loading || !!introMessage || isPaused}>🔊 Hear It Again</button>
                    {isPaused ? (
                      <button style={styles.btnResume} onClick={handleResume}>▶ Resume</button>
                    ) : (
                      <button style={styles.btnPause} onClick={handlePause} disabled={loading}>⏸ Pause</button>
                    )}
                  </div>
                </div>

                {/* ── Hints (on demand only) ── */}
                <div style={styles.hintSection}>
                  {scaffold?.hints && hintIndex < scaffold.hints.length && (
                    <button style={styles.btnHint} onClick={handleGetHint} disabled={isActive}>
                      💡 {hintIndex === 0 ? 'Get a Hint' : 'Next Hint'} ({hintIndex}/{scaffold.hints.length})
                    </button>
                  )}
                  {hintIndex > 0 && scaffold?.hints && (
                    <div style={styles.hintCard}>
                      {scaffold.hints.slice(0, hintIndex).map((h, i) => (
                        <div key={i} style={{ ...styles.hintRow, opacity: i < hintIndex - 1 ? 0.6 : 1 }}>
                          <span style={styles.hintNum}>Hint {i + 1}</span>
                          <span style={styles.hintText}>{h.replace(/^Hint \d+:\s*/i, '')}</span>
                        </div>
                      ))}
                      {hintUsedThisAttempt && (
                        <div style={styles.hintNote}>💡 Using hints earns {XP_PASS_WITH_HINT} XP on a pass instead of {XP_PASS} — you've got this without them!</div>
                      )}
                    </div>
                  )}
                </div>

                {/* ── 1. Conversation history thread (optional) ── */}
                {hasHistory && (
                  <div style={{ marginBottom: 16 }}>
                    <button style={styles.btnToggleHistory} onClick={() => setShowConversationHistory(v => !v)}>
                      🗣️ Practice thread ({conversationHistory.length} turn{conversationHistory.length !== 1 ? 's' : ''}) {showConversationHistory ? '▲ Hide' : '▼ Show'}
                    </button>
                    {showConversationHistory && (
                      <div style={styles.conversationThread}>
                        {conversationHistory.map((turn, i) => (
                          <div key={i} style={styles.turnBlock}>
                            <div style={styles.npcBubble}>
                              <div style={styles.bubbleMeta}>💬 They said</div>
                              <p style={styles.bubbleText}>{turn.npcLine}</p>
                            </div>
                            <div style={styles.studentBubble}>
                              <div style={styles.bubbleMeta}>
                                👤 You said {turn.hintUsed && <span style={styles.hintUsedTag}>💡 hint used</span>}
                              </div>
                              <p style={styles.bubbleText}>{turn.transcript}</p>
                            </div>
                            <div style={{ ...styles.coachBubble, ...(turn.evaluation?.passed ? styles.coachPass : styles.coachFail) }}>
                              <div style={styles.bubbleMeta}>
                                {turn.evaluation?.passed ? '🌟 Great work!' : '💪 Keep going!'}
                                <span style={{ ...styles.xpTagInline, background: turn.evaluation?.passed ? '#5bc236' : '#f5a623' }}>
                                  +{turn.xpEarned} XP
                                </span>
                              </div>
                              <p style={styles.bubbleText}>{turn.evaluation?.feedback || 'Good effort!'}</p>
                              <button style={styles.btnReplay} onClick={() => {
                                const fb = turn.evaluation?.feedback || 'Keep going!';
                                const t = turn.evaluation?.passed ? `Excellent! ${fb}` : `Good try! ${fb}`;
                                speak(t, speechRate, 1);
                              }}>🔊 Replay</button>
                            </div>
                          </div>
                        ))}
                        {overallResult && (
                          <div style={{ ...styles.overallCard, ...(overallResult.passed ? styles.coachPass : styles.coachFail) }}>
                            <div style={styles.bubbleMeta}>
                              {overallResult.passed ? '🏆 Conversation complete!' : '📝 Conversation complete'}
                              <span style={{ ...styles.xpTagInline, background: overallResult.passed ? '#5bc236' : '#f5a623' }}>
                                +{overallResult.bonusXP} bonus XP
                              </span>
                            </div>
                            <p style={styles.bubbleText}>{overallResult.summary}</p>
                            {overallResult.strengths && <p style={styles.overallSubtext}><strong>Strengths:</strong> {overallResult.strengths}</p>}
                            {overallResult.growthArea && <p style={styles.overallSubtext}><strong>Next time:</strong> {overallResult.growthArea}</p>}
                          </div>
                        )}
                        <div ref={conversationEndRef} />
                      </div>
                    )}
                  </div>
                )}

                {/* Streak banner (always visible after consecutive passes) */}
                {consecutiveStreak >= 2 && hasHistory && (
                  <div style={styles.streakBanner}>🔥 {consecutiveStreak} in a row! Keep it up!</div>
                )}

                {/* Hands-free response status — no buttons to press */}
                <div style={styles.recordingControls}>
                  {isPaused ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={styles.pausedBadge}>⏸ Paused</div>
                      <p style={styles.recordingStatus}>Take your time — press Resume when you're ready.</p>
                    </div>
                  ) : turnBadge ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ ...styles.turnBadgeFlash, ...(turnBadge.passed ? styles.turnBadgePass : styles.turnBadgeFail) }}>
                        {turnBadge.passed ? '✅' : '💪'} {turnBadge.text}
                      </div>
                    </div>
                  ) : introMessage ? (
                    <div style={styles.loadingBox}><p style={{ margin: 0, fontSize: '16px' }}>🎬 {introMessage}</p></div>
                  ) : countdown !== null ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={styles.timerCircle}>{countdown}</div>
                      <p style={styles.recordingStatus}>🎧 Your turn — start talking!</p>
                    </div>
                  ) : isListening ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={styles.listeningDot}>🔴</div>
                      <p style={styles.recordingStatus}>Listening... (I'll stop automatically when you're done)</p>
                    </div>
                  ) : loading ? (
                    <div style={styles.loadingBox}><p style={{ margin: 0, fontSize: '16px' }}>⏳ Evaluating your response...</p></div>
                  ) : (
                    <div style={styles.loadingBox}><p style={{ margin: 0, fontSize: '16px' }}>🔊 Listen to the prompt...</p></div>
                  )}
                </div>

                {/* Live transcript */}
                {userTranscript && (
                  <div style={styles.transcriptBox}>
                    <h4 style={{ margin: '0 0 8px', color: '#555', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>What You Said</h4>
                    <p style={{ fontSize: '17px', lineHeight: '1.6', margin: 0, color: '#333' }}>{userTranscript}</p>
                  </div>
                )}

              </>
            ) : (
              <p style={{ fontSize: '18px', color: '#888' }}>Loading scenarios...</p>
            )}
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
};

const styles = {
  container: { padding: '24px', background: '#f8f9ff', minHeight: '100vh', fontFamily: "'Nunito', sans-serif", position: 'relative', overflowX: 'hidden' },

  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '16px', position: 'relative', zIndex: 1 },
  title: { fontSize: '28px', margin: '0 0 4px', color: '#3c3c5a', fontWeight: '900' },
  subtitle: { fontSize: '13px', color: '#7b7ba0', margin: 0, fontWeight: '700', fontStyle: 'italic' },
  voicePickerWrap: { display: 'flex', flexDirection: 'column', gap: '4px' },
  voiceLabel: { fontSize: '12px', color: '#aaaacc', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.07em' },
  voiceSelect: { padding: '10px 14px', borderRadius: '12px', border: '2px solid #e8e8f0', fontSize: '14px', background: 'white', color: '#3c3c5a', cursor: 'pointer', maxWidth: '280px', outline: 'none', fontFamily: "'Nunito', sans-serif", fontWeight: '700' },
  speedRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  speedSlider: { width: '140px', accentColor: '#5BA4D4', cursor: 'pointer' },
  speedValue: { fontSize: '13px', fontWeight: '900', color: '#3c3c5a', minWidth: '56px' },

  startScreenWrap: { display: 'flex', justifyContent: 'center', padding: '48px 16px' },
  startScreenCard: { background: '#fff', border: '2.5px solid #e8e8f0', borderRadius: '24px', padding: '40px 36px', maxWidth: '440px', textAlign: 'center', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' },
  startScreenEmoji: { fontSize: '56px', marginBottom: '8px' },
  startScreenTitle: { fontSize: '24px', fontWeight: '900', color: '#3c3c5a', margin: '0 0 12px' },
  startScreenText: { fontSize: '14px', color: '#7b7ba0', fontWeight: '700', lineHeight: 1.6, margin: '0 0 28px' },
  btnBigStart: { background: '#e05a5a', color: 'white', border: 'none', borderBottom: '5px solid #b03c3c', padding: '18px 40px', borderRadius: '18px', cursor: 'pointer', fontSize: '18px', fontWeight: '900', fontFamily: "'Nunito', sans-serif", boxShadow: '0 4px 16px rgba(224,90,90,0.35)' },

  statsBar: { display: 'flex', alignItems: 'center', gap: '16px', background: '#fff', border: '2.5px solid #e8e8f0', borderRadius: '18px', padding: '14px 20px', marginBottom: '16px', flexWrap: 'wrap', position: 'relative', zIndex: 1 },
  statItem: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 60 },
  statValue: { fontSize: '20px', fontWeight: '900', color: '#3c3c5a', lineHeight: 1 },
  statLabel: { fontSize: '10px', fontWeight: '800', color: '#aaaacc', textTransform: 'uppercase', letterSpacing: '0.07em' },
  statDivider: { width: 1, height: 36, background: '#e8e8f0', flexShrink: 0 },
  xpTrack: { height: 8, background: '#f0f0f8', borderRadius: 999, overflow: 'hidden' },
  xpFill: { height: '100%', background: '#5BA4D4', borderRadius: 999, transition: 'width 0.4s ease' },

  xpPopup: { position: 'fixed', top: 80, left: '50%', transform: 'translateX(-50%)', color: '#fff', fontFamily: "'Nunito', sans-serif", fontWeight: 900, fontSize: 18, borderRadius: 999, padding: '10px 24px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 9999, animation: 'fadeInUp 0.2s ease', pointerEvents: 'none' },

  error: { background: '#fff5f5', color: '#e05a5a', border: '2px solid #f0c0c0', padding: '12px 16px', borderRadius: '14px', marginBottom: '16px', fontSize: '14px', fontWeight: '700', position: 'relative', zIndex: 1 },

  drillContainer: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: '16px', position: 'relative', zIndex: 1 },

  scenarioSelector: { background: '#fff', padding: '18px', borderRadius: '20px', border: '2.5px solid #e8e8f0', display: 'flex', flexDirection: 'column' },
  selectorTitle: { fontSize: '12px', fontWeight: '900', color: '#aaaacc', marginBottom: '12px', marginTop: '0px', textTransform: 'uppercase', letterSpacing: '0.1em' },
  scenarioList: { display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto', marginBottom: '12px' },
  scenarioBtn: { background: '#fff', color: '#3c3c5a', border: '2.5px solid #e8e8f0', padding: '10px 14px', borderRadius: '14px', cursor: 'pointer', textAlign: 'left', fontSize: '14px', fontWeight: '700', transition: 'all 0.1s', fontFamily: "'Nunito', sans-serif", display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  scenarioBtnActive: { background: '#5bc236', borderColor: '#5bc236', color: 'white', borderBottom: '3px solid #3e9a22' },
  scenarioBtnText: { flex: 1 },
  badgePassed: { fontSize: '12px', fontWeight: '900', color: '#5bc236', background: '#f0fff0', border: '1.5px solid #b0e8b0', borderRadius: '999px', padding: '1px 7px', flexShrink: 0 },
  badgeAttempted: { fontSize: '12px', fontWeight: '900', color: '#aaaacc', background: '#f8f9ff', border: '1.5px solid #e8e8f0', borderRadius: '999px', padding: '1px 7px', flexShrink: 0 },

  categoryPanel: { marginTop: '16px', borderTop: '2px solid #f0f0f8', paddingTop: '14px' },
  catRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' },
  catEmoji: { fontSize: '14px', flexShrink: 0 },
  catInfo: { flex: 1 },
  catLabel: { fontSize: '11px', fontWeight: '800', color: '#3c3c5a', marginBottom: '3px' },
  catBar: { height: 5, background: '#f0f0f8', borderRadius: 999, overflow: 'hidden' },
  catFill: { height: '100%', borderRadius: 999, transition: 'width 0.4s ease' },
  catCount: { fontSize: '11px', fontWeight: '900', flexShrink: 0 },

  btnCreate: { marginTop: '4px', width: '100%', padding: '11px', background: '#fff', border: '2.5px dashed #b0e8b0', borderRadius: '14px', cursor: 'pointer', fontSize: '13px', fontWeight: '900', color: '#5bc236', fontFamily: "'Nunito', sans-serif" },
  createForm: { marginTop: '12px', background: '#f8f9ff', borderRadius: '16px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', border: '2px solid #e8e8f0' },
  createTitle: { margin: '0 0 6px', fontSize: '14px', color: '#3c3c5a', fontWeight: '900' },
  formLabel: { fontSize: '11px', fontWeight: '800', color: '#aaaacc', textTransform: 'uppercase', letterSpacing: '0.07em' },
  formInput: { padding: '9px 12px', borderRadius: '10px', border: '2px solid #e8e8f0', fontSize: '14px', background: 'white', color: '#3c3c5a', outline: 'none', width: '100%', boxSizing: 'border-box', fontWeight: '700', fontFamily: "'Nunito', sans-serif" },
  formTextarea: { padding: '9px 12px', borderRadius: '10px', border: '2px solid #e8e8f0', fontSize: '14px', background: 'white', color: '#3c3c5a', outline: 'none', width: '100%', boxSizing: 'border-box', resize: 'vertical', fontFamily: "'Nunito', sans-serif", fontWeight: '700' },
  btnSave: { marginTop: '4px', padding: '11px', background: '#5bc236', color: 'white', border: 'none', borderRadius: '12px', borderBottom: '4px solid #3e9a22', cursor: 'pointer', fontSize: '14px', fontWeight: '900', fontFamily: "'Nunito', sans-serif" },

  drillMain: { background: '#fff', padding: '28px', borderRadius: '20px', border: '2.5px solid #e8e8f0' },

  scenarioDisplay: { marginBottom: '20px' },
  scenarioBadge: { display: 'inline-block', background: '#f0fff0', color: '#3a9a2a', padding: '4px 14px', borderRadius: '999px', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.07em', border: '1.5px solid #b0e8b0' },
  turnBadge: { display: 'inline-block', background: '#eef4ff', color: '#3a6ea5', padding: '4px 14px', borderRadius: '999px', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.07em', border: '1.5px solid #b8d4f0' },
  passedBadge: { display: 'inline-block', background: '#5bc236', color: 'white', padding: '4px 14px', borderRadius: '999px', fontSize: '11px', fontWeight: '900', letterSpacing: '0.07em' },
  scenarioTitle: { fontSize: '22px', fontWeight: '900', color: '#3c3c5a', marginBottom: '6px', marginTop: '10px' },
  scenarioSetup: { fontSize: '13px', color: '#7b7ba0', fontWeight: '700', margin: '0 0 14px', lineHeight: 1.5 },
  npcLineLabel: { margin: '0 0 6px', fontSize: '11px', fontWeight: '900', color: '#aaaacc', textTransform: 'uppercase', letterSpacing: '0.07em' },
  scenarioPrompt: { background: '#f8f9ff', border: '2px solid #e8e8f0', borderRadius: '16px', padding: '20px', marginBottom: '16px' },
  btnSpeak: { background: '#5bc236', color: 'white', border: 'none', borderBottom: '4px solid #3e9a22', padding: '11px 24px', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: '900', fontFamily: "'Nunito', sans-serif" },
  btnPause: { background: '#fff', color: '#7b7ba0', border: '2.5px solid #e8e8f0', padding: '9px 22px', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: '900', fontFamily: "'Nunito', sans-serif" },
  btnResume: { background: '#5BA4D4', color: 'white', border: 'none', borderBottom: '4px solid #3a7fa8', padding: '11px 24px', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: '900', fontFamily: "'Nunito', sans-serif" },
  pausedBadge: { display: 'inline-block', background: '#eef0f5', color: '#5c5c7a', padding: '14px 32px', borderRadius: '999px', fontSize: '20px', fontWeight: '900' },


  // Hints
  hintSection: { marginBottom: '16px' },
  btnHint: { background: '#fff7e6', border: '2px solid #f5a623', borderRadius: '12px', padding: '9px 18px', cursor: 'pointer', fontSize: '13px', fontWeight: '900', color: '#c07800', fontFamily: "'Nunito', sans-serif", marginBottom: '10px' },
  hintCard: { background: '#fff7e6', border: '2px solid #f5a623', borderRadius: '14px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' },
  hintRow: { display: 'flex', gap: '10px', alignItems: 'flex-start' },
  hintNum: { fontSize: '10px', fontWeight: '900', color: '#c07800', textTransform: 'uppercase', letterSpacing: '0.07em', flexShrink: 0, paddingTop: 2 },
  hintText: { fontSize: '13px', fontWeight: '700', color: '#3c3c5a', lineHeight: 1.5 },
  hintNote: { fontSize: '11px', fontWeight: '700', color: '#c07800', borderTop: '1px solid #f5d090', paddingTop: '8px', marginTop: '4px' },

  // Conversation thread
  btnToggleHistory: { width: '100%', background: '#f8f9ff', border: '2px solid #e8e8f0', borderRadius: '12px', padding: '10px 16px', cursor: 'pointer', fontSize: '13px', fontWeight: '900', color: '#7b7ba0', fontFamily: "'Nunito', sans-serif", textAlign: 'left', marginBottom: '8px' },
  conversationThread: { background: '#f8f9ff', border: '2px solid #e8e8f0', borderRadius: '18px', padding: '18px', marginBottom: '8px' },
  threadLabel: { fontSize: '11px', fontWeight: '900', color: '#aaaacc', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '16px' },
  turnBlock: { marginBottom: '16px' },
  npcBubble: { background: '#eef4ff', border: '2px solid #b8d4f0', borderRadius: '14px 14px 14px 4px', padding: '12px 16px', marginBottom: '8px' },
  studentBubble: { background: '#fff', border: '2px solid #e8e8f0', borderRadius: '14px 14px 14px 4px', padding: '12px 16px', marginBottom: '8px' },
  coachBubble: { borderRadius: '14px 14px 4px 14px', padding: '12px 16px', border: '2px solid' },
  coachPass: { background: '#f0fff0', borderColor: '#5bc236' },
  coachFail: { background: '#fff7e6', borderColor: '#f5a623' },
  overallCard: { borderRadius: '18px', padding: '18px 20px', border: '2.5px solid', marginTop: '4px' },
  overallSubtext: { fontSize: '13px', fontWeight: '700', color: '#5c5c7a', margin: '6px 0 0', lineHeight: 1.5 },
  bubbleMeta: { fontSize: '11px', fontWeight: '900', color: '#aaaacc', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' },
  bubbleText: { fontSize: '14px', fontWeight: '700', color: '#3c3c5a', margin: 0, lineHeight: 1.6 },
  hintUsedTag: { fontSize: '10px', fontWeight: '900', background: '#fff7e6', color: '#c07800', border: '1.5px solid #f5a623', borderRadius: '999px', padding: '1px 7px' },
  xpTagInline: { color: 'white', fontWeight: '900', fontSize: '11px', borderRadius: '999px', padding: '2px 8px' },
  btnReplay: { background: 'transparent', color: '#aaaacc', border: '1.5px solid #e8e8f0', padding: '5px 14px', borderRadius: '10px', cursor: 'pointer', fontSize: '12px', fontWeight: '800', fontFamily: "'Nunito', sans-serif", marginTop: '8px' },
  streakBanner: { background: '#fff7e6', border: '2px solid #f5a623', borderRadius: '12px', padding: '8px 16px', marginTop: '10px', fontWeight: '900', fontSize: '14px', color: '#c07800' },

  recordingControls: { textAlign: 'center', margin: '24px 0' },
  timerCircle: { width: '90px', height: '90px', borderRadius: '50%', background: '#5BA4D4', color: 'white', fontSize: '40px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', boxShadow: '0 4px 16px rgba(91,164,212,0.4)', animation: 'pulseTimer 1s ease-in-out infinite' },
  listeningDot: { fontSize: '40px', animation: 'pulseTimer 1s ease-in-out infinite' },
  recordingStatus: { marginTop: '14px', fontWeight: '900', fontSize: '15px', color: '#e05a5a', letterSpacing: '0.05em' },
  turnBadgeFlash: { display: 'inline-block', padding: '14px 28px', borderRadius: '999px', fontSize: '20px', fontWeight: '900', animation: 'popIn 0.25s ease' },
  turnBadgePass: { background: '#f0fff0', color: '#3a9a2a', border: '2.5px solid #5bc236' },
  turnBadgeFail: { background: '#fff7e6', color: '#c07800', border: '2.5px solid #f5a623' },

  transcriptBox: { background: '#f8f9ff', border: '2px solid #e8e8f0', padding: '16px 20px', borderRadius: '16px', margin: '18px 0' },

  loadingBox: { background: '#f0fff0', border: '2px solid #b0e8b0', padding: '16px 20px', borderRadius: '14px', textAlign: 'center', color: '#3a9a2a', fontWeight: '800' },

  // Category overview
  overviewContainer: { marginBottom: '24px' },
  overviewHeader: { marginBottom: '24px' },
  backBtn: { background: '#fff', border: '2.5px solid #e8e8f0', borderRadius: '14px', padding: '10px 20px', cursor: 'pointer', fontSize: '14px', fontWeight: '900', color: '#3c3c5a', fontFamily: "'Nunito', sans-serif", marginBottom: '16px', display: 'inline-block' },
  overviewTitle: { fontSize: '26px', fontWeight: '900', color: '#3c3c5a', margin: '0 0 4px' },
  overviewSub: { fontSize: '13px', color: '#7b7ba0', fontWeight: '700', margin: 0 },
  overviewSection: { background: '#fff', border: '2.5px solid #e8e8f0', borderRadius: '20px', padding: '20px 24px', marginBottom: '16px', transition: 'border-color 0.2s' },
  overviewSectionFocused: { borderColor: '#5BA4D4', boxShadow: '0 0 0 3px rgba(91,164,212,0.15)' },
  overviewCatHeader: { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' },
  overviewCatEmoji: { fontSize: '28px', flexShrink: 0 },
  overviewCatName: { fontSize: '18px', fontWeight: '900', color: '#3c3c5a' },
  overviewCatMeta: { fontSize: '12px', fontWeight: '700', color: '#aaaacc', marginTop: '2px' },
  overviewCatBarWrap: { flex: 1 },
  overviewCatBar: { height: '8px', background: '#f0f0f8', borderRadius: 999, overflow: 'hidden' },
  overviewCatFill: { height: '100%', borderRadius: 999, transition: 'width 0.4s ease' },
  overviewScenarioGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' },
  overviewScenarioCard: { background: '#f8f9ff', border: '2px solid #e8e8f0', borderRadius: '16px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px' },
  overviewScenarioTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' },
  overviewScenarioTitle: { fontSize: '14px', fontWeight: '900', color: '#3c3c5a', flex: 1 },
  overviewScenarioPrompt: { fontSize: '13px', color: '#7b7ba0', fontWeight: '700', margin: 0, lineHeight: '1.5', flex: 1 },
  overviewPracticeBtn: { background: '#5BA4D4', color: 'white', border: 'none', borderBottom: '3px solid #3a7fa8', borderRadius: '12px', padding: '8px 16px', cursor: 'pointer', fontSize: '13px', fontWeight: '900', fontFamily: "'Nunito', sans-serif", alignSelf: 'flex-start', marginTop: 'auto' },
};

export default SpeakingDrillSEN;
