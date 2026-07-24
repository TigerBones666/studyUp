import React, { useState, useEffect, useCallback } from 'react';
import useSpeechRecognition from '../hooks/useSpeechRecognition';

// ─── Finger / key mapping ────────────────────────────────────────────────────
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
  lp:'#FF6B9D', lr:'#FF9F43', lm:'#F9CA24', li:'#6AB04C',
  th:'#95A5A6',
  ri:'#48CAE4', rm:'#0096C7', ro:'#9B59B6', rp:'#E74C3C',
};
const FINGER_LABEL = {
  lp:'Left Pinky', lr:'Left Ring', lm:'Left Middle', li:'Left Index',
  th:'Thumb',
  ri:'Right Index', rm:'Right Middle', ro:'Right Ring', rp:'Right Pinky',
};
const KB_ROWS = [
  ['q','w','e','r','t','y','u','i','o','p'],
  ['a','s','d','f','g','h','j','k','l',';'],
  ['z','x','c','v','b','n','m'],
];

// ─── Content ─────────────────────────────────────────────────────────────────
const SETS = [
  {
    id: 'basic', name: 'Basic Words', emoji: '🌱', color: '#5bc236',
    type: 'dictation',
    items: [
      { word:'cat' }, { word:'dog' }, { word:'run' }, { word:'sit' },
      { word:'help' }, { word:'stop' }, { word:'kind' }, { word:'safe' },
      { word:'home' }, { word:'play' }, { word:'smile' }, { word:'brave' },
    ],
  },
  {
    id: 'social', name: 'Social Words', emoji: '🤝', color: '#1cb0f6',
    type: 'dictation',
    items: [
      { word:'sorry' },  { word:'please' }, { word:'listen' }, { word:'share' },
      { word:'trust' },  { word:'calm' },   { word:'happy' },  { word:'proud' },
      { word:'worried'}, { word:'excited'}, { word:'lonely' }, { word:'angry' },
    ],
  },
  {
    id: 'phrases', name: 'Phrases', emoji: '💬', color: '#f5a623',
    type: 'dictation',
    items: [
      { word:'i am sorry' },   { word:'thank you' },    { word:'can i help' },
      { word:'i feel happy' }, { word:'please stop' },  { word:'i am brave' },
      { word:'well done' },    { word:'i need help' },  { word:'i can do it' },
    ],
  },
  {
    id: 'scenarios', name: 'Scenarios', emoji: '🎭', color: '#FF6B9D',
    type: 'scenario',
    items: [
      { title:'Saying Sorry',      prompt:'You said something that upset your friend. Apologise and ask how you can make it right.',        category:'peer_interaction',  typeWord:'sorry'   },
      { title:'Saying Thank You',  prompt:'Your teacher gave you extra help that made a real difference. Thank them sincerely.',            category:'adult_interaction', typeWord:'thank'   },
      { title:'Asking for Help',   prompt:'You do not understand the homework. Go to your teacher after class and ask for help.',           category:'adult_interaction', typeWord:'help'    },
      { title:'Saying No',         prompt:'A friend is pressuring you to do something you are not comfortable with. Say no clearly and calmly.', category:'self_advocacy', typeWord:'no'   },
      { title:'Making Plans',      prompt:'Ask your friend if they want to hang out this weekend and suggest something fun to do.',         category:'peer_interaction',  typeWord:'plans'   },
      { title:'Feeling Worried',   prompt:'You are nervous about a big test tomorrow. Tell a friend or family member how you are feeling.',  category:'emotions',          typeWord:'worried' },
      { title:'Asking for a Break',prompt:'You are feeling overwhelmed. Ask your teacher or supervisor for a short break.',                 category:'self_advocacy',     typeWord:'break'   },
      { title:'Giving a Compliment',prompt:'Your classmate did really well on a project. Give them a genuine compliment about their work.',  category:'peer_interaction',  typeWord:'well done'},
      { title:'Staying Calm',      prompt:'You got very frustrated during a game. Calm yourself down and apologise to those around you.',   category:'emotions',          typeWord:'calm'    },
      { title:'Standing Up',       prompt:'Someone took credit for your idea in a group project. Speak up and explain the idea was yours.', category:'self_advocacy',     typeWord:'mine'    },
    ],
  },
];

