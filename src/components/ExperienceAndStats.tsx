import React, { useEffect, useRef, useState } from 'react';
import './ExperienceSection.css';
import { ArrowLeft, ArrowRight, ExternalLink, Layers, List, MapPin } from 'lucide-react';
import { EXPERIENCES, PROFILE, type ExperienceItem } from '../data/portfolio';
import snapshot from '../data/contributions.json';
import { playMechanicalClick } from '../utils/retroSound';

interface ExperienceAndStatsProps {
  muted: boolean;
}

const ROLE_META: Record<string, { photo: string; accent: string; kanji: string; focus: string }> = {
  exxat: { photo: '/images/reveal/08.jpg', accent: '#f2510b', kanji: '品質', focus: 'QA Automation & WCAG' },
  infilon: { photo: '/images/reveal/15.jpg', accent: '#ff9f21', kanji: '構造', focus: 'Full-Stack & E2E' },
  tactree: { photo: '/images/reveal/21.jpg', accent: '#e4574d', kanji: '分析', focus: 'Analytics & ETL' },
};

type Day = [date: string, count: number, level: number];
interface Activity {
  total: number;
  days: Day[];
  live: boolean;
}

const WEEKS = 53;
const CONTRIBUTIONS_URL = 'https://github-contributions-api.jogruber.de/v4/yuvraj249?y=last';

const useInView = <T extends Element>() => {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.15 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
};

const CountUp: React.FC<{ to: number; run: boolean }> = ({ to, run }) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = still ? 1 : Math.min(1, (now - start) / 1300);
      setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, run]);
  return <>{value}</>;
};

