export const RANKS = [
  { emoji: '🌱', name: 'Wandering Student',  min: 0,      max: 199,      tier: 0 },
  { emoji: '📖', name: 'Curious Learner',    min: 200,    max: 499,      tier: 1 },
  { emoji: '✏️',  name: 'Dedicated Pupil',   min: 500,    max: 999,      tier: 1 },
  { emoji: '🎯', name: 'Focused Scholar',    min: 1000,   max: 1999,     tier: 2 },
  { emoji: '⚡', name: 'Problem Solver',     min: 2000,   max: 3499,     tier: 2 },
  { emoji: '🔥', name: 'Relentless Grinder', min: 3500,   max: 5999,     tier: 3 },
  { emoji: '🧠', name: 'Deep Thinker',       min: 6000,   max: 9999,     tier: 3 },
  { emoji: '⚔️',  name: 'Code Warrior',      min: 10000,  max: 15999,    tier: 4 },
  { emoji: '🌀', name: 'Algorithm Adept',    min: 16000,  max: 24999,    tier: 4 },
  { emoji: '🏛️',  name: 'Scholar of the Arc',min: 25000,  max: 39999,    tier: 5 },
  { emoji: '🌙', name: 'Midnight Coder',     min: 40000,  max: 59999,    tier: 5 },
  { emoji: '👁️',  name: 'The Enlightened',   min: 60000,  max: 89999,    tier: 6 },
  { emoji: '🌟', name: 'Grand Master',       min: 90000,  max: 129999,   tier: 6 },
  { emoji: '🧘', name: 'The Sage',           min: 130000, max: Infinity, tier: 7 },
];

export const QUOTES = [
  '"Study as though you cannot catch up to it, as though you fear even losing sight of it." — Confucius',
  '"Rocks in my path? I shall take them all and with them build my castle."',
  '"The man who moves a mountain begins by carrying away small stones." — Confucius',
  '"It does not matter how slowly you go as long as you do not stop." — Confucius',
  '"Waste no more time arguing about what a good man should be. Be one." — Marcus Aurelius',
  '"You have power over your mind, not outside events. Realize this, and you will find strength." — Marcus Aurelius',
  '"When you arise in the morning, think of what a precious privilege it is to be alive." — Marcus Aurelius',
];

