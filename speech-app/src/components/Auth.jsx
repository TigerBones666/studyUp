import { useState } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../config/firebase';

export default function Auth({ onSignIn, onSignUp, onGuest, authError, setAuthError }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const toggle = () => { setIsSignUp(v => !v); setAuthError(''); setResetSent(false); };

  const handleForgotPassword = async () => {
    if (!email) { setAuthError('Enter your email above first.'); return; }
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
      setAuthError('');
    } catch (e) {
      setAuthError('Could not send reset email. Check the address and try again.');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setAuthError('Please enter email and password.'); return; }
    if (isSignUp && !name) { setAuthError('Please enter your name.'); return; }
    setLoading(true);
    try {
      if (isSignUp) await onSignUp(email, password, name);
      else await onSignIn(email, password);
    } catch (err) {
      // error handled in parent
    }
    setLoading(false);
  };

  return (
    <div className="app">
      <div className="auth-wrap">
        <div className="auth-logo">StudyUp</div>
        <div className="auth-tagline">YOUR PATH TO SAGE</div>
        <div className="auth-card">
          <div className="auth-title">{isSignUp ? 'Create Account' : 'Sign In'}</div>
          {authError && <div className="auth-error visible">{authError}</div>}
          <form onSubmit={submit}>
            {isSignUp && (
              <div>
                <label className="field-label">Your Name</label>
                <input className="field-input" type="text" placeholder="First name" value={name} onChange={e => setName(e.target.value)} />
              </div>
            )}
            <label className="field-label">Email</label>
            <input className="field-input" type="email" placeholder="you@school.edu" value={email} onChange={e => setEmail(e.target.value)} />
            <label className="field-label">Password</label>
            <input className="field-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
            {!isSignUp && (
              <div style={{ textAlign: 'right', marginTop: -8, marginBottom: 14 }}>
                <span onClick={handleForgotPassword} style={{ fontSize: 12, fontWeight: 800, color: '#aaaacc', cursor: 'pointer' }}>
                  Forgot password?
                </span>
              </div>
            )}
            {resetSent && (
              <div style={{ background: '#f0fff0', border: '2px solid #b0e8b0', borderRadius: 12, padding: '10px 14px', fontSize: 13, fontWeight: 700, color: '#3a9a2a', marginBottom: 12 }}>
                ✓ Reset email sent — check your inbox.
              </div>
            )}
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
            </button>
          </form>
          <button className="auth-btn" style={{ background: '#f5a623', borderBottomColor: '#c07800', marginBottom: 8 }} type="button" onClick={onGuest}>
            👀 Continue as Guest
          </button>
          <div className="auth-switch">
            {isSignUp ? <>Have an account? <span onClick={toggle}>Sign in</span></> : <>No account? <span onClick={toggle}>Create one</span></>}
          </div>
        </div>
      </div>
    </div>
  );
}