const spotlight = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const Bullets: React.FC<{ role: ExperienceItem }> = ({ role }) => (
  <>
    <ul className="exp-bullets">
      {role.bullets.map((b, i) => (
        <li key={b} style={{ animationDelay: `${i * 30}ms` }}>{b}</li>
      ))}
    </ul>
    <div className="exp-tags">
      {role.tags.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  </>
);

export const ExperienceAndStats: React.FC<ExperienceAndStatsProps> = ({ muted }) => {
  const [active, setActive] = useState(0);
  const [view, setView] = useState<'deck' | 'timeline'>('deck');
  const [repos, setRepos] = useState<number>(PROFILE.stats.publicRepos);
  const [activity, setActivity] = useState<Activity>({
    total: snapshot.total,
    days: snapshot.days as Day[],
    live: false,
  });
  const [hovered, setHovered] = useState<Day | null>(null);
  const [headRef, headSeen] = useInView<HTMLDivElement>();
  const [bodyRef, bodySeen] = useInView<HTMLDivElement>();
  const [statsRef, statsSeen] = useInView<HTMLDivElement>();

  // Fetch real numbers once the panel is on screen; the dated snapshot stays if this fails
  useEffect(() => {
    if (!statsSeen) return;
    fetch(CONTRIBUTIONS_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: { total: { lastYear: number }; contributions: { date: string; count: number; level: number }[] }) =>
        setActivity({
          total: j.total.lastYear,
          days: j.contributions.map((c): Day => [c.date, c.count, c.level]),
          live: true,
        }),
      )
      .catch(() => {});
    fetch('https://api.github.com/users/yuvraj249')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((u: { public_repos?: number }) => typeof u.public_repos === 'number' && setRepos(u.public_repos))
      .catch(() => {});
  }, [statsSeen]);

  // Whole weeks, Sunday first, ending today
  const lastDay = activity.days[activity.days.length - 1];
  const weekday = lastDay ? new Date(`${lastDay[0]}T00:00:00Z`).getUTCDay() : 0;
  const cells = activity.days.slice(-((WEEKS - 1) * 7 + weekday + 1));

  const { leetcodeTotal, leetcodeEasy, leetcodeMedium, leetcodeHard } = PROFILE.stats;
  const levels = [
    ['Easy', leetcodeEasy, '#fdc64f'],
    ['Medium', leetcodeMedium, '#f2510b'],
    ['Hard', leetcodeHard, '#e4574d'],
  ] as const;

  const select = (i: number) => {
    const next = (i + EXPERIENCES.length) % EXPERIENCES.length;
    if (next === active) return;
    setActive(next);
    playMechanicalClick(muted);
  };

  const role = EXPERIENCES[active];
  const meta = ROLE_META[role.id] ?? ROLE_META.exxat;

  const onKeys = (e: React.KeyboardEvent) => {
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    select(active + delta);
  };

  return (
    <section id="experience" className="exp" aria-label="Experience and activity">
      <div ref={headRef} className={`exp-head exp-rise ${headSeen ? 'is-in' : ''}`}>
        <div>
          <div className="exp-kicker">Side A Liner Notes · 2024 — 2026</div>
          <h2 className="exp-title">
            Professional <em>Experience</em>
          </h2>
          <p className="exp-lede">
            Reducing test suite flakiness, standardizing QA infrastructure, and bridging backend APIs with
            accessible frontends.
          </p>
        </div>
        <div className="exp-toggle" role="group" aria-label="Experience view">
          {([['deck', 'Session Deck', Layers], ['timeline', 'Full Timeline', List]] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => {
                setView(key);
                playMechanicalClick(muted);
              }}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div ref={bodyRef} className={`exp-rise ${bodySeen ? 'is-in' : ''}`}>
        {view === 'deck' ? (
          <div className="exp-stage">
            <div className="exp-rail" role="tablist" aria-label="Roles" onKeyDown={onKeys} style={{ '--n': active } as React.CSSProperties}>
              <span className="exp-rail-slider" aria-hidden="true" style={{ borderColor: meta.accent }} />
              {EXPERIENCES.map((e, i) => (
                <button key={e.id} type="button" role="tab" aria-selected={active === i} className="exp-item" onClick={() => select(i)}>
                  <span className="exp-item-date">{e.dates}</span>
                  <span className="exp-item-role">{e.role}</span>
                  <span className="exp-item-co">{e.company}</span>
                </button>
              ))}
            </div>

            <article className="exp-deck" style={{ '--accent': meta.accent } as React.CSSProperties} aria-live="polite">
              <div className="exp-hero">
                {EXPERIENCES.map((e, i) => {
                  const m = ROLE_META[e.id] ?? ROLE_META.exxat;
                  return (
                    <img
                      key={e.id}
                      src={m.photo}
                      alt=""
                      loading="eager"
                      decoding="async"
                      className={active === i ? 'is-active' : ''}
                    />
                  );
                })}
                <span className="exp-hero-kanji" lang="ja" aria-hidden="true">{meta.kanji}</span>
                <div key={role.id} className="exp-hero-text">
                  <span className="exp-focus">{meta.focus}</span>
                  <h3>{role.role}</h3>
                  <span className="exp-hero-sub">
                    {role.company} · <MapPin size={12} /> {role.location}
                  </span>
                </div>
              </div>
              <div key={role.id} className="exp-deck-body">
                <Bullets role={role} />
              </div>
              <div className="exp-deck-foot">
                <span>Track 0{active + 1} / 0{EXPERIENCES.length}</span>
                <div>
                  <button type="button" onClick={() => select(active - 1)} aria-label="Previous role"><ArrowLeft size={15} /></button>
                  <button type="button" onClick={() => select(active + 1)} aria-label="Next role"><ArrowRight size={15} /></button>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <ol className="exp-timeline">
            {EXPERIENCES.map((e) => (
              <li key={e.id} style={{ '--accent': (ROLE_META[e.id] ?? ROLE_META.exxat).accent } as React.CSSProperties}>
                <div className="exp-tl-side">
                  <span>{e.dates}</span>
                  <span>{e.location}</span>
                </div>
                <div>
                  <h3>{e.role}</h3>
                  <div className="exp-item-co">{e.company}</div>
                  <Bullets role={e} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div id="stats" ref={statsRef} className={`exp-stats exp-rise ${statsSeen ? 'is-in' : ''}`} onPointerMove={spotlight}>
        <div className="exp-stats-head">
          <h3>
            Code <em>Activity</em>
          </h3>
          <span className={`exp-status ${activity.live ? 'is-live' : ''}`}>
            {activity.live ? 'Live from GitHub' : `GitHub snapshot · ${snapshot.fetched}`}
          </span>
        </div>

        <div className="exp-figures">
          <div>
            <strong><CountUp to={activity.total} run={statsSeen} /></strong>
            <span>GitHub contributions, past year</span>
          </div>
          <div>
            <strong><CountUp to={repos} run={statsSeen} /></strong>
            <span>Public repositories</span>
          </div>
          <div>
            <strong><CountUp to={leetcodeTotal} run={statsSeen} /></strong>
            <span>LeetCode problems solved</span>
          </div>
        </div>

        <div className="exp-charts">
          <div>
            <div className="exp-chart-head">
              <span>Contribution calendar</span>
              <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">GitHub <ExternalLink size={12} /></a>
            </div>
            <div
              className="exp-heatmap"
              style={{ '--weeks': WEEKS } as React.CSSProperties}
              role="img"
              aria-label={`GitHub contribution calendar for the past year`}
              onPointerLeave={() => setHovered(null)}
            >
              {cells.map((day, i) => (
                <i
                  key={day[0]}
                  data-level={day[2]}
                  style={{ transitionDelay: `${Math.floor(i / 7) * 22}ms` }}
                  onPointerEnter={() => setHovered(day)}
                />
              ))}
            </div>
            <div className="exp-heat-foot">
              <span>
                {hovered ? `${hovered[1]} contribution${hovered[1] === 1 ? '' : 's'} on ${hovered[0]}` : 'Hover a day for details'}
              </span>
              <span className="exp-legend" aria-hidden="true">
                Less {[0, 1, 2, 3, 4].map((l) => <i key={l} data-level={l} />)} More
              </span>
            </div>
          </div>

          <div>
            <div className="exp-chart-head">
              <span>LeetCode by difficulty</span>
              <a href={PROFILE.leetcodeUrl} target="_blank" rel="noreferrer">LeetCode <ExternalLink size={12} /></a>
            </div>
            {levels.map(([label, n, color]) => (
              <div key={label} className="exp-bar">
                <div><span>{label}</span><strong>{n}</strong></div>
                <div className="exp-bar-track">
                  <span style={{ width: `${(n / leetcodeTotal) * 100}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="exp-repos">
          {PROFILE.featuredRepos.map((r) => (
            <a key={r.name} href={r.url} target="_blank" rel="noreferrer">
              <strong>{r.name}</strong>
              <span>{r.tag} ↗</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
