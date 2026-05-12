import React, { useState, FormEvent } from 'react';

interface LoginPageProps {
  onLogin: (name: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name to continue.');
      return;
    }
    if (trimmed.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    setLoading(true);
    // Small intentional delay for polish
    await new Promise((r) => setTimeout(r, 600));
    onLogin(trimmed);
  };

  return (
    <main className="login-page" aria-label="Login page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="logo-icon" aria-hidden="true">🤖</div>
          <span className="logo-name">NeuralChat</span>
        </div>

        <h1 className="login-heading">Welcome back</h1>
        <p className="login-subtext">
          Enter your name to start chatting with your AI assistant.
          Your conversation history will load automatically.
        </p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="user-name" className="form-label">Your name</label>
            <input
              id="user-name"
              type="text"
              className="form-input"
              placeholder="e.g. Alex"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              autoFocus
              autoComplete="name"
              maxLength={40}
              aria-describedby={error ? 'name-error' : undefined}
            />
            {error && (
              <span id="name-error" style={{ fontSize: 13, color: '#f87171', marginTop: 2 }}>
                {error}
              </span>
            )}
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? 'Starting chat…' : 'Start chatting →'}
          </button>
        </form>

        <div className="login-footer">
          <div className="login-footer-line" />
          <span className="login-footer-text">Powered by llama3.2 via Ollama</span>
          <div className="login-footer-line" />
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
