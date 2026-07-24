import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './hooks/useAuth';
import { useUserData } from './hooks/useUserData';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import SubjectView from './components/SubjectView';
import SpeakingDrillSEN from './components/SpeakingDrillSEN';
import TypingDrillSEN from './components/TypingDrillSEN';
import ListenTypeSEN from './components/ListenTypeSEN';
import SpeechErrorBoundary from './components/SpeechErrorBoundary';
import './App.css';

function Toast({ msg, color }) {
  return msg ? (
    <div style={{
      position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
      background: color || '#5bc236', color: '#fff', fontFamily: 'Nunito, sans-serif',
      fontWeight: 900, fontSize: 14, borderRadius: 999, padding: '12px 24px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 9999, whiteSpace: 'nowrap',
      animation: 'fadeInUp 0.2s ease',
    }}>{msg}</div>
  ) : null;
}

function LevelUpOverlay({ event, onClose }) {
  if (!event) return null;
  const subs = {
    1:'You are beginning to find your footing.',2:'The path grows clearer.',3:'Your dedication is showing.',
    4:'You are becoming dangerous.',5:'Few reach this level.',6:'You are operating at a high level now.',
    7:'The summit is in sight.',8:'Elite territory.',9:'You are among the best.',10:'Transcendent.',
    11:'Legendary grind.',12:'Almost there.',13:'The final climb.',
    14:'You have achieved The Sage. Eternal glory.',
  };
  return (
    <div className="levelup-overlay visible" onClick={onClose}>
      <div className="levelup-card" onClick={e => e.stopPropagation()}>
        <div className="levelup-emoji">{event.newRank.emoji}</div>
        <div className="levelup-title">RANK UP!</div>
        <div className="levelup-rank">{event.newRank.name}</div>
        <div className="levelup-xp">&#11088; {event.totalXP.toLocaleString()} total XP</div>
        <div className="levelup-sub">{subs[event.newRank.index + 1] || 'Keep climbing.'}</div>
        <button className="levelup-close" onClick={onClose}>Continue &#8594;</button>
      </div>
    </div>
  );
}

