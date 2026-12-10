import React from 'react';
import { Icon } from '../icons/Icon.jsx';
import { SUPPORT_EMAIL, buildErrorMailto, buildErrorReportText } from '../lib/errorReport.js';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null, copied: false };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, info });
    console.error('[Coffer ErrorBoundary]', error, info);
  }

  handleCopy = async () => {
    const text = buildErrorReportText({ error: this.state.error, info: this.state.info });
    try {
      await navigator.clipboard.writeText(text);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  handleRecover = () => {
    this.setState({ error: null, info: null });
    if (typeof this.props.onRecover === 'function') {
      this.props.onRecover();
    } else {
      window.location.href = '/dashboard';
    }
  };

  render() {
    const { error, info, copied } = this.state;
    if (!error) return this.props.children;

    const mailtoHref = buildErrorMailto({ error, info });
    const message = error?.message || String(error);

    return (
      <div style={{
        minHeight: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
        background: 'var(--ink)',
        color: 'var(--text)',
      }}>
        <div style={{
          width: '100%',
          maxWidth: 480,
          padding: '28px 24px',
          border: '1px solid var(--line)',
          borderRadius: 16,
          background: 'var(--surface)',
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            border: '1px solid rgba(255,107,107,0.35)',
            background: 'rgba(255,107,107,0.08)',
            color: 'var(--negative)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 18,
          }}>
            <Icon name="alert" size={18} stroke={1.6} />
          </div>

          <div className="eyebrow" style={{ marginBottom: 6 }}>Unexpected error</div>
          <h2 style={{
            fontFamily: 'Fraunces, serif',
            fontSize: 24,
            letterSpacing: '-0.02em',
            margin: '0 0 10px',
          }}>
            Something went wrong
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6, margin: '0 0 18px' }}>
            Your encrypted data on this device is safe. Please report this error so we can fix it — no financial data is included.
          </p>

          <div style={{
            padding: '10px 12px',
            borderRadius: 8,
            border: '1px solid var(--line)',
            background: 'var(--ink)',
            fontSize: 11.5,
            fontFamily: 'JetBrains Mono, ui-monospace, monospace',
            color: 'var(--negative)',
            wordBreak: 'break-word',
            marginBottom: 20,
          }}>
            {message}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <a
              href={mailtoHref}
              className="btn-primary"
              style={{ justifyContent: 'center', textDecoration: 'none' }}
            >
              <Icon name="mail" size={14} stroke={1.8} />
              Report error ({SUPPORT_EMAIL})
            </a>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={this.handleCopy}
                style={{ flex: 1, justifyContent: 'center', fontSize: 12 }}
              >
                {copied ? '✓ Copied details' : 'Copy details'}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={this.handleRecover}
                style={{ flex: 1, justifyContent: 'center', fontSize: 12 }}
              >
                Back to Overview
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
