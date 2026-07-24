import React, { useState, useEffect, useCallback } from 'react';

// ─── Finger → key mapping ─────────────────────────────────────────────────
const FINGER_FOR_KEY = {
  q:'lp', a:'lp', z:'lp',
  w:'lr', s:'lr', x:'lr',
  e:'lm', d:'lm', c:'lm',
  r:'li', f:'li', v:'li', t:'li', g:'li', b:'li',
  y:'ri', h:'ri', n:'ri', u:'ri', j:'ri', m:'ri',
  i:'rm', k:'rm',
  o:'ro', l:'ro',
  p:'rp', ';':'rp',
  ' ':'th',
};

const FINGER_COLOR = {
  lp: '#FF6B9D',
  lr: '#FF9F43',
  lm: '#F9CA24',
  li: '#6AB04C',
  th: '#95A5A6',
  ri: '#48CAE4',
  rm: '#0096C7',
  ro: '#9B59B6',
  rp: '#E74C3C',
};

const FINGER_LABEL = {
  lp: 'Left Pinky',
  lr: 'Left Ring',
  lm: 'Left Middle',
  li: 'Left Index',
  th: 'Thumb',
  ri: 'Right Index',
  rm: 'Right Middle',
  ro: 'Right Ring',
  rp: 'Right Pinky',
};

const KB_ROWS = [
  ['q','w','e','r','t','y','u','i','o','p'],
  ['a','s','d','f','g','h','j','k','l',';'],
  ['z','x','c','v','b','n','m'],
];

// ─── Lessons ──────────────────────────────────────────────────────────────
const LESSONS = [
  {
    id: 'home', name: 'Home Row', emoji: '🏠', color: '#5bc236',
    desc: 'Place your fingers on A S D F (left) and J K L ; (right). These are your home keys!',
    exercises: [
      'aaa', 'sss', 'ddd', 'fff', 'jjj', 'kkk', 'lll',
      'asdf', 'jkl', 'asdf jkl',
      'fad', 'ask', 'all', 'fall', 'glad',
      'dad asks', 'a glad lad',
    ],
  },
  {
    id: 'top', name: 'Top Row', emoji: '⬆️', color: '#1cb0f6',
    desc: 'Reach up from home row to press Q W E R T Y U I O P',
    exercises: [
      'qqq', 'www', 'eee', 'rrr', 'ttt',
      'yyy', 'uuu', 'iii', 'ooo', 'ppp',
      'qwer', 'yuio', 'write', 'tower', 'power',
      'you tried', 'quiet power',
    ],
  },
  {
    id: 'bottom', name: 'Bottom Row', emoji: '⬇️', color: '#f5a623',
    desc: 'Reach down from home row to press Z X C V B N M',
    exercises: [
      'zzz', 'xxx', 'ccc', 'vvv', 'bbb', 'nnn', 'mmm',
      'zxcv', 'bnm', 'cave', 'zinc', 'came',
      'can move', 'came back',
    ],
  },
  {
    id: 'words', name: 'Words', emoji: '📝', color: '#ce82ff',
    desc: 'Use all the keys together to spell real words!',
    exercises: [
      'cat', 'dog', 'bat', 'man', 'ran', 'can',
      'jump', 'skip', 'wave', 'glow',
      'brave', 'strong', 'smart',
      'kind heart', 'well done', 'you rock',
    ],
  },
  {
    id: 'sentences', name: 'Sentences', emoji: '📖', color: '#FF6B9D',
    desc: 'Type full sentences — you are a star typist!',
    exercises: [
      'the cat sat',
      'a dog ran fast',
      'you can do it',
      'keep going strong',
      'i am a great typist',
      'practice makes perfect',
    ],
  },
];

const PRAISE = [
  '⭐ Amazing!', '🎉 Brilliant!', '🔥 On fire!', '💪 Strong!',
  '🌟 Superstar!', '✨ Fantastic!', '🎯 Spot on!', '🚀 Incredible!',
];

const XP_PERFECT = 8;
const XP_GOOD    = 5;
const XP_ATTEMPT = 2;

const MILESTONES = [100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];

