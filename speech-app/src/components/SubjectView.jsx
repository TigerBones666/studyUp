import { useState, useEffect, useRef } from 'react';
import { SUBJECTS, CALC_STAGES, CALC_BADGES, callClaude } from '../data/constants';

// ── Math rendering ────────────────────────────────────────
function MathText({ text, className, style }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !text) return;
    ref.current.textContent = text;
    const tryRender = () => {
      if (typeof window.renderMathInElement !== 'undefined') {
        ref.current.textContent = text;
        window.renderMathInElement(ref.current, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false },
          ],
          throwOnError: false,
        });
      } else {
        setTimeout(tryRender, 150);
      }
    };
    tryRender();
  }, [text]);
  return <span ref={ref} className={className} style={style} />;
}

// ── Calculus practice panel ───────────────────────────────
function CalcPracticePanel({ calcData, selectedTopic, onSelectTopic, selectedDiff, onSelectDiff, onGenerate, onSubmit, onHint, problem, hint, answer, setAnswer, feedback, generating, submitting }) {
  const totalXP = calcData.totalXP || 0;
  const topics = calcData.topics || {};

  return (
    <div>
      {CALC_STAGES.map(stage => {
        const unlocked = totalXP >= stage.unlockXP;
        const nextStage = CALC_STAGES.find(s => s.unlockXP > stage.unlockXP);
        const stageMax = nextStage ? nextStage.unlockXP - stage.unlockXP : 400;
        const stageEarned = Math.max(0, totalXP - stage.unlockXP);
        const stagePct = unlocked ? Math.min(100, Math.round((stageEarned / stageMax) * 100)) : 0;

        return (
          <div key={stage.id} style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em', color: unlocked ? stage.color : '#aaaacc' }}>
                {stage.label}
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, padding: '2px 10px', borderRadius: 999, background: unlocked ? stage.color + '22' : '#f5f5f5', color: unlocked ? stage.color : '#bbbbcc', border: `1.5px solid ${unlocked ? stage.color + '55' : '#e0e0e8'}` }}>
                {unlocked ? '✓ Unlocked' : `🔒 ${stage.unlockXP.toLocaleString()} XP`}
              </div>
            </div>
            <div style={{ background: '#e8e8f0', borderRadius: 999, height: 7, overflow: 'hidden', marginBottom: 10 }}>
              <div style={{ height: '100%', borderRadius: 999, background: stage.color, width: stagePct + '%', transition: 'width 0.5s' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {stage.topics.map(topic => {
                const td = topics[topic.id] || { xp: 0, problems: 0 };
                const probs = td.problems || 0;
                const progPct = Math.min(100, Math.round((probs / 25) * 100));
                const isSelected = selectedTopic?.id === topic.id;
                return (
                  <button key={topic.id}
                    disabled={!unlocked}
                    onClick={() => unlocked && onSelectTopic(topic, stage.color)}
                    style={{
                      background: isSelected ? stage.color + '18' : '#fff',
                      border: `2.5px solid ${isSelected ? stage.color : '#e8e8f0'}`,
                      borderRadius: 14, padding: '0.8rem 0.9rem',
                      cursor: unlocked ? 'pointer' : 'not-allowed',
                      textAlign: 'left', opacity: unlocked ? 1 : 0.5,
                      transition: 'all 0.15s', position: 'relative', fontFamily: 'Nunito, sans-serif',
                    }}>
                    <div style={{ fontSize: 12, fontWeight: 900, color: '#3c3c5a', marginBottom: 2 }}>{topic.emoji} {topic.name}</div>
                    <div style={{ fontSize: 10, color: '#aaaacc', fontWeight: 700 }}>{probs} done</div>
                    <div style={{ fontSize: 10, marginTop: 3 }}>{'⭐'.repeat(Math.min(5, Math.floor(probs / 5)))}{'☆'.repeat(5 - Math.min(5, Math.floor(probs / 5)))}</div>
                    <div style={{ marginTop: 5, background: '#e8e8f0', borderRadius: 999, height: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 999, background: stage.color, width: progPct + '%' }} />
                    </div>
                    {!unlocked && <div style={{ position: 'absolute', top: 8, right: 10, fontSize: 13 }}>🔒</div>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <PracticeControls
        selectedDiff={selectedDiff} onSelectDiff={onSelectDiff}
        onGenerate={onGenerate} generating={generating} submitting={submitting}
        onSubmit={onSubmit} onHint={onHint} onSkip={() => {}}
        problem={problem} hint={hint} answer={answer} setAnswer={setAnswer} feedback={feedback}
        accent="#5bc236"
        isCalc={true}
      />
    </div>
  );
}

// ── Non-calc practice panel ───────────────────────────────
function NonCalcPracticePanel({ S, selectedSubcat, onSelectSubcat, selectedDiff, onSelectDiff, onGenerate, onSubmit, problem, answer, setAnswer, feedback, generating, submitting, subjectData }) {
  const topics = (subjectData && subjectData.topics) || {};
  return (
    <div>
      <div className="subcat-grid">
        {S.subcats.map((s, i) => {
          const td = topics[s] || { problems: 0 };
          const probs = td.problems || 0;
          const isSelected = selectedSubcat === s;
          return (
            <button key={s} className="subcat-btn"
              onClick={() => onSelectSubcat(s)}
              style={{ borderColor: isSelected ? S.accent : '#e8e8f0', background: isSelected ? S.accent + '18' : '#fff' }}>
              <div className="sb-name">{S.subcatEmojis[i]} {s}</div>
              <div className="sb-count">{probs} done</div>
              <div className="sb-stars">{'⭐'.repeat(Math.min(5, Math.floor(probs / 5)))}{'☆'.repeat(5 - Math.min(5, Math.floor(probs / 5)))}</div>
            </button>
          );
        })}
      </div>
      <PracticeControls
        selectedDiff={selectedDiff} onSelectDiff={onSelectDiff}
        onGenerate={onGenerate} generating={generating} submitting={submitting}
        onSubmit={onSubmit} onHint={() => {}}
        problem={problem} hint="" answer={answer} setAnswer={setAnswer} feedback={feedback}
        accent={S.accent} isCalc={false}
      />
    </div>
  );
}

// ── Shared practice controls (diff buttons + problem box) ─
function PracticeControls({ selectedDiff, onSelectDiff, onGenerate, generating, onSubmit, submitting, onHint, problem, hint, answer, setAnswer, feedback, accent, isCalc }) {
  const handleKey = (e) => { if (e.key === 'Enter' && !submitting && problem.text && answer.trim()) onSubmit(); };
  return (
    <div style={{ marginTop: '0.5rem' }}>
      <div className="difficulty-row">
        {['easy','medium','hard'].map(d => (
          <button key={d} className={`diff-btn ${d}${selectedDiff === d ? ' sel' : ''}`} data-diff={d}
            onClick={() => onSelectDiff(d)}
            style={selectedDiff === d ? { background: accent, borderColor: accent, color: '#fff' } : {}}>
            {d === 'easy' ? '😊 Easy' : d === 'medium' ? '🔥 Medium' : '💀 Hard'}
          </button>
        ))}
      </div>
      <button className="gen-btn" style={{ background: accent }} onClick={onGenerate} disabled={generating}>
        {generating ? '⏳ Generating...' : '⚡ Generate Problem'}
      </button>

      {feedback.loading && (
        <div className="feedback-box visible loading">{feedback.loading}</div>
      )}

      {problem.text && (
        <div className="problem-box visible">
          <div className="prob-label">{problem.label}</div>
          <MathText text={problem.text} className="prob-text" />
          {hint && <div style={{ fontSize: 12, fontWeight: 700, color: '#aaaacc', background: '#f8f9ff', borderRadius: 10, padding: '8px 12px', marginBottom: '1rem' }}>💡 {hint}</div>}
          <input className="answer-input" placeholder="Type your answer here..." value={answer} onChange={e => setAnswer(e.target.value)} onKeyDown={handleKey} />
          <div className="submit-row">
            <button className="submit-btn" style={{ background: accent }} onClick={onSubmit} disabled={submitting}>
              {submitting ? '⏳ Checking...' : '✓ Submit'}
            </button>
            {isCalc && <button className="skip-btn" onClick={onHint}>💡 Hint</button>}
            <button className="skip-btn" onClick={() => window.dispatchEvent(new Event('studyup:skip'))}>Skip →</button>
          </div>
        </div>
      )}

      {feedback.text && (
        <div className={`feedback-box visible ${feedback.correct ? 'correct' : 'wrong'}`}>
          <MathText text={(feedback.correct ? '✅ ' : '❌ ') + feedback.text} />
        </div>
      )}
    </div>
  );
}

// ── Grade Code panel ──────────────────────────────────────
function GradePanel({ S, currentUser, isGuest, onXP }) {
  const [code, setCode] = useState('');
  const [filename, setFilename] = useState('');
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFilename(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setCode(ev.target.result);
    reader.readAsText(file);
    setResult(null); setError('');
  };

  const grade = async () => {
    if (!code || grading) return;
    setGrading(true); setError(''); setResult(null);
    try {
      const res = await callClaude(S.gradePrompt(filename, code.slice(0, 3000)));
      setResult(res);
      if (onXP) await onXP(Math.round(res.overall * 0.5));
    } catch (e) { setError(e.message); }
    setGrading(false);
  };

  return (
    <div>
      <div style={{ background: '#fff', borderRadius: 20, border: '2.5px solid #e8e8f0', padding: '1.25rem', marginBottom: '1rem' }}>
        <div className="upload-area">
          <input type="file" accept={S.fileAccept} onChange={handleFile} />
          <div className="upload-icon">📂</div>
          <div className="upload-title">Upload your {S.title} file</div>
          <div className="upload-sub">{S.fileExt} · AI grades correctness + code quality</div>
        </div>
        {filename && (
          <div style={{ background: '#f0faff', borderRadius: 12, padding: '10px 14px', marginBottom: 12, fontSize: 13, fontWeight: 700, color: S.accent }}>
            📄 {filename}
          </div>
        )}
        {error && <div style={{ color: '#e05a5a', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>⚠️ {error}</div>}
        <button className="gen-btn" style={{ background: S.accent }} onClick={grade} disabled={!code || grading}>
          {grading ? '⏳ Grading...' : '🎓 Grade My Code'}
        </button>
      </div>

      {result && (
        <div className="grade-result-box visible">
          <div className="grade-header">
            <div>
              <div className="grade-score-big" style={{ color: S.accent }}>{result.overall}/100</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#aaaacc', textTransform: 'uppercase' }}>overall score</div>
            </div>
            <div className="grade-letter-box" style={{ borderColor: S.accent, color: S.accent }}>{result.letter}</div>
          </div>
          <div className="grade-bars">
            {[['Correctness', result.correctness, S.accent], ['Code Quality', result.quality, '#5bc236'], ['Style & Structure', result.style, '#f5a623']].map(([label, val, color]) => (
              <div key={label} className="grade-bar-row">
                <div className="grade-bar-label"><span>{label}</span><span>{val}%</span></div>
                <div className="grade-track"><div className="grade-fill" style={{ width: val + '%', background: color }} /></div>
              </div>
            ))}
          </div>
          <div className="grade-feedback-text">{result.feedback}</div>
        </div>
      )}
    </div>
  );
}

// ── Log Work panel ────────────────────────────────────────
function LogPanel({ S, onLog }) {
  const [source, setSource] = useState(0);
  const [subcat, setSubcat] = useState(S.isCalc ? 'Algebra Fundamentals' : (S.subcats || [])[0] || '');
  const [minutes, setMinutes] = useState(30);
  const [notes, setNotes] = useState('');
  const [logs, setLogs] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const weight = S.sourceWeights[source] || 1;
  const xpEstimate = Math.round(minutes * weight);

  const subcatOptions = S.isCalc
    ? [
        { group: 'Stage 1 — Algebra & Calc 1 Foundations', opts: ['Algebra Fundamentals','Polynomials & Factoring','Rational Expressions','Exponents & Radicals','Functions & Graphs','Systems & Word Problems','Derivative Rules','Chain Rule & Implicit Differentiation','Applications of Derivatives','Curve Sketching','Definite & Indefinite Integrals','Fundamental Theorem of Calculus'] },
        { group: 'Stage 2 — Bridge to Calc 2', opts: ['U-Substitution (deep)','Areas Between Curves','Volumes of Revolution','Arc Length & Surface Area','Average Value & Accumulation'] },
        { group: 'Stage 3 — Calc 2 Core', opts: ['Integration by Parts','Trig Integrals','Trig Substitution','Partial Fractions','Improper Integrals','Sequences','Series & Convergence Tests','Taylor & Maclaurin Series','Parametric Equations','Polar Coordinates'] },
      ]
    : null;

  const handleSubmit = async () => {
    if (!notes.trim()) { alert('Add a quick note about what you worked on!'); return; }
    setSubmitting(true);
    const sourceName = S.sources[source].split(' (')[0];
    await onLog(subcat, sourceName, minutes, notes, xpEstimate);
    setLogs(prev => [{ subcat, source: sourceName, minutes, notes, xp: xpEstimate }, ...prev]);
    setNotes(''); setMinutes(30);
    setSubmitting(false);
  };

  return (
    <div>
      <div className="log-form-card">
        <label className="form-label">Source</label>
        <select className="form-select" value={source} onChange={e => setSource(parseInt(e.target.value))}>
          {S.sources.map((s, i) => <option key={i} value={i}>{s}</option>)}
        </select>
        <label className="form-label">Topic</label>
        <select className="form-select" value={subcat} onChange={e => setSubcat(e.target.value)}>
          {S.isCalc
            ? subcatOptions.map(g => (
                <optgroup key={g.group} label={g.group}>
                  {g.opts.map(o => <option key={o}>{o}</option>)}
                </optgroup>
              ))
            : (S.subcats || []).map(s => <option key={s}>{s}</option>)}
        </select>
        <label className="form-label">Time spent (minutes)</label>
        <input className="form-input-field" type="number" min="1" value={minutes} onChange={e => setMinutes(parseInt(e.target.value) || 1)} />
        <label className="form-label">What did you work on?</label>
        <textarea className="form-textarea" value={notes} onChange={e => setNotes(e.target.value)}
          placeholder={S.isCalc ? 'e.g. Watched Professor Leonard on integration by parts, did 8 practice problems...' : 'e.g. Completed chain rule section, did 12 practice problems...'} />
        <div className="xp-estimate" style={{ background: S.accent + '18', color: S.accent }}>⭐ Estimated XP: {xpEstimate} pts ({S.sources[source].split(' (')[0]})</div>
        <button className="log-submit-btn" onClick={handleSubmit} disabled={submitting}>📓 {submitting ? 'Saving...' : 'Log This Work'}</button>
      </div>
      <div className="section-title">Recent logs</div>
      <div className="log-history-list">
        {logs.length === 0
          ? <div style={{ fontSize: 13, fontWeight: 700, color: '#aaaacc', textAlign: 'center', padding: '1rem' }}>No logs yet — get started! 🚀</div>
          : logs.map((l, i) => (
              <div key={i} className="log-entry-row">
                <div>
                  <div className="log-entry-title">{l.subcat} — {l.notes.slice(0, 40)}{l.notes.length > 40 ? '...' : ''}</div>
                  <div className="log-entry-src">{l.source} · {l.minutes} min</div>
                </div>
                <div className="log-entry-xp">+{l.xp} XP</div>
              </div>
            ))}
      </div>
    </div>
  );
}

// ── Badges panel ──────────────────────────────────────────
function BadgesPanel({ S, subjectData }) {
  const problems = subjectData.totalProblems || 0;
  const xp = subjectData.totalXP || 0;
  const streak = subjectData.streak || 0;
  const topics = subjectData.topics || {};
  const tp = (id) => (topics[id] || {}).problems || 0;

  const earnedMap = {};
  if (S.key === 'cpp') {
    earnedMap['First Compile']  = problems >= 1;
    earnedMap['Loop Hero']      = tp('Loops & Control Flow') >= 5;
    earnedMap['A-Grade Coder']  = xp >= 90;
    earnedMap['Pointer Pro']    = tp('Pointers & References') >= 10;
    earnedMap['STL Master']     = tp('STL & Classes') >= 10;
    earnedMap['Lab Grinder']    = xp >= 300;
    earnedMap['Clean Code']     = xp >= 50 && problems >= 1;
    earnedMap['Perfect Week']   = streak >= 7;
  } else if (S.key === 'java') {
    earnedMap['Hello World']      = problems >= 1;
    earnedMap['OOP Rookie']       = tp('OOP & Classes') >= 5;
    earnedMap['First Compile']    = problems >= 1;
    earnedMap['Loop Hero']        = tp('Loops & Control Flow') >= 10;
    earnedMap['Inheritance Pro']  = tp('Inheritance & Interfaces') >= 10;
    earnedMap['Exception Tamer']  = tp('Exception Handling') >= 5;
    earnedMap['A-Grade Coder']    = xp >= 90;
    earnedMap['Perfect Week']     = streak >= 7;
  } else if (S.key === 'assembly') {
    earnedMap['First Instruction'] = problems >= 1;
    earnedMap['Register Rookie']   = tp('Registers & Memory') >= 5;
    earnedMap['Stack Stacker']     = tp('The Stack & Procedures') >= 5;
    earnedMap['Jump Master']       = tp('Jumps & Branching') >= 10;
    earnedMap['Flag Raiser']       = tp('Flags & Status Register') >= 5;
    earnedMap['Low Level Legend']  = problems >= 25;
    earnedMap['Hard Mode Hero']    = xp >= 175;
    earnedMap['Perfect Week']      = streak >= 7;
  }

  return (
    <div className="badges-grid-2" style={{ '--accent': S.accent }}>
      {S.badges.map(b => {
        const earned = earnedMap[b.name] === true;
        return (
          <div key={b.name} className={`badge-card-item ${earned ? 'earned-badge' : 'locked-badge'}`}>
            <div className="badge-icon-big" style={earned ? {} : { filter: 'grayscale(1) opacity(0.3)' }}>{b.icon}</div>
            <div className="badge-title" style={{ color: earned ? '#3c3c5a' : '#ccccdd' }}>{b.name}</div>
            <div className="badge-desc-text">{b.desc}</div>
            {earned
              ? <div className="earned-pill">✓ Earned</div>
              : <div className="locked-pill">🔒 Locked</div>}
          </div>
        );
      })}
    </div>
  );
}

// ── Calc Badges panel ─────────────────────────────────────
function CalcBadgesPanel({ calcData }) {
  const data = { totalXP: calcData.totalXP || 0, totalProblems: calcData.totalProblems || 0, topics: calcData.topics || {} };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      {CALC_BADGES.map(b => {
        const earned = b.check(data);
        return (
          <div key={b.name} style={{ background: '#fff', borderRadius: 16, border: `2.5px solid ${earned ? '#5bc236' : '#e8e8f0'}`, padding: '1rem', textAlign: 'center' }}>
            <div style={{ fontSize: 26, marginBottom: 5, ...(earned ? {} : { filter: 'grayscale(1) opacity(0.3)' }) }}>{b.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 900, color: earned ? '#3c3c5a' : '#ccccdd', marginBottom: 3 }}>{b.name}</div>
            <div style={{ fontSize: 10, color: '#aaaacc', fontWeight: 700, lineHeight: 1.4, marginBottom: 4 }}>{b.desc}</div>
            <div style={{ display: 'inline-block', borderRadius: 999, fontSize: 10, fontWeight: 900, padding: '2px 8px', ...(earned ? { background: '#f0fff0', color: '#3a9a2a', border: '1.5px solid #b0e8b0' } : { background: '#f5f5f5', color: '#bbbbcc', border: '1.5px solid #e0e0e8' }) }}>
              {earned ? '✓ Earned' : '🔒 Locked'}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Assembly reference panel ──────────────────────────────
function RefPanel() {
  const refRow = (code, desc) => (
    <div key={code} className="ref-line">
      <span className="ref-code-text">{code}</span>
      <span className="ref-desc-text">{desc}</span>
    </div>
  );
  return (
    <div className="ref-grid-2">
      <div className="ref-card-item">
        <div className="ref-card-title">Registers (x86)</div>
        {[['EAX','Accumulator'],['EBX','Base register'],['ECX','Counter'],['EDX','Data register'],['ESP','Stack pointer'],['EBP','Base pointer'],['ESI/EDI','Source/Dest index']].map(([c,d])=>refRow(c,d))}
      </div>
      <div className="ref-card-item">
        <div className="ref-card-title">Common Instructions</div>
        {[['MOV dst,src','Copy value'],['ADD dst,src','Add'],['SUB dst,src','Subtract'],['MUL src','Multiply (EAX)'],['PUSH src','Push to stack'],['POP dst','Pop from stack'],['CMP a,b','Compare (sets flags)']].map(([c,d])=>refRow(c,d))}
      </div>
      <div className="ref-card-item">
        <div className="ref-card-title">Jump Instructions</div>
        {[['JMP label','Unconditional'],['JE / JZ','If equal / zero'],['JNE / JNZ','If not equal'],['JG / JL','Greater / Less'],['CALL proc','Call procedure'],['RET','Return']].map(([c,d])=>refRow(c,d))}
      </div>
      <div className="ref-card-item">
        <div className="ref-card-title">Flags (EFLAGS)</div>
        {[['ZF','Zero flag'],['SF','Sign flag'],['CF','Carry flag'],['OF','Overflow flag'],['PF','Parity flag']].map(([c,d])=>refRow(c,d))}
      </div>
    </div>
  );
}

// ── Calculus reference panel ──────────────────────────────
function CalcRefPanel() {
  const refCard = (name, formula) => (
    <div key={name} style={{ background: '#fff', borderRadius: 14, border: '2.5px solid #e8e8f0', padding: '1rem', marginBottom: 8 }}>
      <div style={{ fontSize: 12, fontWeight: 900, color: '#3c3c5a', marginBottom: 4 }}>{name}</div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#5bc236', background: '#f0fff0', borderRadius: 8, padding: '6px 10px', whiteSpace: 'pre-wrap' }}>{formula}</div>
    </div>
  );
  const sHead = (t) => <div key={t} style={{ fontSize: 12, fontWeight: 900, color: '#5bc236', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{t}</div>;
  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>{sHead('Algebra Essentials')}
        {refCard('Exponent Rules','x^a · x^b = x^(a+b)\nx^a / x^b = x^(a-b)\n(x^a)^b = x^(a·b)\nx^(-n) = 1/x^n,  x^(1/n) = ⁿ√x')}
        {refCard('Factoring Patterns','a² - b² = (a+b)(a-b)\na² ± 2ab + b² = (a±b)²\na³ - b³ = (a-b)(a²+ab+b²)')}
        {refCard('Quadratic Formula','x = (-b ± √(b²-4ac)) / 2a')}
      </div>
      <div style={{ marginBottom: '1.25rem' }}>{sHead('Derivative Rules')}
        {refCard('Power Rule','d/dx [x^n] = n·x^(n-1)')}
        {refCard('Product Rule','d/dx [f·g] = f\'g + fg\'')}
        {refCard('Quotient Rule','d/dx [f/g] = (f\'g - fg\') / g²')}
        {refCard('Chain Rule','d/dx [f(g(x))] = f\'(g(x))·g\'(x)')}
        {refCard('Common Derivatives','d/dx[sin x] = cos x\nd/dx[cos x] = -sin x\nd/dx[tan x] = sec²x\nd/dx[eˣ] = eˣ\nd/dx[ln x] = 1/x')}
      </div>
      <div style={{ marginBottom: '1.25rem' }}>{sHead('Integration Rules')}
        {refCard('Power Rule','∫ x^n dx = x^(n+1)/(n+1) + C  (n≠-1)')}
        {refCard('U-Substitution','∫ f(g(x))g\'(x)dx = ∫ f(u)du\nLet u=g(x), du=g\'(x)dx')}
        {refCard('Integration by Parts','∫ u dv = uv - ∫ v du\nLIATE: Logs, Inv trig, Algebraic, Trig, Exp')}
        {refCard('Common Integrals','∫ sin x dx = -cos x + C\n∫ cos x dx = sin x + C\n∫ sec²x dx = tan x + C\n∫ eˣ dx = eˣ + C\n∫ 1/x dx = ln|x| + C')}
      </div>
      <div style={{ marginBottom: '1.25rem' }}>{sHead('Applications & FTC')}
        {refCard('FTC Part 2','∫ₐᵇ f(x)dx = F(b) - F(a)')}
        {refCard('Average Value','f_avg = (1/(b-a)) ∫ₐᵇ f(x)dx')}
        {refCard('Area Between Curves','A = ∫ₐᵇ [f(x) - g(x)] dx')}
        {refCard('Disk / Washer Method','V = π ∫ₐᵇ [f(x)]² dx  (disk)\nV = π ∫ₐᵇ [f(x)² - g(x)²] dx  (washer)')}
      </div>
      <div style={{ marginBottom: '1.25rem' }}>{sHead('Series & Taylor')}
        {refCard('Geometric Series','Σ arⁿ = a/(1-r),  |r| < 1')}
        {refCard('Ratio Test','L = lim |a(n+1)/aₙ|\nL<1: converges, L>1: diverges, L=1: inconclusive')}
        {refCard('Taylor Series','f(x) = Σ f⁽ⁿ⁾(a)/n! · (x-a)ⁿ')}
        {refCard('Common Maclaurin Series','eˣ = Σ xⁿ/n!\nsin x = Σ (-1)ⁿ x^(2n+1)/(2n+1)!\ncos x = Σ (-1)ⁿ x^(2n)/(2n)!')}
      </div>
    </div>
  );
}

// ── Main SubjectView ──────────────────────────────────────
export default function SubjectView({ subjectKey, userData, currentUser, isGuest, onBack, onXP, onXPCalc, onLog }) {
  const S = SUBJECTS[subjectKey];
  const subjectData = (userData?.subjects || {})[subjectKey] || { totalXP: 0, totalProblems: 0, streak: 0, topics: {} };
  const [activeTab, setActiveTab] = useState('practice');
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedSubcat, setSelectedSubcat] = useState((S.subcats || [])[0] || '');
  const [selectedDiff, setSelectedDiff] = useState('easy');
  const [problem, setProblem] = useState({ text: '', label: '', hint: '' });
  const [hint, setHint] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState({ text: '', correct: false, loading: '' });
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [xpToast, setXpToast] = useState('');

  // Tabs
  const tabNames = S.isCalc
    ? ['practice','log','ref','badges']
    : S.hasRef
      ? ['practice','log','ref','badges']
      : S.key === 'speech'
        ? ['practice']
        : ['practice','grade','log','badges'];

  const tabLabels = { practice: '🎯 Practice', grade: '📂 Grade Code', log: '📓 Log Work', badges: '🏅 Badges', ref: S.isCalc ? '📐 Formulas' : '📐 Ref' };

  const resetProblem = () => {
    setProblem({ text: '', label: '', hint: '' });
    setHint('');
    setAnswer('');
    setFeedback({ text: '', correct: false, loading: '' });
  };

  const handleSelectTopic = (topic) => {
    setSelectedTopic(topic);
    resetProblem();
  };

  const handleSelectSubcat = (s) => {
    setSelectedSubcat(s);
    resetProblem();
  };

  const handleSelectDiff = (d) => {
    setSelectedDiff(d);
    resetProblem();
  };

  const generateProblem = async () => {
    if (generating) return;
    if (S.isCalc && !selectedTopic) { showXpToast('Pick a topic first!'); return; }
    if (!S.isCalc && !selectedSubcat) { showXpToast('Pick a topic first!'); return; }
    setGenerating(true);
    resetProblem();
    setFeedback({ text: '', correct: false, loading: 'Claude is writing your problem...' });
    try {
      let prompt;
      if (S.isCalc) {
        const diffDesc = { easy: 'basic single-step', medium: '2-3 steps, requires applying the concept', hard: 'multi-step, requires deeper insight' };
        prompt = `Generate a ${selectedDiff} difficulty problem on the topic: ${selectedTopic.prompt}.\nDifficulty: ${diffDesc[selectedDiff]}.\nReturn ONLY JSON, no markdown: {"problem":"under 3 sentences. Use LaTeX for all math: inline in \\\\(...\\\\), display in \\\\[...\\\\]. Example: \\\\(x^2\\\\), \\\\(\\\\frac{1}{2}\\\\)","answer":"exact simplified answer using same LaTeX convention","hint":"one concrete hint that nudges without giving away the answer"}`;
      } else {
        prompt = S.problemPrompt(selectedSubcat, selectedDiff);
      }
      const result = await callClaude(prompt);
      const label = S.isCalc
        ? `${selectedTopic.name} · ${selectedDiff.charAt(0).toUpperCase() + selectedDiff.slice(1)} · ⭐ ${S.xpMap[selectedDiff]} XP`
        : `${selectedSubcat} · ${selectedDiff.charAt(0).toUpperCase() + selectedDiff.slice(1)} · ⭐ ${S.xpMap[selectedDiff]} XP`;
      setProblem({ text: result.problem, label, answer: result.answer, hint: result.hint || '' });
      setFeedback({ text: '', correct: false, loading: '' });
    } catch (e) {
      setFeedback({ text: e.message, correct: false, loading: '' });
    }
    setGenerating(false);
  };

  const submitAnswer = async () => {
    if (submitting || !answer.trim() || !problem.text) return;
    setSubmitting(true);
    setFeedback({ text: '', correct: false, loading: 'Claude is checking your answer...' });
    try {
      let prompt;
      if (S.isCalc) {
        prompt = `Calculus problem: ${problem.text}\nCorrect answer: ${problem.answer}\nStudent answer: ${answer}\nReturn ONLY JSON: {"correct":true/false,"feedback":"2-3 sentences, encouraging math tutor tone. If wrong, explain the mistake and the correct approach. Use LaTeX for all math expressions: inline as $...$ and display as $$...$$"}. Accept mathematically equivalent answers.`;
      } else {
        prompt = S.checkPrompt(problem.text, problem.answer, answer);
      }
      const result = await callClaude(prompt);
      setFeedback({ text: result.feedback, correct: result.correct, loading: '' });
      if (result.correct) {
        const xp = S.xpMap[selectedDiff];
        if (S.isCalc && selectedTopic) {
          await onXPCalc(selectedTopic.id, xp, 1);
        } else {
          await onXP(subjectKey, xp, 1, selectedSubcat);
        }
        showXpToast(`+${xp} XP! 🎉`);
      }
    } catch (e) {
      setFeedback({ text: e.message, correct: false, loading: '' });
    }
    setSubmitting(false);
  };

  const showXpToast = (msg) => {
    setXpToast(msg);
    setTimeout(() => setXpToast(''), 2500);
  };

  // Skip event listener
  useEffect(() => {
    const handler = () => resetProblem();
    window.addEventListener('studyup:skip', handler);
    return () => window.removeEventListener('studyup:skip', handler);
  }, []);

  if (!S) return null;

  return (
    <div className="app" style={{ '--sub-accent': S.accent }}>
      <button className="page-back" onClick={onBack}>← Dashboard</button>
      <div className="page-header">
        <div className="page-emoji-big">{S.emoji}</div>
        <div className="page-title">{S.title}</div>
      </div>
      <div className="page-sub">{S.tagline}</div>

      {/* Stats row */}
      {subjectKey !== 'speech' && (
        <div className="summary-row">
          <div className="sum-card"><div className="sum-val" style={{ color: S.accent }}>{subjectData.totalProblems || 0}</div><div className="sum-label">problems</div></div>
          <div className="sum-card"><div className="sum-val" style={{ color: S.accent }}>⭐ {(subjectData.totalXP || 0).toLocaleString()}</div><div className="sum-label">total xp</div></div>
          <div className="sum-card"><div className="sum-val" style={{ color: S.accent }}>🔥 {subjectData.streak || 0}</div><div className="sum-label">streak</div></div>
        </div>
      )}

      {/* XP toast */}
      {xpToast && <div className="xp-toast-inline visible" style={{ background: S.accent }}>{xpToast}</div>}

      {/* Tabs */}
      <div className="tabs" id="sub-tabs">
        {tabNames.map(t => (
          <button key={t} className={`tab${activeTab === t ? ' active' : ''}`}
            style={activeTab === t ? { background: S.accent, color: '#fff', borderColor: S.accent } : {}}
            onClick={() => setActiveTab(t)}>
            {tabLabels[t]}
          </button>
        ))}
      </div>

      {/* Panels */}
      <div id="sub-panels">
        {activeTab === 'practice' && (
          <div className="panel active">
            {S.isCalc ? (
              <CalcPracticePanel
                calcData={subjectData} selectedTopic={selectedTopic}
                onSelectTopic={handleSelectTopic} selectedDiff={selectedDiff}
                onSelectDiff={handleSelectDiff} onGenerate={generateProblem}
                onSubmit={submitAnswer} onHint={() => setHint(problem.hint || '')}
                problem={problem} hint={hint} answer={answer} setAnswer={setAnswer}
                feedback={feedback} generating={generating} submitting={submitting}
              />
            ) : (
              <NonCalcPracticePanel
                S={S} selectedSubcat={selectedSubcat} onSelectSubcat={handleSelectSubcat}
                selectedDiff={selectedDiff} onSelectDiff={handleSelectDiff}
                onGenerate={generateProblem} onSubmit={submitAnswer}
                problem={problem} answer={answer} setAnswer={setAnswer}
                feedback={feedback} generating={generating} submitting={submitting}
                subjectData={subjectData}
              />
            )}
          </div>
        )}

        {activeTab === 'grade' && !S.isCalc && (
          <div className="panel active">
            <GradePanel S={S} currentUser={currentUser} isGuest={isGuest}
              onXP={(xp) => onXP(subjectKey, xp, 0)} />
          </div>
        )}

        {activeTab === 'log' && (
          <div className="panel active">
            <LogPanel S={S} onLog={(subcat, source, mins, notes, xp) => onLog(subjectKey, subcat, source, mins, notes, xp)} />
          </div>
        )}

        {activeTab === 'badges' && (
          <div className="panel active">
            {S.isCalc
              ? <CalcBadgesPanel calcData={subjectData} />
              : <BadgesPanel S={S} subjectData={subjectData} />}
          </div>
        )}

        {activeTab === 'ref' && (
          <div className="panel active">
            {S.isCalc ? <CalcRefPanel /> : <RefPanel />}
          </div>
        )}
      </div>
    </div>
  );
}