export const CALC_STAGES = [
  {
    id: 1, label: 'Stage 1 — Algebra & Calc 1 Foundations', color: '#5bc236', unlockXP: 0,
    topics: [
      { id: 'algebra-basics',   name: 'Algebra Fundamentals',            emoji: '🔢',  prompt: 'algebra fundamentals including order of operations, solving linear equations, inequalities, absolute value equations, and working with variables and expressions' },
      { id: 'algebra-poly',     name: 'Polynomials & Factoring',         emoji: '📦',  prompt: 'polynomials and factoring including expanding, factoring quadratics (ac method, grouping, difference of squares, perfect square trinomials), and polynomial long division' },
      { id: 'algebra-rational', name: 'Rational Expressions',            emoji: '➗',  prompt: 'rational expressions including simplifying, multiplying, dividing, adding, and subtracting rational expressions, and solving rational equations' },
      { id: 'algebra-expo',     name: 'Exponents & Radicals',            emoji: '√',   prompt: 'exponent rules (product rule, quotient rule, power rule, negative exponents, zero exponent) and radicals including simplifying, rationalizing denominators, and fractional exponents' },
      { id: 'algebra-func',     name: 'Functions & Graphs',              emoji: '📈',  prompt: 'functions including domain and range, function notation, composition of functions, inverse functions, transformations of graphs (shifts, reflections, stretches)' },
      { id: 'algebra-systems',  name: 'Systems & Word Problems',         emoji: '🧩',  prompt: 'systems of equations (substitution and elimination methods), systems of inequalities, and translating word problems into algebraic equations' },
      { id: 'deriv-rules',      name: 'Derivative Rules',                emoji: 'd/dx',prompt: 'basic derivative rules (power rule, product rule, quotient rule, sum/difference rule, constant rule)' },
      { id: 'chain-rule',       name: 'Chain Rule & Implicit Diff.',     emoji: '🔗',  prompt: "chain rule and implicit differentiation" },
      { id: 'deriv-apps',       name: 'Applications of Derivatives',     emoji: '📉',  prompt: "applications of derivatives including related rates, optimization, mean value theorem, and L'Hopital's rule" },
      { id: 'curve-sketch',     name: 'Curve Sketching',                 emoji: '✏️',  prompt: 'curve sketching using derivatives including finding critical points, inflection points, concavity, and asymptotes' },
      { id: 'integrals',        name: 'Definite & Indefinite Integrals', emoji: '∫',   prompt: 'definite and indefinite integrals including the power rule for integration and basic antiderivatives' },
      { id: 'ftc',              name: 'Fundamental Theorem of Calculus', emoji: '⚡',  prompt: 'Fundamental Theorem of Calculus (both parts), including evaluating definite integrals using antiderivatives' },
    ],
  },
  {
    id: 2, label: 'Stage 2 — Bridge to Calc 2', color: '#1cb0f6', unlockXP: 200,
    topics: [
      { id: 'u-sub',       name: 'U-Substitution (deep)',        emoji: 'u',   prompt: 'u-substitution for integration including definite integral substitution with bound changes' },
      { id: 'area-curves', name: 'Areas Between Curves',         emoji: '📐',  prompt: 'finding areas between curves using integration' },
      { id: 'volumes',     name: 'Volumes of Revolution',        emoji: '🌀',  prompt: 'volumes of revolution using disk method, washer method, and shell method' },
      { id: 'arc-length',  name: 'Arc Length & Surface Area',    emoji: '〰️', prompt: 'arc length and surface area of revolution using integration' },
      { id: 'avg-value',   name: 'Average Value & Accumulation', emoji: '∑',   prompt: 'average value of a function and accumulation functions' },
    ],
  },
  {
    id: 3, label: 'Stage 3 — Calc 2 Core', color: '#ce82ff', unlockXP: 600,
    topics: [
      { id: 'ibp',          name: 'Integration by Parts',          emoji: '∫u',  prompt: 'integration by parts using the LIATE rule' },
      { id: 'trig-int',     name: 'Trig Integrals',                emoji: 'sin', prompt: 'trigonometric integrals including powers of sin/cos and using Pythagorean identities' },
      { id: 'trig-sub',     name: 'Trig Substitution',             emoji: 'θ',   prompt: 'trigonometric substitution for integration' },
      { id: 'partial-frac', name: 'Partial Fractions',             emoji: '1/x', prompt: 'partial fraction decomposition for integration' },
      { id: 'improper',     name: 'Improper Integrals',            emoji: '∞',   prompt: 'improper integrals with infinite limits or discontinuous integrands' },
      { id: 'sequences',    name: 'Sequences',                     emoji: 'aₙ',  prompt: 'sequences including limits of sequences, monotone sequences, and bounded sequences' },
      { id: 'series',       name: 'Series & Convergence Tests',    emoji: 'Σ',   prompt: 'series and convergence tests including geometric series, p-series, comparison test, ratio test, alternating series test, and integral test' },
      { id: 'taylor',       name: 'Taylor & Maclaurin Series',     emoji: '∿',   prompt: 'Taylor series and Maclaurin series including common series for eˣ, sin x, cos x, and radius of convergence' },
      { id: 'parametric',   name: 'Parametric Equations',          emoji: 't→',  prompt: 'parametric equations including derivatives, arc length, and area' },
      { id: 'polar',        name: 'Polar Coordinates',             emoji: 'r,θ', prompt: 'polar coordinates including graphing, area, and arc length in polar form' },
    ],
  },
];