export default function App() {
  const { currentUser, isGuest, authError, setAuthError, signIn, signUp, doSignOut, continueAsGuest, friendlyError } = useAuth();
  const { userData, rankUpEvent, clearRankUp, initUserData, loadUserData, setGuestData, addXP, addXPCalc, logWork } = useUserData();
  const [view, setView] = useState('loading');
  const [currentSubject, setCurrentSubject] = useState(null);
  const [toast, setToast] = useState({ msg: '', color: '' });

  const showToast = useCallback((msg, color = '#5bc236') => {
    setToast({ msg, color });
    setTimeout(() => setToast({ msg: '', color: '' }), 3000);
  }, []);

  useEffect(() => {
    if (currentUser === undefined) { setView('loading'); return; }
    if (isGuest) { setGuestData('Guest'); setView('dashboard'); return; }
    if (currentUser) {
      loadUserData(currentUser.uid)
        .then(() => setView('dashboard'))
        .catch(() => { setView('auth'); setAuthError('Could not load your data. Please sign in again.'); });
    } else {
      setView('auth');
    }
  }, [currentUser, isGuest]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handler = async (e) => {
      const { minutes, subject } = e.detail;
      const xpGained = minutes * 2;
      if (subject === 'all') {
        const split = Math.round(xpGained / 4);
        for (const s of ['calculus','cpp','java','assembly']) await handleXP(s, split, 0);
      } else {
        await handleXP(subject, xpGained, 0);
      }
      showToast(`${minutes} min session complete! +${xpGained} XP`);
    };
    window.addEventListener('studyup:session-end', handler);
    return () => window.removeEventListener('studyup:session-end', handler);
  }, [userData]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSignIn = async (email, password) => {
    try { await signIn(email, password); }
    catch (e) { setAuthError(friendlyError(e)); }
  };

  const handleSignUp = async (email, password, name) => {
    try { const user = await signUp(email, password); await initUserData(user.uid, name); }
    catch (e) { setAuthError(friendlyError(e)); }
  };

  const handleGuest = () => {
    continueAsGuest();
    showToast("Guest mode — progress won't be saved", '#f5a623');
  };

  const handleSignOut = async () => { await doSignOut(); setView('auth'); };

  const handleXP = async (subject, xpAmount, problemsCount = 0, subcat = '') => {
    const result = await addXP(subject, xpAmount, problemsCount, subcat, currentUser, isGuest);
    if (result?.toast) showToast(result.toast, isGuest ? '#f5a623' : '#5bc236');
  };

  const handleXPCalc = async (topicId, xpAmount, problemsCount = 0) => {
    const result = await addXPCalc(topicId, xpAmount, problemsCount, currentUser, isGuest);
    if (result?.toast) showToast(result.toast, isGuest ? '#f5a623' : '#5bc236');
  };

  const handleLog = async (subject, subcat, source, minutes, notes, xp) => {
    await handleXP(subject, xp, 0, subcat);
    await logWork(subject, subcat, source, minutes, notes, xp, currentUser, isGuest);
    showToast(`Logged! +${xp} XP`);
  };

  const openSubject = (key) => {
    setCurrentSubject(key);
    setView(key === 'speech' ? 'speech' : key === 'typing' ? 'typing' : key === 'listentype' ? 'listentype' : 'subject');
    window.scrollTo(0, 0);
  };

  const goBack = () => { setView('dashboard'); window.scrollTo(0, 0); };

  if (view === 'loading') {
    return (
      <div className="app">
        <div className="loading-wrap">
          <div className="loading-emoji">&#128218;</div>
          <div className="loading-text">LOADING STUDYUP...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      {view === 'auth' && (
        <Auth onSignIn={handleSignIn} onSignUp={handleSignUp} onGuest={handleGuest}
          authError={authError} setAuthError={setAuthError} />
      )}
      {view === 'dashboard' && userData && (
        <Dashboard userData={userData} isGuest={isGuest}
          onOpenSubject={openSubject} onSignOut={handleSignOut} onSignIn={() => setView('auth')} />
      )}
      {view === 'subject' && currentSubject && userData && (
        <SubjectView subjectKey={currentSubject} userData={userData}
          currentUser={currentUser} isGuest={isGuest}
          onBack={goBack} onXP={handleXP} onXPCalc={handleXPCalc} onLog={handleLog} />
      )}
      {view === 'speech' && (
        <>
          <div style={{ padding: '1rem 1rem 0' }}>
            <button className="page-back" onClick={goBack}>&#8592; Dashboard</button>
          </div>
          <SpeechErrorBoundary>
            <SpeakingDrillSEN
              userId={currentUser?.uid || 'guest'}
              onXP={handleXP}
              currentUser={currentUser}
              isGuest={isGuest}
              speechData={userData?.subjects?.speech}
            />
          </SpeechErrorBoundary>
        </>
      )}
      {view === 'typing' && (
        <>
          <div style={{ padding: '1rem 1rem 0' }}>
            <button className="page-back" onClick={goBack}>&#8592; Dashboard</button>
          </div>
          <TypingDrillSEN
            onXP={handleXP}
            currentUser={currentUser}
            isGuest={isGuest}
            typingData={userData?.subjects?.typing}
          />
        </>
      )}
      {view === 'listentype' && (
        <>
          <div style={{ padding: '1rem 1rem 0' }}>
            <button className="page-back" onClick={goBack}>&#8592; Dashboard</button>
          </div>
          <ListenTypeSEN
            onXP={handleXP}
            currentUser={currentUser}
            isGuest={isGuest}
            listenTypeData={userData?.subjects?.listentype}
          />
        </>
      )}
      <LevelUpOverlay event={rankUpEvent} onClose={clearRankUp} />
      <Toast msg={toast.msg} color={toast.color} />
    </>
  );
}
