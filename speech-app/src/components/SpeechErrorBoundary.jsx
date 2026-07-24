import React from 'react';

/**
 * Error boundary for the speech section.
 * Catches any unhandled render or lifecycle errors so the whole app
 * doesn't white-screen when the speech tab has a problem.
 */
class SpeechErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(err) {
    return { hasError: true, message: err?.message || 'Unknown error' };
  }

  componentDidCatch(err, info) {
    console.error('[SpeechErrorBoundary]', err, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.icon}>😅</div>
          <h2 style={styles.title}>Something went wrong in the Speech section</h2>
          <p style={styles.detail}>{this.state.message}</p>
          <button
            style={styles.btn}
            onClick={() => {
              this.setState({ hasError: false, message: '' });
            }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }
}

const styles = {
  container: {
    padding: '40px 24px',
    fontFamily: "'Nunito', sans-serif",
    display: 'flex',
    justifyContent: 'center',
  },
  card: {
    background: '#fff',
    border: '2.5px solid #f0c0c0',
    borderRadius: '20px',
    padding: '32px',
    maxWidth: '480px',
    textAlign: 'center',
  },
  icon: { fontSize: '48px', marginBottom: '12px' },
  title: { fontSize: '20px', fontWeight: '900', color: '#3c3c5a', marginBottom: '8px' },
  detail: { fontSize: '13px', color: '#999', fontWeight: '700', marginBottom: '20px', fontStyle: 'italic' },
  btn: {
    background: '#5bc236',
    color: 'white',
    border: 'none',
    borderBottom: '4px solid #3e9a22',
    padding: '12px 28px',
    borderRadius: '14px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '900',
    fontFamily: "'Nunito', sans-serif",
  },
};

export default SpeechErrorBoundary;
