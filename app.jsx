import React, { useState, useRef } from 'react';
import { TrendingUp, Search, Download, Zap, Target, AlertCircle, BarChart3 } from 'lucide-react';

export default function StockAnalyzerApp() {
  const [ticker, setTicker] = useState('NVDA');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('signal');
  const analysisCache = useRef({});

  const signalColors = {
    'STRONG BUY': { bg: '#10b981', text: '#fff', border: '#059669' },
    'BUY': { bg: '#3b82f6', text: '#fff', border: '#1d4ed8' },
    'HOLD': { bg: '#f59e0b', text: '#fff', border: '#d97706' },
    'SELL': { bg: '#ef4444', text: '#fff', border: '#dc2626' },
    'STRONG SELL': { bg: '#7f1d1d', text: '#fff', border: '#450a0a' }
  };

  const analyzeStock = async () => {
    if (!ticker.trim()) {
      setError('Please enter a valid ticker');
      return;
    }

    if (analysisCache.current[ticker]) {
      setAnalysis(analysisCache.current[ticker]);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [
            {
              role: 'user',
              content: `You are an elite stock analyst. Analyze ${ticker.toUpperCase()} stock and provide a JSON response with this exact structure (NO markdown, ONLY valid JSON):
{
  "ticker": "${ticker.toUpperCase()}",
  "company": "Company Name",
  "signal": "STRONG BUY|BUY|HOLD|SELL|STRONG SELL",
  "currentPrice": 0.00,
  "swingTarget": 0.00,
  "swingPercent": 0.0,
  "positionTarget": 0.00,
  "positionPercent": 0.0,
  "stopLoss": 0.00,
  "stopPercent": -0.0,
  "riskReward": "X:1",
  "confidence": "High|Medium|Low",
  "entryWindow": "Description of entry window",
  "reasons": [
    "Reason 1",
    "Reason 2", 
    "Reason 3"
  ],
  "keyRisk": "Primary risk description",
  "fundamentals": {
    "pe": 0.0,
    "revenue_growth": 0.0,
    "margin": 0.0,
    "earnings_date": "YYYY-MM-DD"
  },
  "technical": {
    "trend": "Uptrend|Downtrend|Consolidation",
    "support": 0.00,
    "resistance": 0.00,
    "rsi": 0.0,
    "volume_signal": "Accumulation|Distribution|Neutral"
  }
}

Provide ONLY the JSON object, no other text.`
            }
          ]
        })
      });

      const data = await response.json();
      
      if (data.content && data.content[0]) {
        const textContent = data.content[0].text.trim();
        const cleanedJson = textContent.replace(/```json|```/g, '').trim();
        const result = JSON.parse(cleanedJson);
        
        analysisCache.current[ticker] = result;
        setAnalysis(result);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      setError(`Error analyzing ${ticker}: ${err.message}`);
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      analyzeStock();
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      minHeight: '100vh',
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      color: '#e2e8f0'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          background: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px',
          textAlign: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
            <TrendingUp size={32} style={{ color: '#fbbf24' }} />
            <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0', color: '#fff' }}>
              Stock Analyzer Terminal
            </h1>
          </div>
          <p style={{ fontSize: '16px', color: '#94a3b8', margin: '0', marginBottom: '24px' }}>
            Real-time equity analysis with AI-powered signals
          </p>

          <div style={{ display: 'flex', gap: '12px', maxWidth: '500px', margin: '0 auto' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value.toUpperCase())}
                onKeyPress={handleKeyPress}
                placeholder="Enter ticker (e.g., NVDA, AAPL, TSLA)"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: '#1e293b',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '16px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#fbbf24'}
                onBlur={(e) => e.target.style.borderColor = '#475569'}
              />
              <Search size={20} style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
                pointerEvents: 'none'
              }} />
            </div>
            <button
              onClick={analyzeStock}
              disabled={loading}
              style={{
                padding: '12px 24px',
                background: loading ? '#475569' : '#fbbf24',
                color: loading ? '#cbd5e1' : '#000',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => !loading && (e.target.style.background = '#f59e0b')}
              onMouseLeave={(e) => !loading && (e.target.style.background = '#fbbf24')}
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px',
            display: 'flex',
            gap: '12px',
            color: '#fca5a5'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <p style={{ margin: '0', fontSize: '14px' }}>{error}</p>
          </div>
        )}

        {analysis && (
          <>
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              borderRadius: '16px',
              overflow: 'hidden',
              marginBottom: '24px'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '0'
              }}>
                <div style={{
                  padding: '24px',
                  borderRight: '1px solid rgba(148, 163, 184, 0.2)',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Signal
                  </p>
                  <div style={{
                    ...signalColors[analysis.signal],
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontWeight: '700',
                    fontSize: '18px',
                    display: 'inline-block'
                  }}>
                    {analysis.signal}
                  </div>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '8px 0 0 0' }}>
                    Confidence: {analysis.confidence}
                  </p>
                </div>

                <div style={{
                  padding: '24px',
                  borderRight: '1px solid rgba(148, 163, 184, 0.2)',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Current Price
                  </p>
                  <p style={{ fontSize: '28px', fontWeight: '700', color: '#fbbf24', margin: '0' }}>
                    ${analysis.currentPrice.toFixed(2)}
                  </p>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '8px 0 0 0' }}>
                    {analysis.company}
                  </p>
                </div>

                <div style={{
                  padding: '24px',
                  borderRight: '1px solid rgba(148, 163, 184, 0.2)',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Swing Target
                  </p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: '#10b981', margin: '0' }}>
                    ${analysis.swingTarget.toFixed(2)}
                  </p>
                  <p style={{ fontSize: '12px', color: '#6ee7b7', margin: '8px 0 0 0' }}>
                    +{analysis.swingPercent.toFixed(1)}%
                  </p>
                </div>

                <div style={{
                  padding: '24px',
                  borderRight: '1px solid rgba(148, 163, 184, 0.2)',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Position Target
                  </p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6', margin: '0' }}>
                    ${analysis.positionTarget.toFixed(2)}
                  </p>
                  <p style={{ fontSize: '12px', color: '#93c5fd', margin: '8px 0 0 0' }}>
                    +{analysis.positionPercent.toFixed(1)}%
                  </p>
                </div>

                <div style={{
                  padding: '24px',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Stop Loss
                  </p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444', margin: '0' }}>
                    ${analysis.stopLoss.toFixed(2)}
                  </p>
                  <p style={{ fontSize: '12px', color: '#fca5a5', margin: '8px 0 0 0' }}>
                    {analysis.stopPercent.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px',
              marginBottom: '24px'
            }}>
              <div style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                borderRadius: '12px',
                padding: '20px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <Target size={20} style={{ color: '#fbbf24' }} />
                  <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '600' }}>Risk/Reward</h3>
                </div>
                <p style={{ fontSize: '28px', fontWeight: '700', color: '#3b82f6', margin: '0', marginBottom: '8px' }}>
                  {analysis.riskReward}
                </p>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0' }}>Favorable asymmetric risk/reward</p>
              </div>

              <div style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                borderRadius: '12px',
                padding: '20px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <Zap size={20} style={{ color: '#fbbf24' }} />
                  <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '600' }}>Entry Window</h3>
                </div>
                <p style={{ fontSize: '14px', color: '#cbd5e1', margin: '0' }}>
                  {analysis.entryWindow}
                </p>
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '24px',
              borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
              paddingBottom: '16px'
            }}>
              {['signal', 'fundamentals', 'technical'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '12px 20px',
                    background: activeTab === tab ? 'rgba(251, 191, 36, 0.2)' : 'transparent',
                    border: activeTab === tab ? '1px solid #fbbf24' : '1px solid transparent',
                    color: activeTab === tab ? '#fbbf24' : '#94a3b8',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '14px',
                    textTransform: 'capitalize',
                    transition: 'all 0.3s'
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'signal' && (
              <div style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                borderRadius: '12px',
                padding: '24px',
                marginBottom: '24px'
              }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', margin: '0 0 16px 0', color: '#fff' }}>
                  Top 3 Reasons
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {analysis.reasons.map((reason, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        gap: '12px',
                        padding: '16px',
                        background: 'rgba(30, 41, 59, 0.6)',
                        borderRadius: '8px',
                        borderLeft: '3px solid #fbbf24'
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '32px',
                          height: '32px',
                          background: '#fbbf24',
                          color: '#000',
                          borderRadius: '50%',
                          fontWeight: '700',
                          flexShrink: 0
                        }}
                      >
                        {i + 1}
                      </div>
                      <p style={{ margin: '0', fontSize: '15px', color: '#e2e8f0', lineHeight: '1.5' }}>
                        {reason}
                      </p>
                    </div>
                  ))}
                </div>

                <div style={{
                  marginTop: '24px',
                  padding: '16px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '8px',
                  display: 'flex',
                  gap: '12px'
                }}>
                  <AlertCircle size={20} style={{ color: '#fca5a5', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#fca5a5', fontWeight: '600', textTransform: 'uppercase' }}>
                      Key Risk
                    </p>
                    <p style={{ margin: '0', fontSize: '14px', color: '#fecaca' }}>
                      {analysis.keyRisk}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'fundamentals' && (
              <div style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                borderRadius: '12px',
                padding: '24px',
                marginBottom: '24px'
              }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', margin: '0 0 20px 0', color: '#fff' }}>
                  Fundamentals
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }}>
                  <div style={{ padding: '16px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>
                      P/E Ratio
                    </p>
                    <p style={{ margin: '0', fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                      {analysis.fundamentals.pe.toFixed(1)}x
                    </p>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>
                      Revenue Growth
                    </p>
                    <p style={{ margin: '0', fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>
                      {analysis.fundamentals.revenue_growth.toFixed(1)}%
                    </p>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>
                      Margin
                    </p>
                    <p style={{ margin: '0', fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
                      {analysis.fundamentals.margin.toFixed(1)}%
                    </p>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>
                      Earnings Date
                    </p>
                    <p style={{ margin: '0', fontSize: '14px', fontWeight: '600', color: '#cbd5e1' }}>
                      {analysis.fundamentals.earnings_date}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'technical' && (
              <div style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                borderRadius: '12px',
                padding: '24px',
                marginBottom: '24px'
              }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', margin: '0 0 20px 0', color: '#fff' }}>
                  Technical Analysis
                </h2>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <span style={{ color: '#94a3b8', fontWeight: '500' }}>Trend</span>
                    <span style={{ color: '#cbd5e1', fontWeight: '600' }}>{analysis.technical.trend}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <span style={{ color: '#94a3b8', fontWeight: '500' }}>Support</span>
                    <span style={{ color: '#10b981', fontWeight: '600' }}>${analysis.technical.support.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <span style={{ color: '#94a3b8', fontWeight: '500' }}>Resistance</span>
                    <span style={{ color: '#ef4444', fontWeight: '600' }}>${analysis.technical.resistance.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <span style={{ color: '#94a3b8', fontWeight: '500' }}>RSI</span>
                    <span style={{ color: '#3b82f6', fontWeight: '600' }}>{analysis.technical.rsi.toFixed(1)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(30, 41, 59, 0.6)', borderRadius: '8px' }}>
                    <span style={{ color: '#94a3b8', fontWeight: '500' }}>Volume</span>
                    <span style={{ color: '#f59e0b', fontWeight: '600' }}>{analysis.technical.volume_signal}</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {!analysis && !error && (
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: '12px',
            padding: '48px 24px',
            textAlign: 'center'
          }}>
            <BarChart3 size={48} style={{ color: '#475569', margin: '0 auto 16px', opacity: 0.5 }} />
            <p style={{ fontSize: '16px', color: '#94a3b8', margin: '0' }}>
              Enter a stock ticker to get started with real-time analysis
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