export const CALC_BADGES = [
  { icon: '🌱', name: 'First Step',         desc: 'Complete your first problem',                      check: d => d.totalProblems >= 1 },
  { icon: '🔢', name: 'Algebra Foundation', desc: 'Complete 5 algebra problems',                      check: d => ['algebra-basics','algebra-poly','algebra-rational','algebra-expo','algebra-func','algebra-systems'].reduce((a,k)=>a+(((d.topics||{})[k]||{}).problems||0),0)>=5 },
  { icon: '⚡', name: 'Derivative Demon',   desc: 'Complete 10 derivative problems',                  check: d => ['deriv-rules','chain-rule'].reduce((a,k)=>a+(((d.topics||{})[k]||{}).problems||0),0)>=10 },
  { icon: '∫',  name: 'Integral Warrior',   desc: 'Complete 10 integral problems',                    check: d => ['integrals','ftc'].reduce((a,k)=>a+(((d.topics||{})[k]||{}).problems||0),0)>=10 },
  { icon: '🔗', name: 'Chain Gang',         desc: 'Complete 5 chain rule problems',                   check: d => (((d.topics||{})['chain-rule']||{}).problems||0)>=5 },
  { icon: '📈', name: 'Optimizer',          desc: 'Complete 5 applications problems',                 check: d => (((d.topics||{})['deriv-apps']||{}).problems||0)>=5 },
  { icon: '✏️', name: 'Curve Master',       desc: 'Complete 5 curve sketching problems',              check: d => (((d.topics||{})['curve-sketch']||{}).problems||0)>=5 },
  { icon: '⚡', name: 'FTC Unlocked',       desc: 'Complete 5 FTC problems',                         check: d => (((d.topics||{})['ftc']||{}).problems||0)>=5 },
  { icon: '🌊', name: 'Stage 2 Unlocked',   desc: 'Reach 200 Calculus XP',                           check: d => d.totalXP>=200 },
  { icon: '🔮', name: 'Stage 3 Unlocked',   desc: 'Reach 600 Calculus XP',                           check: d => d.totalXP>=600 },
  { icon: 'u',  name: 'U-Sub Master',       desc: 'Complete 10 u-substitution problems',              check: d => (((d.topics||{})['u-sub']||{}).problems||0)>=10 },
  { icon: '🌀', name: 'Volume King',        desc: 'Complete 5 volumes of revolution problems',        check: d => (((d.topics||{})['volumes']||{}).problems||0)>=5 },
  { icon: '∫u', name: 'Parts Pro',          desc: 'Complete 10 integration by parts problems',        check: d => (((d.topics||{})['ibp']||{}).problems||0)>=10 },
  { icon: 'Σ',  name: 'Series Sage',        desc: 'Complete 10 series problems',                      check: d => (((d.topics||{})['series']||{}).problems||0)>=10 },
  { icon: '🏆', name: 'Centurion',          desc: 'Complete 100 total calculus problems',             check: d => d.totalProblems>=100 },
];