// ─── Component ────────────────────────────────────────────────────────────
export default function TypingDrillSEN({ onXP, currentUser, isGuest, typingData }) {
  const [lessonIdx,  setLessonIdx]  = useState(0);
  const [exIdx,      setExIdx]      = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [mistakes,   setMistakes]   = useState(0);
  const [wrongKey,   setWrongKey]   = useState(null);
  const [flashState, setFlashState] = useState(null); // 'correct' | 'wrong'
  const [exDone,     setExDone]     = useState(false);
  const [sessionXP,  setSessionXP]  = useState(0);
  const [xpPopup,    setXpPopup]    = useState(null);
  const [doneMap,    setDoneMap]    = useState({});   // { lessonId: count }
  const [praiseMsg,  setPraiseMsg]  = useState(null);

  const lesson      = LESSONS[lessonIdx];
  const exercise    = lesson.exercises[exIdx] || '';
  const currentChar = !exDone ? (exercise[typedCount] || '') : '';
  const activeFinger = FINGER_FOR_KEY[currentChar] || null;

  // ── Key handler (document-level) ────────────────────────────────────
  const handleKeyDown = useCallback((e) => {
    // Prevent page scroll on space
    if (e.key === ' ') e.preventDefault();

    if (exDone) {
      if (e.key === 'Enter') nextExercise();
      return;
    }
    if (!currentChar) return;
    if (e.key.length > 1 && e.key !== ' ') return;

    const pressed  = e.key === ' ' ? ' ' : e.key.toLowerCase();
    const expected = currentChar.toLowerCase();

    if (pressed === expected) {
      setFlashState('correct');
      setTimeout(() => setFlashState(null), 130);
      const next = typedCount + 1;
      setTypedCount(next);

      if (next === exercise.length) {
        // Exercise complete
        const xp = mistakes === 0 ? XP_PERFECT : mistakes <= 3 ? XP_GOOD : XP_ATTEMPT;
        setExDone(true);
        setSessionXP(prev => prev + xp);
        setXpPopup(xp);
        setPraiseMsg(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
        setDoneMap(prev => ({ ...prev, [lesson.id]: (prev[lesson.id] || 0) + 1 }));
        onXP?.('typing', xp, 1, lesson.id);
        setTimeout(() => setXpPopup(null), 2200);
      }
    } else {
      setMistakes(prev => prev + 1);
      setWrongKey(pressed);
      setFlashState('wrong');
      setTimeout(() => { setWrongKey(null); setFlashState(null); }, 360);
    }
  }, [exDone, currentChar, typedCount, exercise, mistakes, lesson, onXP]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // ── Navigation ───────────────────────────────────────────────────────
  const nextExercise = useCallback(() => {
    const next = exIdx + 1 < lesson.exercises.length ? exIdx + 1 : 0;
    setExIdx(next);
    setTypedCount(0);
    setMistakes(0);
    setExDone(false);
    setPraiseMsg(null);
    setFlashState(null);
    setWrongKey(null);
  }, [exIdx, lesson]);

  const selectLesson = (idx) => {
    setLessonIdx(idx);
    setExIdx(0);
    setTypedCount(0);
    setMistakes(0);
    setExDone(false);
    setPraiseMsg(null);
    setFlashState(null);
    setWrongKey(null);
  };

  // ── XP stats ─────────────────────────────────────────────────────────
  const totalXP   = (typingData?.totalXP || 0) + sessionXP;
  const nextMile  = MILESTONES.find(m => totalXP < m) || MILESTONES[MILESTONES.length - 1];
  const prevMile  = (() => { let p = 0; for (const m of MILESTONES) { if (totalXP < m) return p; p = m; } return p; })();
  const xpPct     = Math.min(100, prevMile === nextMile ? 100 : ((totalXP - prevMile) / (nextMile - prevMile)) * 100);
  const totalDone = (typingData?.totalProblems || 0) + Object.values(doneMap).reduce((a, b) => a + b, 0);

  // ── Render helpers ────────────────────────────────────────────────────
  const CharBox = ({ char, i }) => {
    const isDone    = i < typedCount;
    const isCurrent = i === typedCount && !exDone;
    const finger    = FINGER_FOR_KEY[char] || 'th';
    const color     = FINGER_COLOR[finger];
    const isSpace   = char === ' ';

    return (
      <div style={{
        width: isSpace ? 34 : 50, height: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 10,
        border: `3px solid ${isDone ? '#5bc236' : isCurrent ? color : '#e8e8e8'}`,
        background: isDone ? '#edfce7' : isCurrent ? color + '22' : '#fafafa',
        fontSize: isSpace ? 12 : 22,
        fontWeight: 900, fontFamily: 'Nunito, monospace',
        color: isDone ? '#5bc236' : isCurrent ? color : '#ccc',
        boxShadow: isCurrent ? `0 0 14px ${color}66` : 'none',
        transform: isCurrent && flashState === 'wrong' ? 'translateX(-4px)' : 'none',
        transition: 'transform 0.1s, border-color 0.1s, box-shadow 0.15s',
        userSelect: 'none',
      }}>
        {isDone ? '✓' : isSpace ? '␣' : char.toUpperCase()}
      </div>
    );
  };

  const HandDiagram = () => {
    const LEFT = [
      { id:'lp', label:'Pinky', hint:'Q A Z' },
      { id:'lr', label:'Ring',  hint:'W S X' },
      { id:'lm', label:'Middle',hint:'E D C' },
      { id:'li', label:'Index', hint:'R F T G' },
      { id:'th', label:'Thumb', hint:'SPACE' },
    ];
    const RIGHT = [
      { id:'th', label:'Thumb', hint:'SPACE' },
      { id:'ri', label:'Index', hint:'Y H U J' },
      { id:'rm', label:'Middle',hint:'I K' },
      { id:'ro', label:'Ring',  hint:'O L' },
      { id:'rp', label:'Pinky', hint:'P ;' },
    ];

    const Finger = ({ f, isThumb }) => {
      const active = activeFinger === f.id;
      const c = FINGER_COLOR[f.id];
      return (
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, width: isThumb ? 34 : 38 }}>
          <div style={{
            width: isThumb ? 26 : 32,
            height: isThumb ? 46 : 72,
            background: active ? c : c + '38',
            borderRadius: isThumb ? '6px 6px 10px 10px' : '12px 12px 4px 4px',
            border: `2.5px solid ${active ? c : c + '80'}`,
            boxShadow: active ? `0 0 20px ${c}cc, 0 0 6px ${c}88` : 'none',
            transform: active ? 'translateY(-8px) scale(1.14)' : 'none',
            transition: 'all 0.2s cubic-bezier(.4,2,.5,1)',
          }}/>
          <div style={{ fontSize:9, fontWeight:700, color:'#999', textAlign:'center', lineHeight:1.3 }}>
            {label(f.label)}<br/>
            <span style={{ fontWeight:400, color:'#ccc', fontSize:8 }}>{f.hint}</span>
          </div>
        </div>
      );
    };

    const label = s => s; // identity — kept for future i18n

    return (
      <div style={{ display:'flex', gap:20, justifyContent:'center' }}>
        {[{ title:'LEFT HAND', fingers:LEFT }, { title:'RIGHT HAND', fingers:RIGHT }].map(hand => (
          <div key={hand.title}>
            <div style={{ textAlign:'center', fontSize:10, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:6 }}>
              {hand.title}
            </div>
            <div style={{ display:'flex', gap:3, alignItems:'flex-end' }}>
              {hand.fingers.map((f, i) => (
                <Finger key={f.id + hand.title + i} f={f} isThumb={f.id === 'th'} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const Keyboard = () => {
    const spaceActive = !exDone && currentChar === ' ';
    return (
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5, userSelect:'none' }}>
        {KB_ROWS.map((row, ri) => (
          <div key={ri} style={{ display:'flex', gap:5 }}>
            {row.map(k => {
              const finger  = FINGER_FOR_KEY[k] || 'th';
              const color   = FINGER_COLOR[finger];
              const isCurr  = !exDone && k === currentChar.toLowerCase();
              const isWrong = k === wrongKey;
              return (
                <div key={k} style={{
                  width:42, height:42,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  borderRadius:8,
                  background: isCurr ? color : color + '30',
                  border: `2px solid ${isCurr ? color : color + '70'}`,
                  color: isCurr ? '#fff' : '#555',
                  fontWeight:900, fontSize:15,
                  fontFamily:'Nunito, monospace',
                  boxShadow: isCurr ? `0 0 18px ${color}cc, 0 0 6px ${color}88` : 'none',
                  transform: isWrong ? 'scale(0.87)' : isCurr ? 'scale(1.12)' : 'none',
                  transition:'all 0.12s',
                  cursor:'default',
                }}>
                  {k.toUpperCase()}
                </div>
              );
            })}
          </div>
        ))}
        {/* Space bar */}
        <div style={{
          width:280, height:36,
          background: spaceActive ? FINGER_COLOR.th : FINGER_COLOR.th + '30',
          border: `2px solid ${spaceActive ? FINGER_COLOR.th : FINGER_COLOR.th + '70'}`,
          borderRadius:8,
          display:'flex', alignItems:'center', justifyContent:'center',
          fontWeight:900, fontSize:12, fontFamily:'Nunito, sans-serif',
          color: spaceActive ? '#fff' : '#999',
          boxShadow: spaceActive ? `0 0 18px ${FINGER_COLOR.th}cc` : 'none',
          transform: spaceActive ? 'scale(1.04)' : 'none',
          transition:'all 0.12s',
          letterSpacing:2, cursor:'default',
        }}>
          SPACE
        </div>
      </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div style={{
      fontFamily:'Nunito, sans-serif',
      maxWidth:680, margin:'0 auto',
      padding:'16px 12px 40px',
      minHeight:'100vh',
    }}>
      {/* Header */}
      <div style={{ textAlign:'center', marginBottom:14 }}>
        <div style={{ fontSize:26, fontWeight:900, color:'#333' }}>⌨️ Typing Practice</div>
        <div style={{ fontSize:13, color:'#aaa', marginTop:2 }}>Learn to type with the right fingers!</div>
      </div>

      {/* Stats bar */}
      <div style={{
        display:'flex', gap:12, alignItems:'center', justifyContent:'center', flexWrap:'wrap',
        background:'#fff', borderRadius:16, padding:'12px 20px', marginBottom:14,
        boxShadow:'0 2px 10px rgba(0,0,0,0.06)',
      }}>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:20, fontWeight:900, color:'#5bc236' }}>{totalXP}</div>
          <div style={{ fontSize:10, color:'#bbb', fontWeight:700, letterSpacing:0.5 }}>TOTAL XP</div>
        </div>
        <div style={{ width:1, height:32, background:'#eee' }}/>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:20, fontWeight:900, color:'#1cb0f6' }}>{totalDone}</div>
          <div style={{ fontSize:10, color:'#bbb', fontWeight:700, letterSpacing:0.5 }}>DONE</div>
        </div>
        <div style={{ width:1, height:32, background:'#eee' }}/>
        <div style={{ flex:1, minWidth:140 }}>
          <div style={{ fontSize:10, color:'#bbb', fontWeight:700, letterSpacing:0.5, marginBottom:5 }}>NEXT MILESTONE: {nextMile} XP</div>
          <div style={{ background:'#f0f0f0', borderRadius:999, height:9, overflow:'hidden' }}>
            <div style={{
              width:`${xpPct}%`,
              background:'linear-gradient(90deg,#5bc236,#1cb0f6)',
              height:'100%', borderRadius:999,
              transition:'width 0.4s ease',
            }}/>
          </div>
        </div>
      </div>

      {/* Lesson tabs */}
      <div style={{ display:'flex', gap:6, justifyContent:'center', flexWrap:'wrap', marginBottom:14 }}>
        {LESSONS.map((l, i) => {
          const active = i === lessonIdx;
          const done   = doneMap[l.id] || 0;
          return (
            <button key={l.id} onClick={() => selectLesson(i)} style={{
              padding:'7px 14px', borderRadius:999,
              border: `2.5px solid ${active ? l.color : '#e0e0e0'}`,
              background: active ? l.color : '#fff',
              color: active ? '#fff' : '#777',
              fontWeight:900, fontSize:13, cursor:'pointer',
              fontFamily:'Nunito, sans-serif',
              display:'flex', alignItems:'center', gap:6,
              boxShadow: active ? `0 4px 14px ${l.color}44` : 'none',
              transition:'all 0.18s',
            }}>
              <span>{l.emoji}</span>
              <span>{l.name}</span>
              {done > 0 && (
                <span style={{
                  fontSize:10, borderRadius:999, padding:'1px 6px',
                  background: active ? 'rgba(255,255,255,0.25)' : l.color + '20',
                  color: active ? '#fff' : l.color,
                }}>
                  {done}✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Exercise card */}
      <div style={{
        background:'#fff', borderRadius:20, padding:20,
        boxShadow:'0 4px 20px rgba(0,0,0,0.07)',
        marginBottom:12,
        border:`2px solid ${lesson.color}22`,
      }}>
        {/* Lesson description + progress */}
        <div style={{ textAlign:'center', marginBottom:12 }}>
          <div style={{ fontSize:13, color:'#999', fontWeight:600 }}>{lesson.desc}</div>
          <div style={{ fontSize:11, color:'#ccc', marginTop:3 }}>Exercise {exIdx + 1} of {lesson.exercises.length}</div>
        </div>
        <div style={{ background:'#f5f5f5', borderRadius:999, height:6, marginBottom:18, overflow:'hidden' }}>
          <div style={{
            width:`${(exIdx / lesson.exercises.length) * 100}%`,
            height:'100%', background:lesson.color, borderRadius:999, transition:'width 0.3s',
          }}/>
        </div>

        {!exDone ? (
          <>
            {/* Character boxes */}
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center', marginBottom:18, minHeight:58 }}>
              {exercise.split('').map((char, i) => (
                <CharBox key={i} char={char} i={i} />
              ))}
            </div>

            {/* Active finger hint */}
            {activeFinger && (
              <div style={{ textAlign:'center', marginBottom:12 }}>
                <span style={{
                  display:'inline-block', padding:'6px 18px', borderRadius:999,
                  background: FINGER_COLOR[activeFinger] + '18',
                  color: FINGER_COLOR[activeFinger],
                  fontWeight:800, fontSize:13,
                  border:`1.5px solid ${FINGER_COLOR[activeFinger]}44`,
                }}>
                  Use your {FINGER_LABEL[activeFinger]}
                </span>
              </div>
            )}

            {/* Mistake count */}
            {mistakes > 0 && (
              <div style={{ textAlign:'center', fontSize:12, color:'#f5a623', fontWeight:700 }}>
                {mistakes} {mistakes === 1 ? 'mistake' : 'mistakes'} — you can do it! 💪
              </div>
            )}
          </>
        ) : (
          /* ── Exercise complete ── */
          <div style={{ textAlign:'center', padding:'10px 0 6px' }}>
            <div style={{ fontSize:52, marginBottom:8 }}>🎉</div>
            <div style={{ fontSize:22, fontWeight:900, color:lesson.color, marginBottom:6 }}>{praiseMsg}</div>
            <div style={{ fontSize:13, color:'#aaa', marginBottom:18 }}>
              {mistakes === 0
                ? '✨ Perfect — no mistakes!'
                : `Completed with ${mistakes} mistake${mistakes === 1 ? '' : 's'}`}
            </div>
            <button onClick={nextExercise} style={{
              padding:'12px 32px', borderRadius:999,
              background: lesson.color, color:'#fff',
              fontWeight:900, fontSize:16, border:'none', cursor:'pointer',
              fontFamily:'Nunito, sans-serif',
              boxShadow:`0 4px 16px ${lesson.color}66`,
            }}>
              {exIdx + 1 < lesson.exercises.length ? 'Next Exercise →' : 'Play Again 🔄'}
            </button>
            <div style={{ fontSize:11, color:'#ccc', marginTop:10 }}>or press Enter</div>
          </div>
        )}
      </div>

      {/* Hand diagram */}
      <div style={{
        background:'#fff', borderRadius:20, padding:'16px 16px 20px',
        boxShadow:'0 4px 20px rgba(0,0,0,0.06)', marginBottom:12,
      }}>
        <div style={{ textAlign:'center', fontSize:11, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:14 }}>
          HAND POSITION
        </div>
        <HandDiagram />
      </div>

      {/* Keyboard */}
      <div style={{
        background:'#fff', borderRadius:20, padding:'16px 16px 20px',
        boxShadow:'0 4px 20px rgba(0,0,0,0.06)',
      }}>
        <div style={{ textAlign:'center', fontSize:11, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:14 }}>
          KEYBOARD
        </div>
        <Keyboard />

        {/* Finger colour legend */}
        <div style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', marginTop:16 }}>
          {[
            {id:'lp',label:'L.Pinky'}, {id:'lr',label:'L.Ring'}, {id:'lm',label:'L.Middle'}, {id:'li',label:'L.Index'},
            {id:'th',label:'Thumb'},
            {id:'ri',label:'R.Index'}, {id:'rm',label:'R.Middle'}, {id:'ro',label:'R.Ring'}, {id:'rp',label:'R.Pinky'},
          ].map(f => (
            <div key={f.id} style={{ display:'flex', alignItems:'center', gap:4, fontSize:10, color:'#aaa', fontWeight:700 }}>
              <div style={{ width:11, height:11, borderRadius:3, background:FINGER_COLOR[f.id], flexShrink:0 }}/>
              {f.label}
            </div>
          ))}
        </div>
      </div>

      {/* XP popup */}
      {xpPopup !== null && (
        <div style={{
          position:'fixed', bottom:80, left:'50%', transform:'translateX(-50%)',
          background:'#5bc236', color:'#fff',
          fontWeight:900, fontSize:18, borderRadius:999,
          padding:'12px 28px',
          boxShadow:'0 4px 24px rgba(91,194,54,0.45)',
          zIndex:9999,
          animation:'sen-fadein 0.3s ease',
          whiteSpace:'nowrap',
        }}>
          +{xpPopup} XP ⭐
        </div>
      )}

      <style>{`
        @keyframes sen-fadein {
          from { opacity:0; transform:translateX(-50%) translateY(14px); }
          to   { opacity:1; transform:translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
}
