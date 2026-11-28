import React, { useEffect, useState } from 'react';
import { Logo, useNav, FullscreenButton } from '../components.jsx';
import * as api from '../server/api.js';

// Two short slideshows that bracket the ballot tutorial. Each slide is a series
// of steps. Next moves one step at a time: each step adds its sentence and the
// part of the animation that goes with it. Both slideshows use the same five
// churches, which also appear in the ballots (see src/server/seed.js).

// pv: percentage votes (share of budget given); dv: dollar votes (gift compared with
// the median gift of all 17 sample churches, $10,000); votes: weighted votes, pv + dv.
const MEDIAN = 10000;
const FIVE = [
  { short: 'Emmanuel', budget: 2400000, gives: 36000, pct: 1.5, pv: 1, dv: 2 },
  { short: 'Covenant', budget: 1800000, gives: 27000, pct: 1.5, pv: 1, dv: 1 },
  { short: 'Hope', budget: 400000, gives: 8800, pct: 2.2, pv: 2, dv: 0 },
  { short: 'Harbor', budget: 350000, gives: 10850, pct: 3.1, pv: 3, dv: 1 },
  { short: 'Grace', budget: 200000, gives: 9000, pct: 4.5, pv: 4, dv: 0 },
].map((c) => ({ ...c, votes: c.pv + c.dv }));
const TOTAL_PV = FIVE.reduce((s, c) => s + c.pv, 0);
const TOTAL_DV = FIVE.reduce((s, c) => s + c.dv, 0);
const TOTAL_VOTES = TOTAL_PV + TOTAL_DV;
const money = (n) => (n >= 1000000 ? `$${(n / 1000000).toFixed(1)}M` : `$${Math.round(n / 1000)},000`);
const dollars = (n) => '$' + Math.round(n).toLocaleString('en-US');
// Every delay and timeline in the slides is stretched by this factor.
const SLOW = 1.7;
const ms = (n) => ({ animationDelay: `${Math.round(n * SLOW)}ms` });
const td = (n) => `${Math.round(n * SLOW)}ms`; // a transition delay

// When the current step's animation will be done, as far as timers know
// (CSS animations are checked directly). The Next button pulses once it is.
const busy = { until: 0 };
const markBusy = (ms) => { busy.until = Math.max(busy.until, performance.now() + ms); };

/** Moves through stages 1, 2, ... at each delay in `times` after `key` changes; returns the stage.
 *  `active` says the timeline is playing now (so Next waits for it). */
function useTimeline(times, key, active = true) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    setStage(0);
    if (active) markBusy(Math.max(...times) * SLOW);
    const ts = times.map((t, i) => setTimeout(() => setStage(i + 1), t * SLOW));
    return () => ts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return stage;
}

/** Counts from 0 up to `to`, starting after `delay` ms. */
function useCountUp(to, delay = 0, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now() + delay * SLOW;
    markBusy((delay + duration) * SLOW);
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / (duration * SLOW)));
      setV(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, delay, duration]);
  return v;
}

function Count({ to, delay, label }) {
  const v = useCountUp(to, delay);
  return <span className="slide-count"><b>{v}</b>{label}</span>;
}

/** Church icon size in pixels for a budget: wide contrast, so the smallest looks small. */
const churchPx = (budget) => Math.round(24 + 72 * Math.pow(budget / FIVE[0].budget, 0.9));

/** A small church building. */
function Church({ size, delay = 0 }) {
  return (
    <svg className="slide-church" width={size} height={size} viewBox="0 0 40 40" style={ms(delay)} aria-hidden="true">
      <path d="M20 3v6M17 5.5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 38V20l12-9 12 9v18z" fill="currentColor" opacity="0.92" />
      <path d="M17 38v-7a3 3 0 016 0v7" fill="var(--navy-dark)" />
    </svg>
  );
}

function Dots({ n, from = 0, tone = 'gold', step = 110 }) {
  return (
    <span className="slide-chips">
      {Array.from({ length: n }, (_, i) => <i key={i} className={tone} style={ms(from + i * step)} />)}
    </span>
  );
}

/** A church's weighted votes: gold percentage votes, then blue dollar votes. */
function WeightDots({ pv, dv, from = 0, step = 110 }) {
  return (
    <span className="slide-chips">
      {Array.from({ length: pv }, (_, i) => <i key={`p${i}`} className="gold" style={ms(from + i * step)} />)}
      {Array.from({ length: dv }, (_, i) => <i key={`d${i}`} className="dollar" style={ms(from + (pv + i) * step)} />)}
    </span>
  );
}

function Bubble({ children, style }) {
  return <span className="squash-ha" style={style}>{children}</span>;
}

// ---------------------------------------------------------------------------
// Opening slides. Each viz takes the current step.
// ---------------------------------------------------------------------------