export const SUBJECTS = {
  calculus: {
    key: 'calculus', emoji: '∫', title: 'Calculus', accent: '#5bc236', accentDark: '#3e9a22',
    tagline: 'From algebra foundations to Calc 2 — one problem at a time.',
    isCalc: true,
    sources: ["Khan Academy (3×)","Professor Leonard YouTube (3×)","Organic Chemistry Tutor (3×)","Textbook problems (2×)","In-class work (2×)","Paul's Online Math Notes (2×)","Study notes (1×)"],
    sourceWeights: [3,3,3,2,2,2,1],
    xpMap: { easy: 10, medium: 20, hard: 35 },
  },
  cpp: {
    key: 'cpp', emoji: '⚙️', title: 'C++', accent: '#1cb0f6', accentDark: '#0a8fcc',
    tagline: 'Write code. Get graded. Level up.',
    subcats: ['Variables & Data Types','Loops & Control Flow','Functions & Scope','Arrays & Vectors','Pointers & References','STL & Classes'],
    subcatEmojis: ['🔢','🔁','⚡','📦','👉','🏗️'],
    fileExt: '.cpp', fileAccept: '.cpp,.h,.txt',
    sources: ['CS 102 Lab (3×)','LearnCPP.com (3×)','Textbook (2×)','In-class (2×)','Notes (1×)'],
    sourceWeights: [3,3,2,2,1],
    xpMap: { easy: 10, medium: 20, hard: 35 },
    badges: [
      { icon: '🏅', name: 'First Compile',  desc: 'Submit your first C++ program' },
      { icon: '🔒', name: 'Loop Hero',      desc: 'Complete 5 loop problems' },
      { icon: '🔒', name: 'A-Grade Coder',  desc: 'Score 90+ on a submission' },
      { icon: '🔒', name: 'Pointer Pro',    desc: 'Complete 10 pointer problems' },
      { icon: '🔒', name: 'STL Master',     desc: 'Complete 10 STL problems' },
      { icon: '🔒', name: 'Lab Grinder',    desc: 'Log 5 completed CS 102 labs' },
      { icon: '🔒', name: 'Clean Code',     desc: 'Score 100% on code quality' },
      { icon: '🔒', name: 'Perfect Week',   desc: 'Log work every day for 7 days' },
    ],
    problemPrompt: (subcat, diff) => `Generate a single C++ question for topic: ${subcat}, difficulty: ${diff}. Return ONLY JSON: {"problem":"under 4 sentences","answer":"correct answer or key code","hint":"one short hint"}. CS 102 level (Chapters 1-6). Easy=conceptual, Medium=write short function, Hard=full solution.`,
    checkPrompt:   (prob, ans, user) => `C++ question: ${prob}\nCorrect: ${ans}\nStudent: ${user}\nReturn ONLY JSON: {"correct":true/false,"feedback":"2-3 sentences, encouraging CS instructor tone"}. Accept equivalent logic.`,
    gradePrompt:   (fname, code) => `Grade this CS 102 C++ program.\nFile: ${fname}\nCode:\n${code}\nReturn ONLY JSON: {"correctness":0-100,"quality":0-100,"style":0-100,"overall":0-100,"letter":"A/B/C/D/F","feedback":"4-6 sentences: what works, issues, one improvement. Encouraging but honest."}`,
  },
  java: {
    key: 'java', emoji: '☕', title: 'Java', accent: '#f5a623', accentDark: '#c07800',
    tagline: 'Write once. Run everywhere. Level up.',
    subcats: ['Variables & Primitives','OOP & Classes','Loops & Control Flow','Arrays & ArrayLists','Inheritance & Interfaces','Exception Handling'],
    subcatEmojis: ['🔢','🏗️','🔁','📦','🧬','⚠️'],
    fileExt: '.java', fileAccept: '.java,.txt',
    sources: ['Codecademy (3×)','Class assignment (3×)','Textbook (2×)','In-class (2×)','Notes (1×)'],
    sourceWeights: [3,3,2,2,1],
    xpMap: { easy: 10, medium: 20, hard: 35 },
    badges: [
      { icon: '🔒', name: 'Hello World',       desc: 'Complete your first Java problem' },
      { icon: '🔒', name: 'OOP Rookie',        desc: 'Complete 5 OOP problems' },
      { icon: '🔒', name: 'First Compile',     desc: 'Submit your first Java file' },
      { icon: '🔒', name: 'Loop Hero',         desc: 'Complete 10 loop problems' },
      { icon: '🔒', name: 'Inheritance Pro',   desc: 'Complete 10 inheritance problems' },
      { icon: '🔒', name: 'Exception Tamer',   desc: 'Complete 5 exception handling problems' },
      { icon: '🔒', name: 'A-Grade Coder',     desc: 'Score 90+ on a submission' },
      { icon: '🔒', name: 'Perfect Week',      desc: 'Log work every day for 7 days' },
    ],
    problemPrompt: (subcat, diff) => `Generate a single Java question for topic: ${subcat}, difficulty: ${diff}. Return ONLY JSON: {"problem":"under 4 sentences","answer":"correct answer or key code","hint":"one short hint"}. Intro Java level. Easy=conceptual, Medium=write short method, Hard=full solution.`,
    checkPrompt:   (prob, ans, user) => `Java question: ${prob}\nCorrect: ${ans}\nStudent: ${user}\nReturn ONLY JSON: {"correct":true/false,"feedback":"2-3 sentences, encouraging Java instructor tone"}`,
    gradePrompt:   (fname, code) => `Grade this intro Java program.\nFile: ${fname}\nCode:\n${code}\nReturn ONLY JSON: {"correctness":0-100,"quality":0-100,"style":0-100,"overall":0-100,"letter":"A/B/C/D/F","feedback":"4-6 sentences encouraging but honest."}`,
  },
  assembly: {
    key: 'assembly', emoji: '🔩', title: 'Assembly', accent: '#ce82ff', accentDark: '#9a4acc',
    tagline: 'Low level. High reward. Hardest unlock in the game.',
    subcats: ['Registers & Memory','MOV & Basic Instructions','Arithmetic & Logic','Jumps & Branching','The Stack & Procedures','Flags & Status Register'],
    subcatEmojis: ['🗂️','📋','➕','🔀','📚','🚩'],
    hasRef: true,
    sources: ['Class / lecture (3×)','Textbook / manual (2×)','Online tutorial (2×)','Personal notes (1×)'],
    sourceWeights: [3,2,2,1],
    xpMap: { easy: 15, medium: 30, hard: 50 },
    badges: [
      { icon: '🔒', name: 'First Instruction',  desc: 'Answer your first Assembly question' },
      { icon: '🔒', name: 'Register Rookie',    desc: 'Complete 5 registers problems' },
      { icon: '🔒', name: 'Stack Stacker',      desc: 'Complete 5 stack problems' },
      { icon: '🔒', name: 'Jump Master',        desc: 'Complete 10 jump problems' },
      { icon: '🔒', name: 'Flag Raiser',        desc: 'Complete 5 flags problems' },
      { icon: '🔒', name: 'Low Level Legend',   desc: 'Complete 25 total assembly problems' },
      { icon: '🔒', name: 'Hard Mode Hero',     desc: 'Answer 5 hard questions correctly' },
      { icon: '🔒', name: 'Perfect Week',       desc: 'Log work every day for 7 days' },
    ],
    problemPrompt: (subcat, diff) => `Generate a single x86 Assembly question for topic: ${subcat}, difficulty: ${diff}. Return ONLY JSON: {"problem":"clear question under 4 sentences, may include short code snippet","answer":"correct answer","hint":"one short hint"}. Easy=identify/define. Medium=trace code or write 1-3 instructions. Hard=write procedure or explain flag behavior. Plain English OK.`,
    checkPrompt:   (prob, ans, user) => `Assembly question: ${prob}\nCorrect: ${ans}\nStudent: ${user}\nReturn ONLY JSON: {"correct":true/false,"feedback":"2-3 sentences, patient encouraging tone since this is hard material"}. Be generous with equivalent answers.`,
  },
  speech: {
    key: 'speech', emoji: '🎤', title: 'Speech', accent: '#5BA4D4', accentDark: '#3a7fa8',
    tagline: 'Practice speaking. Build confidence. One scenario at a time.',
  },
  typing: {
    key: 'typing', emoji: '⌨️', title: 'Typing', accent: '#FF6B9D', accentDark: '#cc4477',
    tagline: 'Learn to type with your fingers in the right position.',
  },
  listentype: {
    key: 'listentype', emoji: '🎧', title: 'Listen & Type', accent: '#9B59B6', accentDark: '#6c3483',
    tagline: 'Hear it. Say it. Type it. All in one.',
  },
};

