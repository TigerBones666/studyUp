import { useState, useEffect, useRef } from 'react';
import { RANKS, QUOTES, SUBJECTS, SUBJECT_CARD_ORDER, getRank, getSubjectMilestone, getSubjectPrevMilestone } from '../data/constants';

function starsHtml(xp, max = 2000) {
  const filled = Math.min(5, Math.floor((xp / max) * 5));
  return Array.from({ length: 5 }, (_, i) => (
    <span key={i} className={'star' + (i < filled ? '' : ' dim')}>⭐</span>
  ));
}

function RankCard({ totalXP }) {
  const rank = getRank(totalXP);
  const nextRank = RANKS[rank.index + 1];
  const pct = nextRank ? Math.min(100, Math.round(((totalXP - rank.min) / (nextRank.min - rank.min)) * 100)) : 100;
  const nextLabel = nextRank ? `${(nextRank.min - totalXP).toLocaleString()} XP → ${nextRank.name}` : '🧘 You have reached The Sage. Eternal glory.';

  return (
    <div className={`rank-card tier-${rank.tier}`} id="rank-card">
      <div className="rank-emoji">{rank.emoji}</div>
      <div className="rank-label">Current Rank</div>
      <div className="rank-name">{rank.name}</div>
      <div className="rank-xp-row">
        <span className="rank-xp-num">{totalXP.toLocaleString()}</span>
        <span className="rank-xp-next">{nextLabel}</span>
      </div>
      <div className="rank-track">
        <div className="rank-fill" style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}

function RankLadder({ totalXP }) {
  const current = getRank(totalXP);
  const start = Math.max(0, current.index - 2);
  const end = Math.min(RANKS.length - 1, start + 6);
  return (
    <div className="ladder">
      {Array.from({ length: end - start + 1 }, (_, i) => {
        const idx = start + i;
        const r = RANKS[idx];
        const isCurrent = idx === current.index;
        const isAchieved = idx < current.index;
        return (
          <div key={idx} className={`ladder-row${isCurrent ? ' current' : isAchieved ? ' achieved' : ''}`}>
            <div className="ladder-emoji">{r.emoji}</div>
            <div className="ladder-info">
              <div className="ladder-name">{r.name}</div>
              <div className="ladder-xp-range">{r.min.toLocaleString()} – {r.max === Infinity ? '∞' : r.max.toLocaleString()} XP</div>
            </div>
            {isAchieved
              ? <span className="ladder-badge badge-done">✓ Achieved</span>
              : isCurrent
                ? <span className="ladder-badge badge-current">▶ Current</span>
                : <span className="ladder-badge badge-locked">🔒 {r.min.toLocaleString()} XP</span>}
          </div>
        );
      })}
    </div>
  );
}

function SubjectCard({ subjectKey, data, onClick }) {
  const S = SUBJECTS[subjectKey];
  const xp = data.totalXP || 0;
  const problems = data.totalProblems || 0;
  const streak = data.streak || 0;
  const next = getSubjectMilestone(xp);
  const prev = getSubjectPrevMilestone(xp);
  const pct = Math.min(100, Math.round(((xp - prev) / (next - prev)) * 100));

  return (
    <div className={`subject-card ${subjectKey === 'cpp' ? 'cpp' : subjectKey === 'java' ? 'java' : subjectKey === 'assembly' ? 'asm' : subjectKey === 'speech' ? 'speech' : subjectKey === 'typing' ? 'typing' : subjectKey === 'listentype' ? 'listentype' : 'calc'}`}
      onClick={onClick} style={{ cursor: 'pointer' }}>
      <div className="card-top">
        <div className="card-left">
          <span className="card-emoji">{S.emoji}</span>
          <span className="card-name">{S.title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="card-streak-pill">🔥 {streak}</span>
          <span className="card-arrow">→</span>
        </div>
      </div>
      <div className="card-xp-row">
        <span className="card-xp-label">{xp.toLocaleString()} XP</span>
        <span className="card-xp-next">next milestone: {next.toLocaleString()} XP</span>
      </div>
      <div className="card-xp-track"><div className="card-xp-fill" style={{ width: pct + '%', background: S.accent }} /></div>
      <div className="card-bottom-row">
        <span className="card-meta">
          {subjectKey === 'typing'
            ? `${problems} exercise${problems === 1 ? '' : 's'} completed`
            : subjectKey === 'speech'
              ? `${problems} scenario${problems === 1 ? '' : 's'} completed`
              : subjectKey === 'listentype'
                ? `${problems} session${problems === 1 ? '' : 's'} completed`
                : `${problems} problem${problems === 1 ? '' : 's'} completed`}
        </span>
        <div className="stars-row">{starsHtml(xp)}</div>
      </div>
    </div>
  );
}

export default function Dashboard({ userData, isGuest, onOpenSubject, onSignOut, onSignIn }) {
  const [quote, setQuote] = useState(QUOTES[0]);
  const [quoteFlash, setQuoteFlash] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionPaused, setSessionPaused] = useState(false);
  const [sessionElapsed, setSessionElapsed] = useState(0);
  const [sessionSubject, setSessionSubject] = useState('all');
  const [showWeeklyReport, setShowWeeklyReport] = useState(false);
  const [penaltyDiff, setPenaltyDiff] = useState(0);
  const sessionStartRef = useRef(null);
  const sessionPausedMsRef = useRef(0);
  const sessionPauseStartRef = useRef(null);
  const sessionIntervalRef = useRef(null);
  const quoteIdxRef = useRef(0);

  // Check penalty
  useEffect(() => {
    if (!userData) return;
    const today = new Date().toISOString().split('T')[0];
    const last = userData.lastStudyDate;
    if (!last) return;
    const diff = Math.floor((new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24));
    setPenaltyDiff(diff > 1 ? diff : 0);
  }, [userData]);

  const handleMotivation = () => {
    quoteIdxRef.current = (quoteIdxRef.current + 1) % QUOTES.length;
    setQuote(QUOTES[quoteIdxRef.current]);
    setQuoteFlash(true);
    setTimeout(() => setQuoteFlash(false), 700);
    document.getElementById('quote-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const startSession = () => {
    if (sessionActive) return;
    const sub = window.prompt('Which subject? (all / calculus / cpp / java / assembly)', 'all') || 'all';
    const valid = ['all','calculus','cpp','java','assembly'];
    setSessionSubject(valid.includes(sub.toLowerCase().trim()) ? sub.toLowerCase().trim() : 'all');
    setSessionActive(true);
    setSessionPaused(false);
    sessionStartRef.current = Date.now();
    sessionPausedMsRef.current = 0;
    sessionIntervalRef.current = setInterval(() => {
      if (!sessionPausedRef.current) {
        setSessionElapsed(Date.now() - sessionStartRef.current - sessionPausedMsRef.current);
      }
    }, 1000);
  };

  // Need a ref for paused state inside interval
  const sessionPausedRef = useRef(false);
  useEffect(() => { sessionPausedRef.current = sessionPaused; }, [sessionPaused]);

  const togglePauseSession = () => {
    if (!sessionActive) return;
    if (!sessionPaused) {
      sessionPauseStartRef.current = Date.now();
      setSessionPaused(true);
    } else {
      sessionPausedMsRef.current += Date.now() - sessionPauseStartRef.current;
      setSessionPaused(false);
    }
  };

  const stopSession = () => {
    clearInterval(sessionIntervalRef.current);
    const elapsed = Date.now() - sessionStartRef.current - sessionPausedMsRef.current;
    const minutes = Math.round(elapsed / 60000);
    setSessionActive(false);
    setSessionPaused(false);
    setSessionElapsed(0);
    if (minutes < 1) return;
    // Surface the result; actual XP saved via App context
    window.dispatchEvent(new CustomEvent('studyup:session-end', { detail: { minutes, subject: sessionSubject } }));
  };

  const formatTime = (ms) => {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  };

  if (!userData) return null;
  const totalXP = userData.totalXP || 0;
  const streak = userData.streak || 0;
  const subjects = userData.subjects || {};

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <div className="logo">StudyUp</div>
        <div className="header-right">
          <span className="hdr-name">{userData.name || ''}</span>
          {isGuest
            ? <button className="signout-btn" onClick={onSignIn}>Sign In →</button>
            : <button className="signout-btn" onClick={onSignOut}>Sign Out</button>}
        </div>
      </div>

      {/* Guest Banner */}
      {isGuest && (
        <div className="guest-banner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff7e6', border: '2px solid #fad090', borderRadius: 16, padding: '0.75rem 1.1rem', marginBottom: '1rem' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#c07800' }}>👤 Guest Mode</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f5a623' }}>Progress won't be saved.</div>
          </div>
          <button className="auth-btn" style={{ width: 'auto', padding: '6px 16px', fontSize: 13, margin: 0 }} onClick={onSignIn}>Sign up →</button>
        </div>
      )}

      {/* Penalty banner */}
      {penaltyDiff > 1 && (
        <div className="penalty-banner visible">
          <div className="penalty-icon">💀</div>
          <div className="penalty-text">
            <div className="penalty-title">Streak broken!</div>
            <div className="penalty-sub">You missed {penaltyDiff} day{penaltyDiff > 1 ? 's' : ''}. Streak reset. Keep going.</div>
          </div>
          <div className="penalty-days">{penaltyDiff}d</div>
        </div>
      )}

      {/* Rank card */}
      <RankCard totalXP={totalXP} />

      {/* Quote */}
      <div className={`quote-card${quoteFlash ? ' flash' : ''}`} id="quote-card">
        <div className="quote-text">{quote}</div>
      </div>

      {/* Streak */}
      <div className="streak-banner">
        <div className="streak-left">
          <div className="streak-fire">🔥</div>
          <div>
            <div className="streak-title">Study Streak</div>
            <div className="streak-sub">{streak > 0 ? "Keep going — don't break it!" : 'Study something today to start your streak!'}</div>
          </div>
        </div>
        <div className="streak-days">{streak}</div>
      </div>

      {/* Rank ladder */}
      <div className="section-title">The path to Sage</div>
      <RankLadder totalXP={totalXP} />

      {/* Subject cards */}
      <div className="section-title">Your subjects</div>
      <div className="subjects-grid">
        {SUBJECT_CARD_ORDER.map(key => (
          <SubjectCard
            key={key}
            subjectKey={key}
            data={subjects[key] || { totalXP: 0, totalProblems: 0, streak: 0 }}
            onClick={() => onOpenSubject(key)}
          />
        ))}
      </div>

      {/* Session bar */}
      {sessionActive && (
        <div className="session-bar visible">
          <div className="session-top">
            <div className="session-label">🎯 Study Session</div>
            <div className="session-subject">{sessionSubject === 'all' ? 'All subjects' : SUBJECTS[sessionSubject]?.title || sessionSubject}</div>
          </div>
          <div className="session-timer">{formatTime(sessionElapsed)}</div>
          <div className="session-btns">
            <button className="session-pause-btn" onClick={togglePauseSession}>{sessionPaused ? '▶ Resume' : '⏸ Pause'}</button>
            <button className="session-stop-btn" onClick={stopSession}>⏹ End Session</button>
          </div>
        </div>
      )}

      {/* Weekly report */}
      {showWeeklyReport && (
        <div className="report-card visible" style={{ background: '#fff', border: '2.5px solid #e8e8f0', borderRadius: 20, padding: '1.25rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 900, fontSize: 15, color: '#3c3c5a' }}>📊 Weekly Report</div>
            <button className="signout-btn" onClick={() => setShowWeeklyReport(false)}>✕ Close</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { label: 'Total XP', val: totalXP.toLocaleString() },
              { label: 'Streak', val: `🔥 ${streak}` },
            ].map(({ label, val }) => (
              <div key={label} style={{ background: '#f8f9ff', borderRadius: 14, padding: '1rem', textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#5bc236' }}>{val}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#aaaacc', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, color: '#aaaacc', textAlign: 'center' }}>Sign in and log work to see detailed weekly stats.</div>
        </div>
      )}

      {/* Buttons */}
      <button className="start-session-btn" id="start-session-btn" onClick={startSession}
        style={{ background: sessionActive ? '#aaaacc' : undefined }}>
        {sessionActive ? '⏱ Session in progress...' : '⏱ Start Study Session'}
      </button>
      <button className="motivate-btn" onClick={handleMotivation}>💬 I need motivation</button>
      <button className="motivate-btn" style={{ marginTop: 8 }} onClick={() => setShowWeeklyReport(v => !v)}>📊 Weekly Report</button>
    </div>
  );
}