function VizChurches({ step }) {
  return (
    <div className="slide-town">
      {FIVE.map((c, i) => (
        <div className="slide-town-item" key={c.short} style={ms(150 + i * 180)}>
          <Church size={churchPx(c.budget)} delay={150 + i * 180} />
          <b>{c.short}</b>
          <span className={`slide-reveal${step >= 1 ? ' on' : ''}`} style={{ transitionDelay: td(i * 140) }}>{money(c.budget)}</span>
        </div>
      ))}
    </div>
  );
}

// Crack and wrinkle lines drawn on a crushed church (in the icon's 40 x 40 box).
const CRACKS = ['M14 21l3 4-2 3 3 4-1 4', 'M27 20l-2 4 3 3-2 5 1 4', 'M9 29l4 1 2-2 4 2 3-1', 'M21 33l3-2 2 2 4-1 2 2'];
const WRINKLES = ['M9 25.5q2.5 1.5 5 0t5 0 5 0 5 0 5 0', 'M9 31.5q2.5 1.5 5 0t5 0 5 0 5 0 5 0'];

/** A church that can be crushed: it shrinks to `ratio` of its height, bulges, and cracks. */
function SquashChurch({ size, ratio, crushed, cracks }) {
  const bulge = 1 + (1 - ratio) * 0.32;
  return (
    <svg className={`squash-church${crushed ? ' crushed' : ''}`} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true"
      style={{ transform: crushed ? `scale(${bulge}, ${ratio})` : 'none' }}>
      <path d="M20 3v6M17 5.5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 38V20l12-9 12 9v18z" fill="currentColor" opacity="0.92" />
      <path d="M17 38v-7a3 3 0 016 0v7" fill="var(--navy-dark)" />
      {CRACKS.slice(0, cracks).map((d, k) => <path key={d} className="squash-crack" d={d} style={{ transitionDelay: td(700 + k * 220) }} />)}
      {cracks >= 2 && WRINKLES.slice(0, cracks >= 4 ? 2 : 1).map((d, k) => (
        <path key={d} className="squash-wrinkle" d={d} style={{ transitionDelay: td(900 + k * 250) }} />
      ))}
    </svg>
  );
}

/** One church, one vote: standing, then the press, then one ballot each and Grace laughs. */
function VizOneVote({ step }) {
  const laugh = useTimeline([2600], step === 2 ? 'laugh' : 'no', step === 2) >= 1 && step === 2; // shortly after the last ballot lands
  const sizes = FIVE.map((c) => churchPx(c.budget));
  const smallest = Math.min(...sizes);
  const tallest = Math.max(...sizes);
  const crackCount = (ratio) => (ratio > 0.9 ? 0 : ratio > 0.75 ? 1 : ratio > 0.6 ? 2 : ratio > 0.4 ? 3 : 4);
  const pressDown = step === 1;
  return (
    <div className="squash">
      <div className="squash-stage" style={{ height: tallest + 34 }}>
        <div className={`squash-press${pressDown ? ' down' : ''}${step >= 2 ? ' up' : ''}`}
          style={{ bottom: pressDown ? smallest * 0.92 : tallest + 22 }} />
        <div className="squash-row">
          {FIVE.map((c, k) => {
            const ratio = smallest / sizes[k];
            return (
              <div className={`squash-item${step === 1 && ratio < 0.95 ? ' quiver' : ''}`} key={c.short} style={ms(150 + k * 180)}>
                {step >= 2 && <i className="slide-drop squash-ballot" style={{ bottom: smallest + 4, ...ms(400 + k * 220) }} />}
                {laugh && ratio === 1 && <Bubble style={{ bottom: smallest + 26 }}>Ha!</Bubble>}
                <SquashChurch size={sizes[k]} ratio={ratio} crushed={step >= 1} cracks={crackCount(ratio)} />
              </div>
            );
          })}
        </div>
      </div>
      <div className="squash-names">{FIVE.map((c) => <b key={c.short}>{c.short}</b>)}</div>
      {step >= 2 && <div className="slide-total" style={ms(1400)}><Count to={5} delay={1400} label=" votes, one per church" /></div>}
    </div>
  );
}