export const SUBJECT_CARD_ORDER = ['calculus','cpp','java','assembly','speech','typing','listentype'];

export const RANK_LEVEL_SUBS = {
  1: 'You are beginning to find your footing.',
  2: 'The path grows clearer.',
  3: 'Your dedication is showing.',
  4: 'You are becoming dangerous.',
  5: 'Few reach this level.',
  6: 'You are operating at a high level now.',
  7: 'The summit is in sight.',
  8: 'Elite territory.',
  9: 'You are among the best.',
  10: 'Transcendent.',
  11: 'Legendary grind.',
  12: 'Almost there.',
  13: 'The final climb.',
  14: 'You have achieved The Sage. Eternal glory. 🧘',
};

export const CLAUDE_ENDPOINT = 'https://gleeful-crumble-92eb73.netlify.app/.netlify/functions/claude';
export const EVALUATE_SPEECH_ENDPOINT = 'https://gleeful-crumble-92eb73.netlify.app/.netlify/functions/evaluate-speech';

/**
 * Dedicated speech evaluation call — routes to the evaluate-speech function.
 * Accepts optional multimodal fields: bodyLanguage, facialExpression, tone.
 * These are ignored server-side when absent, so the API is forward-compatible
 * with computer vision / VR data without any further changes here.
 */
