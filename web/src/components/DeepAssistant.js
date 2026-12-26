import { FLASK_API_URL } from '../config/api';
import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send } from 'lucide-react';

const QUICK_PROMPTS = [
  'Analyze pressing triggers',
  'Explain ONNX prediction',
  'Evaluate possession GMM',
];

export default function DeepAssistant({ matchName = 'Argentina vs France', compact = false }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Ready to analyze ${matchName}. Ask about pressing triggers, ONNX probabilities, scouting similarity, or possession clustering.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, loading]);

  const sendPrompt = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${FLASK_API_URL}/api/v1/chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, match_name: matchName }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', text: data.response || 'Tactical insight generated.' }]);
    } catch (_err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Offline tactical fallback for ${matchName}: received "${trimmed}". Start Flask API (:5001) for live ONNX & LLM responses.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        height: compact ? '100%' : 'auto',
        background: 'rgba(13, 19, 32, 0.85)',
        border: '1px solid var(--ds-border)',
        borderRadius: '14px',
        padding: '16px',
        color: 'var(--ds-text)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '10px',
          borderBottom: '1px solid var(--ds-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              display: 'grid',
              placeItems: 'center',
              background: 'var(--ds-cyan-soft)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: 'var(--ds-cyan)',
            }}
          >
            <Sparkles size={14} />
          </span>
          <div>
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, fontFamily: 'var(--ds-font-display)' }}>
              DeepAssistant Co-Pilot
            </h3>
            <span style={{ fontSize: '10.5px', color: 'var(--ds-text-muted)' }}>
              Context: {matchName}
            </span>
          </div>
        </div>
        <span
          style={{
            fontSize: '10px',
            fontFamily: 'var(--ds-font-mono)',
            padding: '2px 7px',
            borderRadius: '999px',
            background: 'var(--ds-emerald-soft)',
            color: 'var(--ds-emerald)',
            fontWeight: 700,
          }}
        >
          AI
        </span>
      </div>

      {/* Quick Prompt Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendPrompt(q)}
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              border: '1px solid var(--ds-border)',
              background: 'rgba(255,255,255,0.03)',
              color: 'var(--ds-text-secondary)',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div
        style={{
          flex: compact ? 1 : 'none',
          height: compact ? undefined : '210px',
          minHeight: '160px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          paddingRight: '4px',
        }}
      >
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '86%',
              padding: '9px 12px',
              borderRadius: m.role === 'user' ? '12px 12px 3px 12px' : '12px 12px 12px 3px',
              background: m.role === 'user' ? 'rgba(16, 232, 130, 0.16)' : 'rgba(255, 255, 255, 0.05)',
              border: m.role === 'user' ? '1px solid rgba(16, 232, 130, 0.35)' : '1px solid var(--ds-border)',
              color: 'var(--ds-text)',
              fontSize: '12.5px',
              lineHeight: 1.45,
            }}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div style={{ fontSize: '11.5px', color: 'var(--ds-cyan)', fontStyle: 'italic' }}>
            Analyzing telemetry...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about tactics, xG, or models..."
          style={{
            flex: 1,
            background: 'rgba(6, 9, 17, 0.85)',
            border: '1px solid var(--ds-border-strong)',
            borderRadius: '10px',
            padding: '10px 12px',
            color: 'var(--ds-text)',
            fontSize: '12.5px',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--ds-emerald)',
            color: '#04120b',
            border: 'none',
            borderRadius: '10px',
            padding: '0 14px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '12.5px',
          }}
        >
          <Send size={13} /> Send
        </button>
      </form>
    </div>
  );
}