/** Who gives the most: dollar bars (the big two flash and the biggest scoffs), then the budgets and the reversal. */
function VizGivers({ step }) {
  // the two biggest bars flash gold, a pause, then the biggest giver speaks
  const beat = useTimeline([1600, 3400, 4600], step === 0 ? 'a' : 'b', step === 0);
  const flash = step === 0 && beat >= 1 && beat < 2;
  const punks = step === 0 && beat >= 3;
  const stayGold = step >= 1 || beat >= 1; // once they have flashed, the two biggest bars stay gold
  const flip = useTimeline([1800], step === 1 ? 'flip' : 'x', step === 1) >= 1 && step >= 1;
  const share = step >= 2 || flip;
  const maxGives = Math.max(...FIVE.map((c) => c.gives));
  const top2 = [...FIVE].sort((a, b) => b.gives - a.gives).slice(0, 2).map((c) => c.short);
  const biggest = top2[0];
  return (
    <div className={`slide-morph${share ? ' share' : ''}`}>
      <div className="slide-morph-caption">{share ? 'Share of its own budget given to ACME' : 'Dollars given to ACME'}</div>
      {FIVE.map((c, i) => (
        <div className="slide-morph-row givers" key={c.short} style={ms(150 + i * 140)}>
          <div className="slide-giver-icon">
            <Church size={Math.round(churchPx(c.budget) * 0.45)} delay={150 + i * 140} />
            {punks && c.short === biggest && <span className="bar-bubble shout">Punks!</span>}
          </div>
          <div className="slide-morph-name">
            <b>{c.short}</b>
            <span className={step >= 1 ? 'on' : ''} style={{ transitionDelay: td(i * 120) }}>{money(c.budget)} budget</span>
          </div>
          <div className="slide-morph-track">
            {share && [2, 3, 4].map((t) => <i key={t} className="slide-meter-line" style={{ left: `${(t / 5) * 100}%` }} />)}
            <span className={`slide-morph-bar${top2.includes(c.short) ? `${flash ? ' flash' : ''}${stayGold ? ' gold' : ''}` : ''}`}
              style={{ width: `${share ? (c.pct / 5) * 100 : (c.gives / maxGives) * 100}%`, transitionDelay: share ? td(i * 90) : '0ms', ...ms(300 + i * 140) }} />
          </div>
          <span className="slide-morph-value">{share ? `${c.pct.toFixed(1)}%` : dollars(c.gives)}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Percentage votes: opens on the gold share-of-budget bars from the slide before
 * (step -1, shown with the sentence). Then each bar cracks into as many pieces as
 * the church has percentage votes, and the pieces round into dots.
 */
const BANDS = [['under 2%', 1], ['2\u20133%', 2], ['3\u20134%', 3], ['4%+', 4]];
function VizWeights({ step }) {
  const tl = useTimeline([900, 2600, 4400], step === 0 ? 'w' : 'x', step === 0);
  const st = step >= 1 ? 3 : step === 0 ? tl : 0; // 0 bars, 1 cracked, 2 dots, 3 key shown
  return (
    <div className={`slide-morph share weights st${st}${step < 0 ? ' carry' : ''}`}>
      <div className="slide-morph-caption">{st >= 2 ? 'Percentage votes' : 'Share of its own budget given to ACME'}</div>
      {FIVE.map((c, i) => {
        const piece = (c.pct / 5) * 100 / c.pv;
        const w = st === 0 ? `${piece}%` : st === 1 ? `calc(${piece}% - 5px)` : '14px';
        return (
          <div className={`slide-morph-row givers${step >= 1 && c.short === 'Grace' ? ' star' : ''}`} key={c.short}>
            <div className="slide-giver-icon"><Church size={Math.round(churchPx(c.budget) * 0.45)} /></div>
            <div className="slide-morph-name"><b>{c.short}</b><span className="on">{money(c.budget)} budget</span></div>
            <div className="slide-morph-track">
              {[2, 3, 4].map((t) => <i key={t} className="slide-meter-line" style={{ left: `${(t / 5) * 100}%` }} />)}
              <span className="w-segs">
                {Array.from({ length: c.pv }, (_, k) => <i key={k} style={{ width: w, transitionDelay: td(i * 140 + k * 80) }} />)}
              </span>
            </div>
            <span className="slide-morph-value">{c.pct.toFixed(1)}%</span>
          </div>
        );
      })}
      <div className={`slide-bands w-bands${st >= 3 ? ' on' : ''}`}>
        {BANDS.map(([l, v]) => <span key={l}><b>{v}</b>{l}</span>)}
      </div>
      <div className={`slide-total w-total${step >= 1 ? ' on' : ''}`}>
        {step >= 1 ? <Count to={TOTAL_PV} delay={1200} label=" percentage votes in all" /> : '\u00a0'}
      </div>
    </div>
  );
}

/**
 * Dollar votes: the dollar bars again, against the median gift and three times
 * the median. Step 1 lights the median line and gives 1 dollar vote to each
 * church at or over it; step 2 lights three times the median and gives Emmanuel
 * its second.
 */
const DMAX = 40000; // the bar scale, so both lines fall inside the track
function VizDollars({ step }) {
  const line = (n) => `${(n / DMAX) * 100}%`;
  const earned = (c, s) => (s < 1 ? 0 : s < 2 ? Math.min(c.dv, 1) : c.dv);
  return (
    <div className="slide-morph dollars">
      <div className="slide-morph-caption">Dollars given to ACME</div>
      <div className="slide-morph-row givers dv-head">
        <span /><span />
        <div className="dv-head-track">
          <span className={`dv-label left${step >= 1 ? ' on' : ''}`} style={{ left: line(MEDIAN) }}>median<br />{dollars(MEDIAN)}</span>
          <span className={`dv-label right${step >= 2 ? ' on' : ''}`} style={{ left: line(3 * MEDIAN) }}>3 × median<br />{dollars(3 * MEDIAN)}</span>
        </div>
        <span /><span />
      </div>
      {FIVE.map((c, i) => (
        <div className="slide-morph-row givers" key={c.short} style={ms(150 + i * 140)}>
          <div className="slide-giver-icon"><Church size={Math.round(churchPx(c.budget) * 0.45)} delay={150 + i * 140} /></div>
          <div className="slide-morph-name"><b>{c.short}</b></div>
          <div className="slide-morph-track">
            <i className={`dv-line${step >= 1 ? ' on' : ''}`} style={{ left: line(MEDIAN) }} />
            <i className={`dv-line${step >= 2 ? ' on' : ''}`} style={{ left: line(3 * MEDIAN) }} />
            <span className="slide-morph-bar dv-bar" style={{ width: `${Math.min(100, (c.gives / DMAX) * 100)}%`, ...ms(300 + i * 140) }} />
          </div>
          <span className="slide-morph-value">{dollars(c.gives)}</span>
          <span className="dv-dots">
            {[0, 1].map((k) => (
              <i key={k} className={k < earned(c, step) ? 'on' : ''} style={{ transitionDelay: td(600 + i * 160) }} />
            ))}
          </span>
        </div>
      ))}
      <div className={`slide-total w-total${step >= 2 ? ' on' : ''}`}>
        {step >= 2 ? <Count to={TOTAL_DV} delay={1400} label=" dollar votes in all" /> : '\u00a0'}
      </div>
    </div>
  );
}

/** Weighted votes: each church's percentage votes plus its dollar votes. */
function VizTotal({ step }) {
  return (
    <div className="slide-morph total">
      <div className="slide-morph-caption">Weighted votes</div>
      {FIVE.map((c, i) => (
        <div className={`slide-morph-row givers tv-row${step >= 1 && c.short === 'Grace' ? ' star' : ''}`} key={c.short} style={ms(100 + i * 120)}>
          <div className="slide-giver-icon"><Church size={Math.round(churchPx(c.budget) * 0.45)} delay={100 + i * 120} /></div>
          <div className="slide-morph-name"><b>{c.short}</b></div>
          <span className="tv-dots">
            <span className="slide-chips tv-pv">{Array.from({ length: c.pv }, (_, k) => <i key={k} className="gold" style={ms(500 + i * 120 + k * 90)} />)}</span>
            <span className="tv-plus" style={ms(1500)}>+</span>
            <span className="slide-chips tv-dv">
              {c.dv === 0
                ? <em className="tv-zero" style={ms(1900 + i * 140)}>0</em>
                : Array.from({ length: c.dv }, (_, k) => <i key={k} className="dollar" style={ms(1900 + i * 140 + k * 110)} />)}
            </span>
          </span>
          <span className="slide-morph-value tv-sum" style={ms(2900 + i * 120)}>{c.votes}</span>
        </div>
      ))}
      <div className="tv-key" style={ms(2600)}>
        <span><i className="gold" />percentage votes, 1 to 4</span>
        <span><i className="dollar" />dollar votes, 0 to 2</span>
      </div>
      <div className={`slide-total w-total${step >= 1 ? ' on' : ''}`}>
        {step >= 1 ? <Count to={TOTAL_VOTES} delay={1200} label=" weighted votes in all" /> : '\u00a0'}
      </div>
    </div>
  );
}

function VizBoth({ step }) {
  return (
    <div className="slide-two">
      <div className="slide-box" style={ms(150)}>
        <div className="slide-two-head">Church count</div>
        <Dots n={5} from={400} tone="white" step={160} />
        <div className="slide-two-sub"><Count to={5} delay={400} label=" votes · 1 per church" /></div>
      </div>
      <div className="slide-two-plus" style={{ visibility: step >= 1 ? 'visible' : 'hidden' }}>and</div>
      {step >= 1 ? (
        <div className="slide-box" style={ms(150)}>
          <div className="slide-two-head">Weighted count</div>
          <span className="slide-chips">
            {Array.from({ length: TOTAL_VOTES }, (_, k) => <i key={k} className={k < TOTAL_PV ? 'gold' : 'dollar'} style={ms(400 + k * 110)} />)}
          </span>
          <div className="slide-two-sub"><Count to={TOTAL_VOTES} delay={400} label=" votes · 1 to 6 per church" /></div>
        </div>
      ) : <div />}
      {step >= 2 && <div className="slide-need" style={ms(150)}>To pass: a majority of <b>both</b></div>}
    </div>
  );
}

/** An example that plays when it appears: who votes Yes, each count fills, then the verdict. */
function Example({ yes, label }) {
  const yesC = FIVE.filter((c) => yes.includes(c.short));
  const churchYes = yesC.length;
  const weightYes = yesC.reduce((s, c) => s + c.votes, 0);
  const cPass = churchYes * 2 > FIVE.length;
  const wPass = weightYes * 2 > TOTAL_VOTES;
  const t = { who: 400, church: 1700, churchLabel: 2500, weighted: 3300, weightedLabel: 4100, stamp: 5100 };
  return (
    <div className="slide-example" style={ms(0)}>
      <div className="slide-example-head">{label}</div>
      <div className="slide-example-who">
        {FIVE.map((c, i) => <span key={c.short} className={yes.includes(c.short) ? 'yes' : 'no'} style={ms(t.who + i * 160)}>{c.short}</span>)}
      </div>
      <div className="slide-mini">
        <span>Church count</span>
        <div className="slide-mini-bar"><i className={cPass ? 'pass' : 'fail'} style={{ width: `${(churchYes / FIVE.length) * 100}%`, ...ms(t.church) }} /><em /></div>
        <b className={cPass ? 'pass' : 'fail'} style={ms(t.churchLabel)}>{churchYes} of 5 · {cPass ? 'Yes' : 'No'}</b>
      </div>
      <div className="slide-mini">
        <span>Weighted</span>
        <div className="slide-mini-bar"><i className={wPass ? 'pass' : 'fail'} style={{ width: `${(weightYes / TOTAL_VOTES) * 100}%`, ...ms(t.weighted) }} /><em /></div>
        <b className={wPass ? 'pass' : 'fail'} style={ms(t.weightedLabel)}>{weightYes} of {TOTAL_VOTES} · {wPass ? 'Yes' : 'No'}</b>
      </div>
      <div className="slide-stamp" style={ms(t.stamp)}>Fails</div>
    </div>
  );
}

function VizWhyBoth({ step }) {
  return (
    <div className="slide-examples">
      {step >= 1 && <Example yes={['Emmanuel', 'Covenant', 'Hope']} label="Three churches at lower commitment levels vote Yes" />}
      {step >= 2 && <Example yes={['Harbor', 'Grace']} label="Two churches at higher commitment levels vote Yes" />}
    </div>
  );
}

/** A double pass: three very different churches together make a majority of both counts.
 *  The churches keep their usual order; gold boxes mark the two large ones and Grace,
 *  joined by a bracket underneath. */
const PASS_YES = ['Emmanuel', 'Covenant', 'Grace'];
function VizDoublePass({ step }) {
  const yes = (c) => PASS_YES.includes(c.short);
  const churchYes = FIVE.filter(yes).length;
  const weightYes = FIVE.filter(yes).reduce((t, c) => t + c.votes, 0);
  const cell = (c, weighted) => (
    <div className={`dp-church${yes(c) ? ' yes' : ''}`} key={c.short}>
      <span className="dp-dots">
        {Array.from({ length: weighted ? c.votes : 1 }, (_, k) => <i key={k} style={ms(200 + k * 120)} />)}
      </span>
      <span className="dp-name">{c.short}</span>
    </div>
  );
  const row = (weighted) => (
    <div className="dp-row split">
      <div className="dp-group on two">{FIVE.slice(0, 2).map((c) => cell(c, weighted))}</div>
      {FIVE.slice(2, 4).map((c) => cell(c, weighted))}
      <div className="dp-group on one">{cell(FIVE[4], weighted)}</div>
    </div>
  );
  return (
    <div className="slide-example dp">
      <div className="slide-example-who">
        {FIVE.map((c, i) => <span key={c.short} className={yes(c) ? 'yes' : 'no'} style={ms(300 + i * 160)}>{c.short}</span>)}
      </div>
      {step >= 1 && (
        <div className="dp-count" style={ms(100)}>
          <div className="dp-head"><span>Church count</span><b className="pass" style={ms(1200)}>{churchYes} of 5 · Yes</b></div>
          {row(false)}
        </div>
      )}
      {step >= 2 && (
        <div className="dp-count" style={ms(100)}>
          <div className="dp-head"><span>Weighted count</span><b className="pass" style={ms(1600)}>{weightYes} of {TOTAL_VOTES} · Yes</b></div>
          {row(true)}
        </div>
      )}
      {step >= 3 && <div className="slide-stamp pass" style={ms(300)}>Passes</div>}
    </div>
  );
}

function VizTry() {
  return (
    <div className="slide-try">
      <Church size={Math.round(churchPx(FIVE[4].budget) * 1.4)} delay={200} />
      <Dots n={4} from={700} step={180} />
    </div>
  );
}

const INTRO = [
  {
    title: 'How should churches decide together?',
    steps: [['ACME is a fellowship of churches of every size.'], ['Here are five of them, drawn to the size of their budgets.'], ['When they vote together, how should the votes be counted?']],
    viz: (step) => <VizChurches step={step} />,
  },
  {
    title: 'One church, one vote',
    steps: [
      ['The simplest answer: every church gets one vote, large or small.'],
      ['That presses every church down to the same size…'],
      ['…and counts it the same, however much of its budget it gives to the shared work.'],
    ],
    viz: (step) => <VizOneVote step={step} />,
  },
  {
    title: 'Who gives the most?',
    steps: [
      ['Counted in dollars, the large churches give the most.'],
      ['But every church gives out of its own budget.', { t: 'Measured against what each church has, the order turns over: the smallest church gives the largest share.', delay: 4400 }],
    ],
    viz: (step) => <VizGivers step={step} />,
  },
  {
    title: 'Percentage votes follow commitment',
    steps: [
      ['Under Double Majority Voting, each church gets 1 to 4 percentage votes, set by the share of its budget it gives.'],
      ['Size has nothing to do with it. Grace, the smallest church, has the most.'],
    ],
    viz: (step) => <VizWeights step={step} />,
    carry: true, // opens on the last slide's bars
  },
  {
    title: 'Dollar votes count the size of the gift',
    steps: [
      ['Each church can also earn up to 2 dollar votes for the size of its gift.'],
      ['A gift of at least the median gift of all member churches, $10,000, earns 1. Grace and Hope fall just short.'],
      ['A gift of three times the median, $30,000, earns 2. Only Emmanuel gives that much.'],
    ],
    viz: (step) => <VizDollars step={step} />,
  },
  {
    title: 'Weighted votes',
    steps: [
      ['A church\u2019s weighted votes are its percentage votes plus its dollar votes: from 1 to 6.'],
      ['Commitment counts most, up to 4 votes; the size of the gift adds at most 2. Grace, the smallest church, still ties for the most.'],
    ],
    viz: (step) => <VizTotal step={step} />,
  },
  {
    title: 'Every decision is counted twice',
    steps: [['Once with one vote per church…'], ['…and once with the weighted votes.'], ['To pass, a decision needs a majority in both counts.']],
    viz: (step) => <VizBoth step={step} />,
  },
  {
    title: 'Why both?',
    steps: [
      ['Either count alone can be unfair.'],
      ['Counting churches alone, churches at lower commitment levels can outvote churches at higher levels.'],
      ['Counting weight alone, a few churches at higher commitment levels can outvote everyone else.'],
      ['Together, neither group can decide for the other.'],
    ],
    viz: (step) => <VizWhyBoth step={step} />,
  },
  {
    title: 'Passing both',
    steps: [
      ['Now three very different churches vote Yes: the two largest, and the smallest.'],
      ['Together they make a majority of the church count: 3 of 5.'],
      [`And together they make a majority of the weighted count: ${FIVE.filter((c) => PASS_YES.includes(c.short)).reduce((t, c) => t + c.votes, 0)} of ${TOTAL_VOTES}.`],
      ['Large and small, at the lowest commitment level and the highest, they agree. It wins both counts, so it passes.'],
    ],
    viz: (step) => <VizDoublePass step={step} />,
  },
  {
    title: 'Now try it',
    steps: [['Next, you will be the delegate for Grace, the small church that gives 4.5%, at a National Business Meeting. Five ballots, each showing a different side of Double Majority Voting.']],
    viz: () => <VizTry />,
  },
];

// ---------------------------------------------------------------------------
// Closing slides
// ---------------------------------------------------------------------------

const LESSONS = [
  ['When churches agree, both counts agree.', 'The budget passed easily.'],
  ['Large gifts add a little weight, not control.', 'The three largest churches wanted the office. Their gifts earned dollar votes, but each gives under 2% of its budget, so each had 1 percentage vote. The office lost both counts.'],
  ['Churches at lower commitment levels cannot outvote churches at higher levels.', 'Counting churches alone, the ad campaign would have passed. The weighted count stopped it.'],
  ['Churches at higher commitment levels cannot overrule everyone else.', 'Counting weight alone, the conference money would have gone to missions. The church count stopped it.'],
];

function VizLessons({ step }) {
  return (
    <div className="slide-list">
      {LESSONS.slice(0, step + 1).map(([a, b]) => (
        <div className="slide-list-item" key={a} style={ms(100)}>
          <span className="slide-list-check">✓</span>
          <span><b>{a}</b> {b}</span>
        </div>
      ))}
    </div>
  );
}

function VizBig({ step }) {
  return (
    <div className="slide-vs">
      {[FIVE[0], FIVE[4]].slice(0, step + 1).map((c) => (
        <div className="slide-vs-side" key={c.short} style={ms(100)}>
          <div className="slide-vs-top">
            <Church size={churchPx(c.budget)} delay={100} />
            <div>
              <b>{c.short}</b>
              <span className="slide-two-sub">{money(c.budget)} budget · gives {dollars(c.gives)}, {c.pct.toFixed(1)}%</span>
            </div>
          </div>
          <WeightDots pv={c.pv} dv={c.dv} from={700} step={220} />
        </div>
      ))}
    </div>
  );
}

function VizGauge({ step }) {
  return (
    <div className={`slide-gauge stepwise${step >= 1 ? ' climb' : ''}`}>
      <div className="slide-gauge-track">
        {BANDS.map(([l, v], i) => (
          <span key={l} className={i === 0 || step >= 1 ? 'lit' : ''} style={{ transitionDelay: step >= 1 ? td(i * 1100) : '0ms' }}><b>{v}</b>{l}</span>
        ))}
        <i className="slide-gauge-dot" />
      </div>
    </div>
  );
}

/**
 * All five churches climb to 4% (step 1): their percentage votes rise to 4, and as
 * their gifts grow, so do their dollar votes (the median gift of all 17 churches
 * rises to $10,800). Step 2: the percentage votes, now equal, flash together; the
 * dollar votes are the only difference left, and each church's total appears.
 */
const DV_AT_4 = { Emmanuel: 2, Covenant: 2, Hope: 1, Harbor: 1, Grace: 0 };
function VizEveryone({ step }) {
  const climb = useTimeline([400, 2000, 3600, 4800], step === 1 ? 'climb' : 'x', step === 1);
  const settle = useTimeline([1600, 3000], step === 2 ? 'settle' : 'y', step === 2);
  const level = step === 0 ? 0 : step === 1 ? Math.min(climb, 3) : 3; // climbing stages 0..3
  const grown = (step === 1 && climb >= 4) || step >= 2; // dollar votes follow the bigger gifts
  const flashing = step === 2 && settle < 1;
  const totals = step === 2 && settle >= 2;
  const pctAt = (c) => { const top = Math.max(4, c.pct); return c.pct + ((top - c.pct) * level) / 3; };
  const pvAt = (c) => { const p = pctAt(c); return p < 2 ? 1 : p < 3 ? 2 : p < 4 ? 3 : 4; };
  const dvAt = (c) => (grown ? DV_AT_4[c.short] : c.dv);
  return (
    <div className={`slide-everyone${flashing ? ' flash' : ''}${settle >= 1 && step === 2 ? ' dpulse' : ''}`}>
      {FIVE.map((c) => (
        <div className="slide-every-row" key={c.short}>
          <b>{c.short}</b>
          <span className="slide-weight-pct">{`${pctAt(c).toFixed(1)}%`}</span>
          <span className="slide-chips steady">
            {[0, 1, 2, 3].map((k) => <i key={k} className={k < pvAt(c) ? 'gold' : 'off'} />)}
            <span className="every-gap" />
            {[0, 1].map((k) => <i key={`d${k}`} className={k < dvAt(c) ? 'dollar' : 'off'} />)}
          </span>
          <span className={`every-total${totals ? ' on' : ''}`}>{4 + DV_AT_4[c.short]}</span>
        </div>
      ))}
    </div>
  );
}

function VizFinal({ step }) {
  return (
    <div className="slide-final">
      <Dots n={5} from={200} tone="white" step={160} />
      {step >= 1 && <span className="slide-two-plus" style={ms(100)}>+</span>}
      {step >= 1 && (
        <span className="slide-chips">
          {Array.from({ length: TOTAL_VOTES }, (_, k) => <i key={k} className={k < TOTAL_PV ? 'gold' : 'dollar'} style={ms(300 + k * 90)} />)}
        </span>
      )}
    </div>
  );
}

const OUTRO = [
  {
    title: 'What you saw',
    steps: LESSONS.map((_, i) => (i === 0 ? ['Five ballots, four lessons.'] : [])),
    viz: (step) => <VizLessons step={step} />,
  },
  {
    title: 'Big does not mean powerful',
    steps: [
      ['Emmanuel\u2019s budget is twelve times Grace\u2019s. Its gift is four times as large, which earns 2 dollar votes, but it is only 1.5% of its budget: 1 percentage vote. 3 in all.'],
      ['Grace gives 4.5% of its budget: 4 percentage votes, and no dollar votes. 4 in all.'],
    ],
    viz: (step) => <VizBig step={step} />,
  },
  {
    title: 'Commitment is a choice',
    steps: [['Any church, of any size, can earn more weight.'], ['As a church gives a larger share of its budget, it moves up, one percentage vote at a time, to 4.']],
    viz: (step) => <VizGauge step={step} />,
  },
  {
    title: 'Double Majority Voting',
    steps: [['Every church has a voice.'], ['Commitment has weight.'], ['The more churches share in the work, the closer the two counts come to one.', { t: 'A decision needs both.', delay: 1800 }]],
    viz: (step) => <VizFinal step={step} />,
  },
  {
    title: 'If every church gave 4%',
    steps: [
      ['Here are the five churches as they are.'],
      ['Now every church gives a larger share of its budget, until each gives 4% and has 4 percentage votes. Their larger gifts earn more dollar votes too.'],
      ['The percentage votes are now equal. Only the dollar votes differ, by at most 2, so the weighted count comes closer to one church, one vote.'],
    ],
    viz: (step) => <VizEveryone step={step} />,
  },
];

// ---------------------------------------------------------------------------
// The slideshow
// ---------------------------------------------------------------------------

function ReplayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8.3" />
      <path d="M3 3v5.3h5.3" />
    </svg>
  );
}

/** All of a slide's sentences, laid out from the start so nothing moves when one
 *  appears. Sentences for later steps are invisible until their step; the current
 *  step's sentences fade in (some after a delay). */
function Captions({ steps, step }) {
  return (
    <p className="slides-text">
      {steps.map((parts, k) => parts.map((part, j) => {
        const text = typeof part === 'string' ? part : part.t;
        const delay = typeof part === 'string' ? 0 : part.delay;
        const cls = k < step ? 'old' : k === step ? 'new' : 'future';
        return (
          <span key={`${k}-${j}`} className={`slides-cap ${cls}`} style={k === step ? ms(150 + delay) : undefined}>
            {text}{' '}
          </span>
        );
      }))}
    </p>
  );
}

// The sentence for a step appears first; its animation starts this long after
// (at once for a step with no sentence).
const LEAD = 2600;

function Slideshow({ slides, lastLabel, onDone, onSkip }) {
  const [i, setI] = useState(0);
  const [step, setStep] = useState(0);
  const [replay, setReplay] = useState(0); // bumping this restarts the slide from its first step
  const [vizStep, setVizStep] = useState(-1); // the step the animation is showing; trails `step` by LEAD
  const [settled, setSettled] = useState(false); // this step's sentence and animation have finished
  const bodyRef = React.useRef(null);
  const instant = React.useRef(false); // stepping back shows the earlier state at once
  useEffect(() => {
    if (instant.current) { instant.current = false; setVizStep(step); return undefined; }
    // A step with no sentence has nothing to read first, so its animation starts at once.
    const wordless = (slides[i].steps[step] || []).length === 0;
    if (wordless) { setVizStep(step); return undefined; }
    const t = setTimeout(() => setVizStep(step), LEAD);
    return () => clearTimeout(t);
  }, [step, i, replay]);
  // Watch for the step to finish: its animation has started, no timer is pending, and
  // nothing on the slide is still moving. Then wait a moment and let Next pulse.
  useEffect(() => {
    setSettled(false);
    if (vizStep !== step) return undefined;
    let quietSince = 0;
    const t = setInterval(() => {
      const el = bodyRef.current;
      const moving = performance.now() < busy.until || (el && el.getAnimations
        ? el.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity)
        : false);
      if (moving) { quietSince = 0; return; }
      if (!quietSince) quietSince = performance.now();
      else if (performance.now() - quietSince > 700) { setSettled(true); clearInterval(t); }
    }, 250);
    return () => clearInterval(t);
  }, [vizStep, step, i, replay]);
  const s = slides[i];
  const lastStep = step >= s.steps.length - 1;
  const lastSlide = i === slides.length - 1;
  const next = () => {
    busy.until = 0; // timers from the step being left no longer count
    if (!lastStep) setStep(step + 1);
    else if (!lastSlide) { setI(i + 1); setStep(0); setVizStep(-1); }
    else onDone();
  };
  const back = () => {
    busy.until = 0;
    instant.current = true;
    if (step > 0) setStep(step - 1);
    else if (i > 0) { setI(i - 1); setStep(slides[i - 1].steps.length - 1); }
  };
  return (
    <div className="slides">
      <div className="slides-top">
        <Logo />
        <span className="slides-top-right">
          <FullscreenButton className="on-dark" />
          {onSkip && !lastSlide && <button className="slides-skip" onClick={onSkip}>Skip</button>}
        </span>
      </div>
      <div className="slides-stage">
      <div className="slides-body" key={`${i}-${replay}`} ref={bodyRef}>
        <h1 className="slides-title">{s.title}</h1>
        <Captions steps={s.steps} step={step} />
        <div className={`slides-viz${s.carry ? ' carry' : ''}`}>{(vizStep >= 0 || s.carry) && s.viz(Math.min(vizStep, s.steps.length - 1))}</div>
      </div>
      {/* outside the scrolling area, so it never moves */}
      <button className="slides-replay-btn" onClick={() => { busy.until = 0; setStep(0); setVizStep(-1); setReplay(replay + 1); }} aria-label="Replay this slide" title="Replay">
        <ReplayIcon />
      </button>
      </div>
      <div className="slides-bottom">
        <button className="slides-back" onClick={back} style={{ visibility: i > 0 || step > 0 ? 'visible' : 'hidden' }}>Back</button>
        <div className="slides-dots">{slides.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
        <button className={`btn gold slides-next${settled ? ' ready' : ''}`} onClick={next}>{lastSlide && lastStep ? lastLabel : 'Next'}</button>
      </div>
    </div>
  );
}

export function Intro() {
  const nav = useNav();
  const go = () => nav.replace('delegateSignIn');
  return <Slideshow slides={INTRO} lastLabel="Start" onDone={go} onSkip={go} />;
}

export function Outro() {
  const nav = useNav();
  const done = async () => {
    await api.resetDemo({ mode: 'path' });
    await api.signOut();
    nav.reset('start');
  };
  return <Slideshow slides={OUTRO} lastLabel="Done" onDone={done} />;
}