export async function callSpeechEval({
  scenarioPrompt,
  userTranscript,
  scenarioCategory,
  bodyLanguage,
  facialExpression,
  tone,
}) {
  let res, data;
  try {
    res = await fetch(EVALUATE_SPEECH_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenarioPrompt, userTranscript, scenarioCategory, bodyLanguage, facialExpression, tone }),
    });
  } catch (e) {
    throw new Error('Network error — check your internet connection and try again.');
  }
  try { data = await res.json(); } catch (e) { throw new Error('Unexpected server response (status ' + res.status + '). Try again.'); }
  if (data.error) throw new Error('Evaluation error: ' + data.error);
  if (typeof data.passed !== 'boolean') throw new Error('Malformed evaluation response — please try again.');
  // Ensure all expected fields have safe fallbacks before returning
  return {
    passed: data.passed,
    score: typeof data.score === 'number' ? data.score : 50,
    feedback: data.feedback || 'Good effort — keep practising!',
    clarity: data.clarity || '',
    appropriateness: data.appropriateness || '',
    nonverbalNote: data.nonverbalNote || null,
  };
}

export function getRank(xp) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].min) return { index: i, ...RANKS[i] };
  }
  return { index: 0, ...RANKS[0] };
}

export function getToday() {
  return new Date().toISOString().split('T')[0];
}

export async function callClaude(prompt) {
  let res, data;
  try {
    res = await fetch(CLAUDE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 1000, messages: [{ role: 'user', content: prompt }] }),
    });
  } catch (e) {
    throw new Error('Network error — check your internet connection and try again.');
  }
  try { data = await res.json(); } catch (e) { throw new Error('Unexpected server response (status ' + res.status + '). Try again.'); }
  if (data.error) throw new Error('API error: ' + data.error.message);
  if (!data.content || !data.content[0]) throw new Error('Empty response from AI. Try again.');
  const raw = data.content[0].text.trim().replace(/```json|```/g, '').trim();
  try { return JSON.parse(raw); } catch (e) { throw new Error('Could not parse AI response. Try again.'); }
}

export const SUBJECT_MILESTONES = [100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];

export function getSubjectMilestone(xp) {
  for (let m of SUBJECT_MILESTONES) { if (xp < m) return m; }
  return SUBJECT_MILESTONES[SUBJECT_MILESTONES.length - 1];
}
export function getSubjectPrevMilestone(xp) {
  let prev = 0;
  for (let m of SUBJECT_MILESTONES) { if (xp < m) return prev; prev = m; }
  return SUBJECT_MILESTONES[SUBJECT_MILESTONES.length - 2];
}
