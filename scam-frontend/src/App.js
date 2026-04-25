import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [language, setLanguage] = useState('English');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Handle subtle background parallax
  useEffect(() => {
    const handleMouseMove = (event) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 20;
      const y = (event.clientY / window.innerHeight - 0.5) * 20;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const analyzeScam = async (e) => {
    e.preventDefault();
    if (!message && !link) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, link, language })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to analyze');
      
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRiskDetails = (score) => {
    if (score <= 30) return { tier: 'safe', label: 'Safe', emoji: '✅', color: '#10b981' };
    if (score <= 70) return { tier: 'suspicious', label: 'Suspicious', emoji: '⚠️', color: '#f59e0b' };
    return { tier: 'high-risk', label: 'High Risk', emoji: '🚨', color: '#ef4444' };
  };

  return (
    <div className="app-container">
      {/* Dynamic Background */}
      <div 
        className="dynamic-bg"
        style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
      />

      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">ScamSaathi.</div>
        <div className="nav-links">
          <a href="#analyze">Analyzer</a>
          <a href="#about">About AI</a>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-content">
          <h1>Enterprise-Grade Fraud Detection</h1>
          <p className="hero-subtitle">
            Leveraging advanced AI to analyze texts, emails, and links instantly.
            Protect yourself with state-of-the-art security, designed for clarity.
          </p>
          <a href="#analyze" className="primary-btn">Start Analysis</a>
        </div>
      </header>

      {/* Main Analyzer Section */}
      <section id="analyze" className="analyzer-section">
        <div className="section-container">
          
          <div className="form-wrapper">
            <h2>Analyze Content</h2>
            <p className="section-desc">Paste any suspicious message or link below to get a detailed risk report.</p>
            
            <form onSubmit={analyzeScam}>
              <div className="input-group">
                <label>Language Output</label>
                <div className="select-wrapper">
                  <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="English">English</option>
                    <option value="Urdu">Urdu (اردو)</option>
                    <option value="Roman Urdu">Roman Urdu</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Message Content</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="E.g. Congratulations! You've won a gift card. Click here..."
                />
              </div>
              
              <div className="input-group">
                <label>Suspicious Link (Optional)</label>
                <input 
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://example.com/claim-prize"
                />
              </div>
              
              <button type="submit" disabled={loading} className="analyze-btn">
                {loading ? 'Processing Analysis...' : 'Run Security Scan'}
              </button>
            </form>
          </div>

          <div className="dashboard-wrapper">
            <h2>Security Report</h2>
            
            {!result && !loading && !error && (
              <div className="empty-state">
                <div className="empty-icon">🛡️</div>
                <p>Waiting for input...</p>
                <span>Your analysis results will appear here.</span>
              </div>
            )}

            {loading && (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Analyzing behavioral patterns and endpoints...</p>
              </div>
            )}

            {error && (
              <div className="error-card">
                <p><strong>Analysis Failed</strong></p>
                <p>{error}</p>
              </div>
            )}

            {result && !loading && (
              <div className="result-dashboard">
                {(() => {
                  const risk = getRiskDetails(result.fraudScore);
                  return (
                    <>
                      <div className="score-header">
                        <div className="score-circle" style={{ borderColor: risk.color }}>
                          <span style={{ color: risk.color }}>{result.fraudScore}%</span>
                        </div>
                        <div className="risk-title">
                          <h3 style={{ color: risk.color }}>{risk.emoji} {risk.label}</h3>
                          <p>Overall Risk Assessment</p>
                        </div>
                      </div>

                      <div className="reasons-container">
                        <h4>Analysis Breakdown</h4>
                        {result.reasons && result.reasons.length > 0 ? (
                          <ul>
                            {result.reasons.map((reason, idx) => (
                              <li key={idx}>
                                <span className="bullet" style={{ backgroundColor: risk.color }}></span>
                                {reason}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="no-reasons">No specific flags triggered.</p>
                        )}
                      </div>
                      
                      <div className="meta-footer">
                        <span>Language Evaluated: {result.detectedLanguage}</span>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      </section>
      
      <footer className="footer">
        <p>&copy; 2026 ScamSaathi. Built for advanced security.</p>
      </footer>
    </div>
  );
}

export default App;
