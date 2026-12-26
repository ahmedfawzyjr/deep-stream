"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight, Sparkles, Volume2, Activity } from 'lucide-react';

export interface CommandAction {
  id: string;
  label: string;
  group: string;
  description: string;
  keywords?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  actions: CommandAction[];
}

export default function CommandPalette({ open, onClose, actions }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) =>
      `${a.label} ${a.group} ${a.description} ${a.keywords || ''}`.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  if (!open) return null;

  return (
    <div className="ds-cmd-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="ds-cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px 16px',
            borderBottom: '1px solid var(--ds-border)',
          }}
        >
          <Search size={18} color="var(--ds-cyan)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to workspace, module, or action..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--ds-text)',
              fontSize: '14px',
              fontFamily: 'var(--ds-font-sans)',
            }}
          />
          <span className="ds-kbd">ESC</span>
        </div>

        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--ds-text-muted)', fontSize: '13px' }}>
              No matching workspaces or modules for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    item.onSelect();
                    onClose();
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: 'none',
                    background: active ? 'rgba(16, 232, 130, 0.12)' : 'transparent',
                    color: 'var(--ds-text)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      display: 'grid',
                      placeItems: 'center',
                      background: active ? 'rgba(16, 232, 130, 0.2)' : 'rgba(255,255,255,0.05)',
                      color: active ? 'var(--ds-emerald)' : 'var(--ds-text-secondary)',
                      flexShrink: 0,
                    }}
                  >
                    {item.group === 'Action' ? (
                      item.id.includes('sound') ? <Volume2 size={15} /> : <Sparkles size={15} />
                    ) : (
                      <Activity size={15} />
                    )}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>{item.label}</span>
                      <span
                        style={{
                          fontSize: '10px',
                          padding: '2px 6px',
                          borderRadius: '999px',
                          background: 'rgba(255,255,255,0.06)',
                          color: 'var(--ds-text-muted)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {item.group}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        color: 'var(--ds-text-secondary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.description}
                    </div>
                  </div>
                  <ArrowRight size={14} color={active ? 'var(--ds-emerald)' : 'var(--ds-text-muted)'} />
                </button>
              );
            })
          )}
        </div>

        <div
          style={{
            padding: '10px 14px',
            borderTop: '1px solid var(--ds-border)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: 'var(--ds-text-muted)',
          }}
        >
          <span>Navigate with ↑↓ • Select with Enter</span>
          <span>DeepStream Quick Switcher</span>
        </div>
      </div>
    </div>
  );
}