const MILESTONES = [100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];

const PRAISE = [
  '⭐ Amazing!', '🎉 Brilliant!', '🔥 On fire!', '💪 You did it!',
  '🌟 Superstar!', '✨ Fantastic!', '🎯 Spot on!', '🚀 Incredible!',
];

// ─── TTS helper ──────────────────────────────────────────────────────────────
function speak(text) {
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.rate  = 0.82;
  utt.pitch = 1.05;
  window.speechSynthesis.speak(utt);
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function ListenTypeSEN({ onXP, currentUser, isGuest, listenTypeData }) {
  const [setIdx,      setSetIdx]      = useState(0);
  const [itemIdx,     setItemIdx]     = useState(0);
  const [phase,       setPhase]       = useState('listen'); // 'listen'|'speak'|'type'|'done'
  const [hasListened, setHasListened] = useState(false);

  // Speak phase
  const [, setSpokenOk] = useState(false);

  // Type phase
  const [typedCount,  setTypedCount]  = useState(0);
  const [mistakes,    setMistakes]    = useState(0);
  const [wrongKey,    setWrongKey]    = useState(null);
  const [flashState,  setFlashState]  = useState(null);

  // XP / completion
  const [sessionXP,  setSessionXP]  = useState(0);
  const [xpPopup,    setXpPopup]    = useState(null);
  const [doneMap,    setDoneMap]    = useState({});
  const [praiseMsg,  setPraiseMsg]  = useState(null);
  const [spokenXP,   setSpokenXP]   = useState(0); // XP from speak phase

  const { transcript, isListening, startListening, stopListening, resetTranscript, isSupported } = useSpeechRecognition();

  const currentSet  = SETS[setIdx];
  const currentItem = currentSet.items[itemIdx] || currentSet.items[0];
  const isScenario  = currentSet.type === 'scenario';

  // For dictation: typeTarget = item.word; for scenarios: item.typeWord
  const typeTarget  = isScenario ? (currentItem.typeWord || '') : (currentItem.word || '');

  // Current char during type phase
  const currentChar  = phase === 'type' ? (typeTarget[typedCount] || '') : '';
  const activeFinger = FINGER_FOR_KEY[currentChar] || null;

  // ── Auto-play TTS when exercise loads ─────────────────────────────────────
  useEffect(() => {
    setHasListened(false);
    const t = setTimeout(() => {
      const txt = isScenario ? currentItem.prompt : currentItem.word;
      speak(txt || '');
      setHasListened(true);
    }, 500);
    return () => { clearTimeout(t); window.speechSynthesis.cancel(); };
  }, [setIdx, itemIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Stop speech recognition when leaving speak phase ──────────────────────
  useEffect(() => {
    if (phase !== 'speak' && isListening) stopListening();
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Unmount cleanup ───────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      stopListening();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Keyboard handler (type phase only) ───────────────────────────────────
  const handleKeyDown = useCallback((e) => {
    if (phase !== 'type') return;
    if (e.key === ' ') e.preventDefault();
    if (e.key.length > 1 && e.key !== ' ') return;

    const pressed  = e.key === ' ' ? ' ' : e.key.toLowerCase();
    const expected = currentChar.toLowerCase();

    if (pressed === expected) {
      setFlashState('correct');
      setTimeout(() => setFlashState(null), 130);
      const next = typedCount + 1;
      setTypedCount(next);

      if (next === typeTarget.length) {
        // Type phase complete
        const typeXP  = mistakes === 0 ? 5 : mistakes <= 3 ? 3 : 1;
        const totalXp = spokenXP + typeXP;
        setSessionXP(prev => prev + totalXp);
        setXpPopup(totalXp);
        setPraiseMsg(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
        setDoneMap(prev => ({ ...prev, [currentSet.id]: (prev[currentSet.id] || 0) + 1 }));
        onXP?.('listentype', totalXp, 1, currentSet.id);
        setPhase('done');
        window.speechSynthesis.cancel();
        setTimeout(() => setXpPopup(null), 2400);
      }
    } else {
      setMistakes(prev => prev + 1);
      setWrongKey(pressed);
      setFlashState('wrong');
      setTimeout(() => { setWrongKey(null); setFlashState(null); }, 360);
    }
  }, [phase, currentChar, typedCount, typeTarget, mistakes, spokenXP, currentSet, onXP]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // ── Navigation ────────────────────────────────────────────────────────────
  const resetExercise = useCallback(() => {
    setPhase('listen');
    setHasListened(false);
    setSpokenOk(false);
    setTypedCount(0);
    setMistakes(0);
    setFlashState(null);
    setWrongKey(null);
    setSpokenXP(0);
    setPraiseMsg(null);
    resetTranscript();
    window.speechSynthesis.cancel();
  }, [resetTranscript]);

  const goNext = useCallback(() => {
    const nextIdx = itemIdx + 1 < currentSet.items.length ? itemIdx + 1 : 0;
    setItemIdx(nextIdx);
    resetExercise();
  }, [itemIdx, currentSet, resetExercise]);

  const selectSet = (idx) => {
    setSetIdx(idx);
    setItemIdx(0);
    resetExercise();
  };

  const moveToSpeak = () => {
    window.speechSynthesis.cancel();
    resetTranscript();
    setPhase('speak');
  };

  const moveToType = () => {
    if (isListening) stopListening();
    if (transcript.trim().length > 2) {
      setSpokenXP(3); // XP for attempting to speak
    }
    setSpokenOk(true);
    setTypedCount(0);
    setMistakes(0);
    setFlashState(null);
    setWrongKey(null);
    setPhase('type');
  };

  const replayTTS = () => {
    const txt = isScenario ? currentItem.prompt : currentItem.word;
    speak(txt || '');
  };

  // ── XP stats ──────────────────────────────────────────────────────────────
  const totalXP   = (listenTypeData?.totalXP || 0) + sessionXP;
  const nextMile  = MILESTONES.find(m => totalXP < m) || MILESTONES[MILESTONES.length - 1];
  const prevMile  = (() => { let p = 0; for (const m of MILESTONES) { if (totalXP < m) return p; p = m; } return p; })();
  const xpPct     = Math.min(100, prevMile === nextMile ? 100 : ((totalXP - prevMile) / (nextMile - prevMile)) * 100);
  const totalDone = (listenTypeData?.totalProblems || 0) + Object.values(doneMap).reduce((a, b) => a + b, 0);

  // ── Steps display ─────────────────────────────────────────────────────────
  const steps = isScenario
    ? ['Listen 🔊', 'Speak 🎤', 'Type ⌨️']
    : ['Listen 🔊', 'Type ⌨️'];

  const currentStep = phase === 'listen' ? 0
    : phase === 'speak'   ? 1
    : phase === 'type'    ? (isScenario ? 2 : 1)
    : steps.length;

  // ── Render ────────────────────────────────────────────────────────────────
  const CharBox = ({ char, i }) => {
    const isDone    = i < typedCount;
    const isCurrent = i === typedCount && phase === 'type';
    const finger    = FINGER_FOR_KEY[char] || 'th';
    const color     = FINGER_COLOR[finger];
    const isSpace   = char === ' ';
    return (
      <div style={{
        width: isSpace ? 34 : 48, height: 48,
        display:'flex', alignItems:'center', justifyContent:'center',
        borderRadius: 10,
        border: `3px solid ${isDone ? '#5bc236' : isCurrent ? color : '#e8e8e8'}`,
        background: isDone ? '#edfce7' : isCurrent ? color + '22' : '#fafafa',
        fontSize: isSpace ? 12 : 20,
        fontWeight: 900, fontFamily:'Nunito, monospace',
        color: isDone ? '#5bc236' : isCurrent ? color : '#ccc',
        boxShadow: isCurrent ? `0 0 14px ${color}66` : 'none',
        transform: isCurrent && flashState === 'wrong' ? 'translateX(-4px)' : 'none',
        transition: 'transform 0.1s, box-shadow 0.15s',
        userSelect: 'none',
      }}>
        {isDone ? '✓' : isSpace ? '␣' : char.toUpperCase()}
      </div>
    );
  };

  const HandDiagram = () => {
    const LEFT  = [{id:'lp',label:'Pinky',hint:'Q A Z'},{id:'lr',label:'Ring',hint:'W S X'},{id:'lm',label:'Middle',hint:'E D C'},{id:'li',label:'Index',hint:'R F T'},{id:'th',label:'Thumb',hint:'SPACE'}];
    const RIGHT = [{id:'th',label:'Thumb',hint:'SPACE'},{id:'ri',label:'Index',hint:'Y H U'},{id:'rm',label:'Middle',hint:'I K'},{id:'ro',label:'Ring',hint:'O L'},{id:'rp',label:'Pinky',hint:'P ;'}];

    const Finger = ({ f, isThumb }) => {
      const active = activeFinger === f.id;
      const c = FINGER_COLOR[f.id];
      return (
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3, width: isThumb ? 32 : 36 }}>
          <div style={{
            width: isThumb ? 24 : 30, height: isThumb ? 42 : 66,
            background: active ? c : c + '38',
            borderRadius: isThumb ? '6px 6px 10px 10px' : '10px 10px 4px 4px',
            border: `2px solid ${active ? c : c + '70'}`,
            boxShadow: active ? `0 0 18px ${c}cc, 0 0 5px ${c}88` : 'none',
            transform: active ? 'translateY(-8px) scale(1.14)' : 'none',
            transition: 'all 0.2s cubic-bezier(.4,2,.5,1)',
          }}/>
          <div style={{ fontSize:8, fontWeight:700, color:'#aaa', textAlign:'center', lineHeight:1.3 }}>
            {f.label}<br/>
            <span style={{ fontWeight:400, color:'#ccc', fontSize:7 }}>{f.hint}</span>
          </div>
        </div>
      );
    };

    return (
      <div style={{ display:'flex', gap:18, justifyContent:'center' }}>
        {[{ title:'LEFT HAND', fingers:LEFT }, { title:'RIGHT HAND', fingers:RIGHT }].map(hand => (
          <div key={hand.title}>
            <div style={{ textAlign:'center', fontSize:9, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:5 }}>{hand.title}</div>
            <div style={{ display:'flex', gap:3, alignItems:'flex-end' }}>
              {hand.fingers.map((f, i) => <Finger key={f.id + hand.title + i} f={f} isThumb={f.id==='th'} />)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const Keyboard = () => {
    const spaceActive = phase === 'type' && currentChar === ' ';
    return (
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, userSelect:'none' }}>
        {KB_ROWS.map((row, ri) => (
          <div key={ri} style={{ display:'flex', gap:4 }}>
            {row.map(k => {
              const finger  = FINGER_FOR_KEY[k] || 'th';
              const color   = FINGER_COLOR[finger];
              const isCurr  = phase === 'type' && k === currentChar.toLowerCase();
              const isWrong = k === wrongKey;
              return (
                <div key={k} style={{
                  width:38, height:38,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  borderRadius:7,
                  background: isCurr ? color : color + '30',
                  border: `2px solid ${isCurr ? color : color + '60'}`,
                  color: isCurr ? '#fff' : '#555',
                  fontWeight:900, fontSize:13,
                  fontFamily:'Nunito, monospace',
                  boxShadow: isCurr ? `0 0 16px ${color}cc` : 'none',
                  transform: isWrong ? 'scale(0.87)' : isCurr ? 'scale(1.12)' : 'none',
                  transition:'all 0.12s', cursor:'default',
                }}>
                  {k.toUpperCase()}
                </div>
              );
            })}
          </div>
        ))}
        <div style={{
          width:250, height:34,
          background: spaceActive ? FINGER_COLOR.th : FINGER_COLOR.th + '30',
          border: `2px solid ${spaceActive ? FINGER_COLOR.th : FINGER_COLOR.th + '60'}`,
          borderRadius:7,
          display:'flex', alignItems:'center', justifyContent:'center',
          fontWeight:900, fontSize:11, fontFamily:'Nunito, sans-serif',
          color: spaceActive ? '#fff' : '#aaa',
          boxShadow: spaceActive ? `0 0 16px ${FINGER_COLOR.th}cc` : 'none',
          transform: spaceActive ? 'scale(1.04)' : 'none',
          transition:'all 0.12s', cursor:'default', letterSpacing:2,
        }}>
          SPACE
        </div>
      </div>
    );
  };

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily:'Nunito, sans-serif', maxWidth:680, margin:'0 auto', padding:'16px 12px 40px', minHeight:'100vh' }}>

      {/* Header */}
      <div style={{ textAlign:'center', marginBottom:14 }}>
        <div style={{ fontSize:26, fontWeight:900, color:'#333' }}>🎧 Listen &amp; Type</div>
        <div style={{ fontSize:13, color:'#aaa', marginTop:2 }}>Hear it · Say it · Type it</div>
      </div>

      {/* Stats */}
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
          <div style={{ fontSize:10, color:'#bbb', fontWeight:700, letterSpacing:0.5, marginBottom:5 }}>NEXT: {nextMile} XP</div>
          <div style={{ background:'#f0f0f0', borderRadius:999, height:9, overflow:'hidden' }}>
            <div style={{ width:`${xpPct}%`, background:'linear-gradient(90deg,#5bc236,#1cb0f6)', height:'100%', borderRadius:999, transition:'width 0.4s ease' }}/>
          </div>
        </div>
      </div>

      {/* Set tabs */}
      <div style={{ display:'flex', gap:6, justifyContent:'center', flexWrap:'wrap', marginBottom:14 }}>
        {SETS.map((s, i) => {
          const active = i === setIdx;
          const done   = doneMap[s.id] || 0;
          return (
            <button key={s.id} onClick={() => selectSet(i)} style={{
              padding:'7px 14px', borderRadius:999,
              border: `2.5px solid ${active ? s.color : '#e0e0e0'}`,
              background: active ? s.color : '#fff',
              color: active ? '#fff' : '#777',
              fontWeight:900, fontSize:13, cursor:'pointer',
              fontFamily:'Nunito, sans-serif',
              display:'flex', alignItems:'center', gap:6,
              boxShadow: active ? `0 4px 14px ${s.color}44` : 'none',
              transition:'all 0.18s',
            }}>
              <span>{s.emoji}</span>
              <span>{s.name}</span>
              {done > 0 && (
                <span style={{ fontSize:10, borderRadius:999, padding:'1px 6px',
                  background: active ? 'rgba(255,255,255,0.25)' : s.color + '20',
                  color: active ? '#fff' : s.color }}>
                  {done}✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Step indicator */}
      <div style={{ display:'flex', justifyContent:'center', gap:0, marginBottom:14 }}>
        {steps.map((label, i) => {
          const done    = i < currentStep;
          const current = i === currentStep;
          const color   = currentSet.color;
          return (
            <React.Fragment key={label}>
              <div style={{
                display:'flex', flexDirection:'column', alignItems:'center', gap:3,
                padding:'6px 12px',
              }}>
                <div style={{
                  width:28, height:28, borderRadius:'50%',
                  background: done ? '#5bc236' : current ? color : '#e8e8e8',
                  color: done || current ? '#fff' : '#bbb',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontWeight:900, fontSize:13,
                  boxShadow: current ? `0 0 10px ${color}88` : 'none',
                  transition:'all 0.2s',
                }}>
                  {done ? '✓' : i + 1}
                </div>
                <div style={{ fontSize:10, fontWeight:700, color: current ? color : done ? '#5bc236' : '#ccc', whiteSpace:'nowrap' }}>
                  {label}
                </div>
              </div>
              {i < steps.length - 1 && (
                <div style={{ alignSelf:'center', width:24, height:2, background: i < currentStep ? '#5bc236' : '#e8e8e8', marginTop:-12, transition:'background 0.3s' }}/>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Main exercise card */}
      <div style={{
        background:'#fff', borderRadius:20, padding:20,
        boxShadow:'0 4px 20px rgba(0,0,0,0.07)', marginBottom:12,
        border:`2px solid ${currentSet.color}22`,
      }}>
        {/* Item counter */}
        <div style={{ textAlign:'right', fontSize:11, color:'#ccc', marginBottom:10 }}>
          {itemIdx + 1} / {currentSet.items.length}
        </div>

        {/* ── LISTEN PHASE ─────────────────────────────────────────── */}
        {phase === 'listen' && (
          <div style={{ textAlign:'center', padding:'8px 0' }}>
            {/* Content display */}
            {isScenario ? (
              <div style={{
                background:'#f8f9fb', borderRadius:14, padding:'16px 20px', marginBottom:20,
                fontSize:15, fontWeight:700, color:'#444', lineHeight:1.6, textAlign:'left',
              }}>
                <div style={{ fontSize:11, fontWeight:800, color:currentSet.color, letterSpacing:1, marginBottom:6 }}>
                  🎭 {currentItem.title}
                </div>
                {currentItem.prompt}
              </div>
            ) : (
              <div style={{
                fontSize:52, fontWeight:900, color:currentSet.color,
                letterSpacing:4, marginBottom:20, textTransform:'uppercase',
              }}>
                {currentItem.word}
              </div>
            )}

            {/* Replay button */}
            <button onClick={replayTTS} style={{
              width:72, height:72, borderRadius:'50%',
              background: `linear-gradient(135deg, ${currentSet.color}, ${currentSet.color}cc)`,
              border:'none', color:'#fff', fontSize:30, cursor:'pointer',
              boxShadow:`0 6px 20px ${currentSet.color}55`,
              marginBottom:20, transition:'transform 0.15s',
            }}
              onMouseDown={e => e.currentTarget.style.transform='scale(0.92)'}
              onMouseUp={e => e.currentTarget.style.transform='scale(1)'}
            >
              🔊
            </button>
            <div style={{ fontSize:12, color:'#bbb', marginBottom:24 }}>
              {hasListened ? 'Tap to hear again' : 'Playing...'}
            </div>

            {/* Next button */}
            <button onClick={isScenario ? moveToSpeak : moveToType} style={{
              padding:'13px 36px', borderRadius:999,
              background: currentSet.color, color:'#fff',
              fontWeight:900, fontSize:16, border:'none', cursor:'pointer',
              fontFamily:'Nunito, sans-serif',
              boxShadow:`0 4px 16px ${currentSet.color}66`,
            }}>
              {isScenario ? 'I heard it — Ready to Speak 🎤' : 'I heard it — Ready to Type ⌨️'}
            </button>
          </div>
        )}

        {/* ── SPEAK PHASE ──────────────────────────────────────────── */}
        {phase === 'speak' && (
          <div style={{ textAlign:'center', padding:'8px 0' }}>
            {/* Scenario recap */}
            <div style={{
              background:'#f8f9fb', borderRadius:12, padding:'12px 16px', marginBottom:18,
              fontSize:13, color:'#666', lineHeight:1.5, textAlign:'left',
              borderLeft:`4px solid ${currentSet.color}`,
            }}>
              {currentItem.prompt}
            </div>

            <div style={{ fontSize:15, fontWeight:700, color:'#444', marginBottom:18 }}>
              Now say your response out loud 👇
            </div>

            {/* Transcript box */}
            <div style={{
              minHeight:72, background:'#f8f9fb', borderRadius:14, padding:14, marginBottom:18,
              fontSize:14, color:'#555', lineHeight:1.6, textAlign:'left',
              border:`2px solid ${transcript.trim() ? currentSet.color + '66' : '#e8e8e8'}`,
              transition:'border-color 0.2s',
            }}>
              {transcript.trim()
                ? transcript
                : <span style={{ color:'#ccc' }}>Your words will appear here…</span>}
            </div>

            {/* Mic button */}
            {isSupported ? (
              <button
                onClick={isListening ? stopListening : startListening}
                style={{
                  width:72, height:72, borderRadius:'50%', border:'none',
                  background: isListening
                    ? 'linear-gradient(135deg,#f5a623,#e8940f)'
                    : `linear-gradient(135deg,${currentSet.color},${currentSet.color}cc)`,
                  color:'#fff', fontSize:28, cursor:'pointer', marginBottom:12,
                  boxShadow: isListening
                    ? '0 0 0 8px rgba(245,166,35,0.25), 0 6px 20px rgba(245,166,35,0.4)'
                    : `0 6px 20px ${currentSet.color}55`,
                  transition:'all 0.2s',
                }}
              >
                {isListening ? '⏹' : '🎤'}
              </button>
            ) : (
              <div style={{ fontSize:13, color:'#f5a623', marginBottom:12 }}>
                🎤 Microphone not available on this device
              </div>
            )}

            <div style={{ fontSize:11, color:'#bbb', marginBottom:20 }}>
              {isListening ? '🔴 Recording — tap to stop' : 'Tap to record'}
            </div>

            <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
              <button onClick={moveToType} style={{
                padding:'12px 28px', borderRadius:999,
                background: currentSet.color, color:'#fff',
                fontWeight:900, fontSize:15, border:'none', cursor:'pointer',
                fontFamily:'Nunito, sans-serif',
                boxShadow:`0 4px 14px ${currentSet.color}66`,
              }}>
                Done Speaking — Type it ⌨️
              </button>
              <button onClick={() => { resetTranscript(); }} style={{
                padding:'12px 18px', borderRadius:999,
                background:'#f5f5f5', color:'#888',
                fontWeight:700, fontSize:13, border:'none', cursor:'pointer',
                fontFamily:'Nunito, sans-serif',
              }}>
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* ── TYPE PHASE ───────────────────────────────────────────── */}
        {phase === 'type' && (
          <div>
            {/* "Now type" label + replay */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginBottom:16 }}>
              <div style={{ fontSize:14, fontWeight:700, color:'#888' }}>
                {isScenario ? `Now type the key word:` : `Now type what you heard:`}
              </div>
              <button onClick={replayTTS} style={{
                width:32, height:32, borderRadius:'50%',
                background: currentSet.color + '22',
                border: `1.5px solid ${currentSet.color}66`,
                color: currentSet.color, fontSize:14, cursor:'pointer',
              }}>🔊</button>
            </div>

            {/* Spoken transcript recap (scenarios only) */}
            {isScenario && transcript.trim() && (
              <div style={{
                background:'#f8f9fb', borderRadius:10, padding:'8px 14px', marginBottom:14,
                fontSize:12, color:'#888', lineHeight:1.5,
                borderLeft:`3px solid ${currentSet.color}66`,
              }}>
                <span style={{ fontSize:10, fontWeight:800, color:'#ccc', display:'block', marginBottom:2 }}>YOU SAID</span>
                {transcript}
              </div>
            )}

            {/* Character boxes */}
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center', marginBottom:16, minHeight:56 }}>
              {typeTarget.split('').map((char, i) => (
                <CharBox key={i} char={char} i={i} />
              ))}
            </div>

            {/* Finger hint */}
            {activeFinger && (
              <div style={{ textAlign:'center', marginBottom:14 }}>
                <span style={{
                  display:'inline-block', padding:'5px 16px', borderRadius:999,
                  background: FINGER_COLOR[activeFinger] + '18',
                  color: FINGER_COLOR[activeFinger],
                  fontWeight:800, fontSize:13,
                  border:`1.5px solid ${FINGER_COLOR[activeFinger]}44`,
                }}>
                  Use your {FINGER_LABEL[activeFinger]}
                </span>
              </div>
            )}

            {mistakes > 0 && (
              <div style={{ textAlign:'center', fontSize:12, color:'#f5a623', marginBottom:10, fontWeight:700 }}>
                {mistakes} {mistakes === 1 ? 'mistake' : 'mistakes'} — keep going! 💪
              </div>
            )}

            {/* Hand diagram */}
            <div style={{ borderTop:'1px solid #f0f0f0', paddingTop:14, marginTop:4, marginBottom:14 }}>
              <div style={{ textAlign:'center', fontSize:10, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:12 }}>HAND POSITION</div>
              <HandDiagram />
            </div>

            {/* Keyboard */}
            <div style={{ borderTop:'1px solid #f0f0f0', paddingTop:14 }}>
              <div style={{ textAlign:'center', fontSize:10, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:12 }}>KEYBOARD</div>
              <Keyboard />
            </div>
          </div>
        )}

        {/* ── DONE PHASE ───────────────────────────────────────────── */}
        {phase === 'done' && (
          <div style={{ textAlign:'center', padding:'12px 0 8px' }}>
            <div style={{ fontSize:52, marginBottom:10 }}>🎉</div>
            <div style={{ fontSize:22, fontWeight:900, color:currentSet.color, marginBottom:6 }}>{praiseMsg}</div>

            {/* Summary */}
            <div style={{ background:'#f8f9fb', borderRadius:14, padding:'14px 18px', marginBottom:20, textAlign:'left' }}>
              {isScenario && transcript.trim() && (
                <div style={{ marginBottom:10 }}>
                  <div style={{ fontSize:10, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:4 }}>YOU SAID 🎤</div>
                  <div style={{ fontSize:13, color:'#666', lineHeight:1.5 }}>{transcript}</div>
                </div>
              )}
              <div>
                <div style={{ fontSize:10, fontWeight:800, color:'#ccc', letterSpacing:1, marginBottom:4 }}>YOU TYPED ⌨️</div>
                <div style={{ fontSize:18, fontWeight:900, color:currentSet.color, letterSpacing:2 }}>
                  {typeTarget.toUpperCase()}
                </div>
              </div>
              <div style={{ marginTop:10, fontSize:12, color:'#aaa' }}>
                {mistakes === 0 ? '✨ Perfect — no typing mistakes!' : `${mistakes} typing mistake${mistakes === 1 ? '' : 's'}`}
                {isScenario && spokenXP > 0 && <span style={{ marginLeft:8 }}>+{spokenXP} XP for speaking</span>}
              </div>
            </div>

            <button onClick={goNext} style={{
              padding:'13px 36px', borderRadius:999,
              background: currentSet.color, color:'#fff',
              fontWeight:900, fontSize:16, border:'none', cursor:'pointer',
              fontFamily:'Nunito, sans-serif',
              boxShadow:`0 4px 16px ${currentSet.color}66`,
            }}>
              {itemIdx + 1 < currentSet.items.length ? 'Next →' : 'Play Again 🔄'}
            </button>
          </div>
        )}
      </div>

      {/* XP popup */}
      {xpPopup !== null && (
        <div style={{
          position:'fixed', bottom:80, left:'50%', transform:'translateX(-50%)',
          background:'#5bc236', color:'#fff',
          fontWeight:900, fontSize:18, borderRadius:999,
          padding:'12px 28px', zIndex:9999,
          boxShadow:'0 4px 24px rgba(91,194,54,0.45)',
          animation:'lt-fadein 0.3s ease', whiteSpace:'nowrap',
        }}>
          +{xpPopup} XP ⭐
        </div>
      )}

      <style>{`
        @keyframes lt-fadein {
          from { opacity:0; transform:translateX(-50%) translateY(14px); }
          to   { opacity:1; transform:translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
}
