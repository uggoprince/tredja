'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface TweakValues {
  look: string;
  accent: string;
  density: string;
  warmPaper: boolean;
}

interface TweaksPanelProps {
  values: TweakValues;
  onChange: (key: keyof TweakValues, value: string | boolean) => void;
  open: boolean;
  onClose: () => void;
}

const LOOKS = ['Ledger', 'Soft', 'Editorial'];
const DENSITIES = ['Comfortable', 'Compact'];
const ACCENTS = [
  { value: '#b0822f', label: 'Gold' },
  { value: '#bf5b2e', label: 'Terracotta' },
  { value: '#9c5168', label: 'Plum' },
  { value: '#4a5bd0', label: 'Indigo' },
];

function SegControl({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  const idx = Math.max(0, options.indexOf(value));
  const n = options.length;
  return (
    <div className="twk-seg" style={{ position: 'relative' }}>
      <div className="twk-seg-thumb" style={{ left: `calc(2px + ${idx} * (100% - 4px) / ${n})`, width: `calc((100% - 4px) / ${n})` }} />
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)} style={{ position: 'relative', zIndex: 1 }}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function TweaksPanel({ values, onChange, open, onClose }: TweaksPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef({ x: 16, y: 80 });

  const clamp = useCallback(() => {
    const el = panelRef.current;
    if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    const maxRight = Math.max(16, window.innerWidth - w - 16);
    const maxBottom = Math.max(16, window.innerHeight - h - 16);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(16, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(16, offsetRef.current.y)),
    };
    el.style.right = offsetRef.current.x + 'px';
    el.style.bottom = offsetRef.current.y + 'px';
  }, []);

  useEffect(() => {
    if (!open) return;
    clamp();
  }, [open, clamp]);

  const onDragStart = (e: React.MouseEvent) => {
    const el = panelRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = (ev: MouseEvent) => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy),
      };
      clamp();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  if (!open) return null;

  return (
    <div ref={panelRef} className="twk-panel" style={{ right: offsetRef.current.x, bottom: offsetRef.current.y }}>
      <div className="twk-hd" onMouseDown={onDragStart}>
        <b>Tweaks</b>
        <button className="twk-x" onClick={onClose}>✕</button>
      </div>
      <div className="twk-body">
        <div className="twk-sect">Overall look</div>
        <div className="twk-row">
          <div className="twk-lbl"><span>Style</span></div>
          <SegControl options={LOOKS} value={values.look} onChange={(v) => onChange('look', v)} />
        </div>
        <div className="twk-row">
          <div className="twk-lbl"><span>Accent</span></div>
          <div className="twk-chips">
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                type="button"
                className="twk-chip"
                data-on={values.accent === a.value ? '1' : '0'}
                title={a.label}
                style={{ background: a.value }}
                onClick={() => onChange('accent', a.value)}
              >
                {values.accent === a.value && (
                  <svg style={{ position: 'absolute', top: 6, left: 6, width: 13, height: 13 }} viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M3 7.2 5.8 10 11 4.2" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" stroke="rgba(255,255,255,0.9)" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="twk-sect">Density & paper</div>
        <div className="twk-row">
          <div className="twk-lbl"><span>Density</span></div>
          <SegControl options={DENSITIES} value={values.density} onChange={(v) => onChange('density', v)} />
        </div>
        <div className="twk-row twk-row-h">
          <div className="twk-lbl"><span>Warm paper</span></div>
          <button
            type="button"
            className="twk-toggle"
            data-on={values.warmPaper ? '1' : '0'}
            role="switch"
            aria-checked={values.warmPaper}
            onClick={() => onChange('warmPaper', !values.warmPaper)}
          >
            <i />
          </button>
        </div>
      </div>
    </div>
  );
}

export type { TweakValues };
