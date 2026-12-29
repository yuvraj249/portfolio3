import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Check, Pause, Play, Volume2, VolumeX, X, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { CLI_RESPONSES, CODE_CHANNELS } from '../data/portfolio';
import { playChannelSwitch, playMechanicalClick, playSuccessChime } from '../utils/retroSound';

interface TrinitronTVProps {
  open: boolean;
  initialChannel?: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpen: (channelIdx?: number) => void;
  onClose: () => void;
}

interface CliLine {
  type: 'cmd' | 'out';
  text: string;
}

/**
 * Restrained miniature Trinitron CRT widget docked bottom-right of the Hero,
 * echoing the jewel-like proportion and quiet warmth of sonywalkman.aiziza.com.
 */
export const TrinitronMini: React.FC<{
  onClick: () => void;
  onCursorText?: (text: string | null) => void;
}> = ({ onClick, onCursorText }) => {
  const [miniIdx, setMiniIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMiniIdx((prev) => (prev + 1) % 3);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  const ch = CODE_CHANNELS[miniIdx];

  return (
    <div className="hero_tv__wrap">
      <button
        type="button"
        className="tv-mini-btn"
        onClick={onClick}
        aria-label="Open interactive CRT code viewer"
        onMouseEnter={() => onCursorText?.('watch')}
        onMouseLeave={() => onCursorText?.(null)}
      >
        <div className="tv-mini-bezel">
          <div className="tv-mini-screen">
            <img
              src="/images/tech-code.jpg"
              alt=""
              aria-hidden="true"
              className="tv-mini-bg"
            />
            <div className="tv-mini-tint" />
            <div className="tv-mini-scanlines" />
            <div className="tv-mini-glare" />
            <div className="tv-mini-top">
              <span>{ch.channel}</span>
              <span className="tv-mini-rec">REC</span>
            </div>
            <div className="tv-mini-title">{ch.label}</div>
          </div>
          <div className="tv-mini-side">
            <div className="tv-knob" />
            <div className="tv-knob" />
            <div className="tv-grille">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};

export const TrinitronModal: React.FC<TrinitronTVProps> = ({
  open,
  initialChannel = 0,
  muted,
  onToggleMute,
  onClose,
}) => {
  const [channelIdx, setChannelIdx] = useState(initialChannel);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [runnerFlash, setRunnerFlash] = useState(false);
  const [cliInput, setCliInput] = useState('');
  const [cliHistory, setCliHistory] = useState<CliLine[]>([
    { type: 'out', text: 'Yuvraj Bisht OS Terminal v2.4' },
    { type: 'out', text: "Type 'help' to list available commands." },
  ]);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setChannelIdx(initialChannel);
      playChannelSwitch(muted);
    }
  }, [open, initialChannel]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (bodyRef.current && CODE_CHANNELS[channelIdx].isCli) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [cliHistory, channelIdx]);

  if (!open) return null;

  const current = CODE_CHANNELS[channelIdx];

  const switchChannel = (nextIdx: number) => {
    const wrapped = (nextIdx + CODE_CHANNELS.length) % CODE_CHANNELS.length;
    setChannelIdx(wrapped);
    setRunnerFlash(false);
    playChannelSwitch(muted);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      playSuccessChime(muted);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleRerun = () => {
    playMechanicalClick(muted);
    setRunnerFlash(true);
    setTimeout(() => playSuccessChime(muted), 180);
    setTimeout(() => setRunnerFlash(false), 950);
  };

  const handleCliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = cliInput.trim().toLowerCase();
    if (!cmd) return;
    playMechanicalClick(muted);
    if (cmd === 'clear') {
      setCliHistory([{ type: 'out', text: "Terminal cleared. Type 'help' for commands." }]);
      setCliInput('');
      return;
    }
    const response =
      CLI_RESPONSES[cmd] ||
      `Command not found: '${cmd}'. Try: help, whoami, skills, projects, stats, contact, clear`;
    setCliHistory((prev) => [
      ...prev,
      { type: 'cmd', text: `yuvraj@terminal:~$ ${cmd}` },
      { type: 'out', text: response },
    ]);
    setCliInput('');
  };

  return createPortal(
    <dialog
      open
      className="tv-viewer"
      aria-label="Yuvraj Trinitron CRT terminal viewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="tv-viewer-frame">
        <div className="tv-viewer-crt">
          <div className="tv-mini-scanlines" style={{ opacity: paused ? 0.14 : 0.36 }} />
          <div className="tv-mini-glare" />
          <div className="tv-viewer-crt-header">
            <span>
              {current.channel} — {current.label}
            </span>
            <div style={{ display: 'flex', gap: '1em', alignItems: 'center' }}>
              {!current.isCli && !current.isBars && (
                <button
                  type="button"
                  onClick={handleCopy}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35em',
                    color: 'rgba(255,253,228,0.8)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              )}
              <span style={{ opacity: 0.65 }}>{current.lang}</span>
            </div>
          </div>

          <div
            ref={bodyRef}
            className="tv-viewer-body"
            style={current.isBars ? { padding: 0 } : undefined}
          >
            {current.isBars ? (
              <div className="color-bars">
                {['#fffde4', '#eab64d', '#e08b36', '#d46a4c', '#c83e1f', '#8e241c', '#1b2f49'].map(
                  (hex) => (
                    <div key={hex} style={{ background: hex, height: '100%' }} />
                  ),
                )}
              </div>
            ) : current.isCli ? (
              <div>
                {cliHistory.map((line, idx) => (
                  <div
                    key={idx}
                    style={{
                      color: line.type === 'cmd' ? '#fdc64f' : '#e6e1d3',
                      marginBottom: '0.5em',
                    }}
                  >
                    {line.text}
                  </div>
                ))}
                <form className="cli-input-row" onSubmit={handleCliSubmit}>
                  <span style={{ color: '#e87a4a', whiteSpace: 'nowrap' }}>yuvraj@terminal:~$</span>
                  <input
                    className="cli-input"
                    value={cliInput}
                    onChange={(e) => setCliInput(e.target.value)}
                    placeholder="whoami, skills, projects, stats, clear"
                    autoFocus
                  />
                </form>
              </div>
            ) : (
              <pre className="tv-viewer-pre">{current.code}</pre>
            )}
          </div>

          <div className="tv-viewer-runner">
            <span style={{ opacity: runnerFlash ? 0.45 : 0.9, transition: 'opacity 0.25s' }}>
              {runnerFlash ? 'Running check…' : current.output}
            </span>
            {!current.isCli && !current.isBars && (
              <button
                type="button"
                onClick={handleRerun}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35em',
                  color: 'rgba(255,253,228,0.85)',
                  borderBottom: '1px solid rgba(255,253,228,0.35)',
                  paddingBottom: '0.15em',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <RefreshCw size={12} />
                <span>Re-run</span>
              </button>
            )}
          </div>
        </div>

        <div className="tv-viewer-panel">
          <div className="tv-channel-list">
            {CODE_CHANNELS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                className={`tv-channel-btn ${idx === channelIdx ? 'is-active' : ''}`}
                onClick={() => switchChannel(idx)}
              >
                {ch.channel}
              </button>
            ))}
          </div>
          <div
            className="tv-knob"
            style={{
              width: '2.4em',
              height: '2.4em',
              transform: `rotate(${channelIdx * 52}deg)`,
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>
      </div>

      <div className="tv-viewer-controls">
        <button
          type="button"
          className="retro-button retro-button--outline-light"
          aria-pressed={muted}
          onClick={onToggleMute}
        >
          <span className="retro-button__layer" />
          <span className="retro-button__inner">
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            <span>{muted ? 'Unmute' : 'Mute'}</span>
          </span>
        </button>

        <button
          type="button"
          className="retro-button retro-button--peach"
          onClick={() => switchChannel(channelIdx - 1)}
        >
          <span className="retro-button__layer" />
          <span className="retro-button__inner">
            <ChevronLeft size={14} />
            <span>Prev</span>
          </span>
        </button>

        <button
          type="button"
          className="retro-button retro-button--outline-light"
          onClick={() => {
            playMechanicalClick(muted);
            setPaused((p) => !p);
          }}
        >
          <span className="retro-button__layer" />
          <span className="retro-button__inner">
            {paused ? <Play size={14} /> : <Pause size={14} />}
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </span>
        </button>

        <button
          type="button"
          className="retro-button retro-button--cream"
          onClick={() => switchChannel(channelIdx + 1)}
        >
          <span className="retro-button__layer" />
          <span className="retro-button__inner">
            <span>Next</span>
            <ChevronRight size={14} />
          </span>
        </button>

        <button
          type="button"
          className="retro-button retro-button--vermilion"
          onClick={() => {
            playMechanicalClick(muted);
            onClose();
          }}
        >
          <span className="retro-button__layer" />
          <span className="retro-button__inner">
            <X size={14} />
            <span>Close</span>
          </span>
        </button>
      </div>
    </dialog>,
    document.body,
  );
};
