import React, { useMemo, useState } from 'react';
import { DEFAULT_SETTINGS, buildPlan } from './planEngine';

const DEFAULT_CHIPS = {
  target: '4:08',
  days: '5',
  peak: '67 km',
  long: '32 km',
  mp: '5:53 /km',
};

const phaseOrder = ['overview', 'base', 'build', 'peak', 'taper', 'paces'];

function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.round(totalMinutes % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function formatSliderTime(minutes) {
  return formatDuration(minutes);
}

function statCard(label, value, note) {
  return (
    <div className="stat-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      <p className="stat-note">{note}</p>
    </div>
  );
}

function ControlSlider({ label, value, min, max, step, onChange, metaLeft, metaRight, hint, readout, inputId }) {
  return (
    <div className="slider-card">
      <div className="slider-label-row">
        <p className="slider-label">{label}</p>
        <div className="slider-value">{readout}</div>
      </div>
      <input id={inputId} type="range" min={min} max={max} step={step} value={value} onChange={onChange} />
      <div className="slider-meta">
        <span>{metaLeft}</span>
        <span>{metaRight}</span>
      </div>
      <p className="slider-hint">{hint}</p>
    </div>
  );
}

export default function App() {
  const [draftSettings, setDraftSettings] = useState(DEFAULT_SETTINGS);
  const [activeSettings, setActiveSettings] = useState(DEFAULT_SETTINGS);
  const [plan, setPlan] = useState(() => buildPlan(DEFAULT_SETTINGS));
  const [status, setStatus] = useState('Plan is up to date');
  const [activeTab, setActiveTab] = useState('overview');

  const draftChanged = useMemo(() => (
    draftSettings.targetMinutes !== activeSettings.targetMinutes ||
    draftSettings.daysPerWeek !== activeSettings.daysPerWeek ||
    draftSettings.baseVolume !== activeSettings.baseVolume
  ), [draftSettings, activeSettings]);

  async function handleApply() {
    const nextPlan = buildPlan(draftSettings);
    setPlan(nextPlan);
    setActiveSettings(nextPlan.settings);
    setStatus('Plan recalibrated');
  }

  function handleReset() {
    const nextPlan = buildPlan(DEFAULT_SETTINGS);
    setDraftSettings(DEFAULT_SETTINGS);
    setActiveSettings(DEFAULT_SETTINGS);
    setPlan(nextPlan);
    setStatus('Plan is up to date');
  }

  const targetPace = plan?.pace?.marathon ?? DEFAULT_CHIPS.mp;
  const targetText = plan?.pace?.target ?? DEFAULT_CHIPS.target;
  const peakWeek = plan?.peakWeek?.totalKm ? `${plan.peakWeek.totalKm} km` : DEFAULT_CHIPS.peak;
  const longestRun = plan?.longestRun?.longKm ? `${plan.longestRun.longKm} km` : DEFAULT_CHIPS.long;
  const daysLabel = `${activeSettings.daysPerWeek}`;
  const weeks = plan?.weeks ?? [];

  const sectionIntro = plan
    ? {
        base: `${plan.phaseSummaries[0]?.desc ?? ''} This version uses ${plan.settings.daysPerWeek} run days per week and starts from ${plan.settings.baseVolume} km.`,
        build: `${plan.phaseSummaries[1]?.desc ?? ''} The current target finish time is ${plan.pace.target}, which sets marathon pace at ${plan.pace.marathon}.`,
        peak: `${plan.phaseSummaries[2]?.desc ?? ''} Week ${plan.peakWeek.wk} is the peak at ${plan.peakWeek.totalKm} km.`,
        taper: `${plan.phaseSummaries[3]?.desc ?? ''} Volume drops after peak week while the key pace touches remain in place.`,
      }
    : {};

  const paceZones = plan
    ? [
        { name: 'Easy (E)', pace: plan.pace.easy, desc: 'Conversational. Most of your runs.' },
        { name: 'Marathon Pace (MP)', pace: plan.pace.marathon, desc: 'Race-day goal pace. Feels controlled.' },
        { name: 'Tempo (T)', pace: plan.pace.tempo, desc: 'Comfortably hard. Lactate threshold.' },
        { name: 'Long Run (LR)', pace: plan.pace.longRun, desc: 'Slower than easy. Time on feet.' },
      ]
    : [];

  return (
    <div className="plan-wrap">
      <div className="plan-header">
        <div className="hero-top">
          <p className="eyebrow">Personal training plan</p>
          <h1>19-week marathon training plan</h1>
          <p>Use the sliders to adjust target finish time, run frequency, and starting volume, then confirm to rebuild the plan around the new inputs.</p>
        </div>

        <div className="hero-chips">
          <span className="hero-chip"><strong id="chip-target">{targetText}</strong> target</span>
          <span className="hero-chip"><strong id="chip-days">{daysLabel}</strong> run days</span>
          <span className="hero-chip"><strong id="chip-peak">{peakWeek}</strong> peak week</span>
          <span className="hero-chip"><strong id="chip-long">{longestRun}</strong> longest run</span>
          <span className="hero-chip"><strong id="chip-mp">{targetPace}</strong> MP</span>
        </div>

        <div className="hero-stats">
          {plan
            ? [
                statCard('Target finish', formatDuration(plan.settings.targetMinutes), `Marathon pace ${plan.pace.marathon}.`),
                statCard('Peak week', `${plan.peakWeek.totalKm} km`, `Week ${plan.peakWeek.wk} is the highest load.`),
                statCard('Longest run', `${plan.longestRun.longKm} km`, 'The longest long run in this version.'),
                statCard('Run days', `${plan.settings.daysPerWeek}`, 'Days per week in the current structure.'),
              ]
            : [
                statCard('Target finish', '4:08', 'Marathon pace preview.'),
                statCard('Peak week', '67 km', 'Current default version.'),
                statCard('Longest run', '32 km', 'Current default version.'),
                statCard('Run days', '5', 'Current default version.'),
              ]}
        </div>
      </div>

      <div className="control-panel">
        <div className="control-head">
          <div>
            <p className="control-title">Recalibrate plan inputs</p>
            <p className="control-subtitle">Adjust the draft values below, then confirm to rebuild the entire plan around the new target.</p>
          </div>
          <div className="control-status" id="control-status">{status}</div>
        </div>

        <div className="slider-grid">
          <ControlSlider
            label="Target finish time"
            value={draftSettings.targetMinutes}
            min={225}
            max={300}
            step={1}
            onChange={(event) => setDraftSettings((current) => ({ ...current, targetMinutes: Number(event.target.value) }))}
            metaLeft="3:45"
            metaRight="5:00"
            hint="This drives marathon pace, tempo pace, and the overall workload distribution."
            readout={formatSliderTime(draftSettings.targetMinutes)}
            inputId="target-slider"
          />

          <ControlSlider
            label="Days per week"
            value={draftSettings.daysPerWeek}
            min={2}
            max={7}
            step={1}
            onChange={(event) => setDraftSettings((current) => ({ ...current, daysPerWeek: Number(event.target.value) }))}
            metaLeft="2 days"
            metaRight="7 days"
            hint="More days spread the load thinner; fewer days make each session slightly fuller."
            readout={`${draftSettings.daysPerWeek}`}
            inputId="days-slider"
          />

          <ControlSlider
            label="Base weekly volume"
            value={draftSettings.baseVolume}
            min={20}
            max={50}
            step={1}
            onChange={(event) => setDraftSettings((current) => ({ ...current, baseVolume: Number(event.target.value) }))}
            metaLeft="20 km"
            metaRight="50 km"
            hint="This is the starting point the rest of the 19-week progression is built from."
            readout={`${draftSettings.baseVolume} km`}
            inputId="base-slider"
          />
        </div>

        <div className="control-actions">
          <button className="action-btn" type="button" onClick={handleReset}>Reset</button>
          <button className="action-btn primary" type="button" onClick={handleApply} disabled={!draftChanged}>
            Apply and rebuild plan
          </button>
        </div>
      </div>

      <div className="tabs" id="phase-tabs">
        {phaseOrder.map((phase) => (
          <button
            key={phase}
            className={`tab-btn ${activeTab === phase ? 'active' : ''}`}
            onClick={() => setActiveTab(phase)}
          >
            {phase === 'overview'
              ? 'Overview'
              : phase === 'base'
                ? 'Phase 1 — Base (wks 1–5)'
                : phase === 'build'
                  ? 'Phase 2 — Build (wks 6–11)'
                  : phase === 'peak'
                    ? 'Phase 3 — Peak (wks 12–15)'
                    : phase === 'taper'
                      ? 'Phase 4 — Taper (wks 16–19)'
                      : 'Pace zones'}
          </button>
        ))}
      </div>

      <div className="panel-shell">
        {activeTab === 'overview' && (
          <div className="panel-card">
            <p className="section-title">Key principles</p>
            <div className="key-principles">
              <div className="kp"><i className="ti ti-trending-up" aria-hidden="true"></i><div className="kp-title">80/20 intensity split</div><div className="kp-body">80% of runs at easy/conversational pace. Only 20% at tempo or faster.</div></div>
              <div className="kp"><i className="ti ti-calendar" aria-hidden="true"></i><div className="kp-title">10% mileage rule</div><div className="kp-body">Weekly volume never jumps more than 10% except after scheduled cutback weeks.</div></div>
              <div className="kp"><i className="ti ti-refresh" aria-hidden="true"></i><div className="kp-title">Cutback weeks</div><div className="kp-body">Every 3–4 weeks, volume drops ~20% for recovery and adaptation.</div></div>
              <div className="kp"><i className="ti ti-moon" aria-hidden="true"></i><div className="kp-title">Sleep & recovery</div><div className="kp-body">Sleep is your primary adaptation tool. Prioritize 7–9 hrs given your schedule.</div></div>
              <div className="kp"><i className="ti ti-droplet" aria-hidden="true"></i><div className="kp-title">Nutrition timing</div><div className="kp-body">Practice race-day fueling on all long runs over 22 km.</div></div>
            </div>

            <p className="subsection-title">Weekly volume progression</p>
            <div className="table-shell">
              <table className="week-table">
                <thead>
                  <tr><th>Week</th><th>Phase</th><th>Kilometres</th><th>Key workout</th></tr>
                </thead>
                <tbody>
                  {(weeks || []).map((week) => {
                    const pct = Math.round((week.totalKm / (plan?.peakWeek?.totalKm || 1)) * 100);
                    return (
                      <tr key={week.wk}>
                        <td className="wk-num">{week.wk}</td>
                        <td>{week.phaseLabel}{week.cut ? <span className="badge badge-recovery">cutback</span> : null}{week.peak ? <span className="badge badge-peak">peak</span> : null}{week.race ? <span className="badge badge-race">race!</span> : null}</td>
                        <td>
                          <span className="km-pill">{week.totalKm} km</span>
                          <div className="mileage-bar"><div className="mileage-fill" style={{ width: `${pct}%` }} /></div>
                        </td>
                        <td style={{ color: 'var(--muted)' }}>{week.keyWorkout}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'base' && renderPhaseCard('base', sectionIntro.base, weeks.filter((week) => week.phaseKey === 'base'))}
        {activeTab === 'build' && renderPhaseCard('build', sectionIntro.build, weeks.filter((week) => week.phaseKey === 'build'))}
        {activeTab === 'peak' && renderPhaseCard('peak', sectionIntro.peak, weeks.filter((week) => week.phaseKey === 'peak'))}
        {activeTab === 'taper' && renderPhaseCard('taper', sectionIntro.taper, weeks.filter((week) => week.phaseKey === 'taper'))}
        {activeTab === 'paces' && renderPacePanel(plan, paceZones)}
      </div>
    </div>
  );
}

function renderPhaseCard(phaseKey, intro, rows) {
  return (
    <div className="panel-card">
      <p className="phase-label">Phase {phaseKey === 'base' ? '1' : phaseKey === 'build' ? '2' : phaseKey === 'peak' ? '3' : '4'} · {phaseKey === 'base' ? 'Base building' : phaseKey === 'build' ? 'Build' : phaseKey === 'peak' ? 'Peak' : 'Taper'} · {phaseKey === 'base' ? 'Weeks 1–5' : phaseKey === 'build' ? 'Weeks 6–11' : phaseKey === 'peak' ? 'Weeks 12–15' : 'Weeks 16–19'}</p>
      <p className="phase-intro">{intro}</p>
      <div className="table-shell">
        <table className="week-table">
          <thead>
            <tr>
              <th style={{ width: 36 }}>Wk</th>
              <th>Mon</th>
              <th>Tue</th>
              <th>Wed</th>
              <th>Thu</th>
              <th>Fri</th>
              <th>Sat (long)</th>
              <th>Sun</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((week) => (
              <tr key={week.wk} style={week.cut ? { background: 'rgba(212, 141, 74, 0.08)' } : week.peak ? { background: 'rgba(125, 115, 225, 0.1)' } : week.race ? { background: 'rgba(212, 92, 74, 0.1)' } : undefined}>
                <td className="wk-num">{week.wk}{week.cut ? <span className="badge badge-recovery">cutback</span> : null}{week.peak ? <span className="badge badge-peak">peak</span> : null}{week.race ? <span className="badge badge-race">race!</span> : null}</td>
                <td>{week.sessions.mon}</td>
                <td>{week.sessions.tue}</td>
                <td>{week.sessions.wed}</td>
                <td>{week.sessions.thu}</td>
                <td>{week.sessions.fri}</td>
                <td>{week.sessions.sat}</td>
                <td>{week.sessions.sun}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="note-box">
        {phaseKey === 'base'
          ? 'Easy pace is the foundation of this phase. If you finish a run feeling like you could have gone further, that is the point.'
          : phaseKey === 'build'
            ? 'Tempo runs should feel comfortably hard. Marathon-pace kilometres should feel almost too easy at first.'
            : phaseKey === 'peak'
              ? 'Week 14 long run is the most important training run. Fuel exactly as you plan to on race day.'
              : 'Race week: no new workouts. Short shakeout runs only. Trust the training and keep the legs fresh.'}
      </div>
    </div>
  );
}

function renderPacePanel(plan, paceZones) {
  if (!plan) {
    return <div className="panel-card">Loading pace zones...</div>;
  }

  return (
    <div className="panel-card">
      <p className="section-title">Training pace zones</p>
      <p className="phase-intro">Based on target finish of {plan.pace.target} and marathon pace of {plan.pace.marathon}. Adjust the sliders and apply again if you want a different structure.</p>

      <div className="pace-zone">
        {paceZones.map((zone) => (
          <div className="pz" key={zone.name}>
            <div className="pz-name">{zone.name}</div>
            <div className="pz-pace">{zone.pace}</div>
            <div className="pz-desc">{zone.desc}</div>
          </div>
        ))}
      </div>

      <p className="subsection-title">Typical weekly structure</p>
      <div className="table-shell">
        <table className="week-table">
          <thead>
            <tr><th>Day</th><th>Session</th><th>Notes</th></tr>
          </thead>
          <tbody>
            {plan.settings.daysPerWeek === 4 ? (
              <>
                <tr><td>Monday</td><td>Rest</td><td>Full rest or mobility work</td></tr>
                <tr><td>Tuesday</td><td>Easy run</td><td>Aerobic work, keep it relaxed</td></tr>
                <tr><td>Wednesday</td><td>Rest</td><td>Absorb the previous run</td></tr>
                <tr><td>Thursday</td><td>Quality workout</td><td>Tempo or marathon-pace work</td></tr>
                <tr><td>Friday</td><td>Easy run</td><td>Shake out the legs</td></tr>
                <tr><td>Saturday</td><td>Long run</td><td>Core of the week</td></tr>
                <tr><td>Sunday</td><td>Rest</td><td>Walk or stretch</td></tr>
              </>
            ) : plan.settings.daysPerWeek === 6 ? (
              <>
                <tr><td>Monday</td><td>Recovery run</td><td>Short, controlled, and very easy</td></tr>
                <tr><td>Tuesday</td><td>Easy run</td><td>Aerobic support day</td></tr>
                <tr><td>Wednesday</td><td>Quality workout</td><td>Tempo or marathon-pace work</td></tr>
                <tr><td>Thursday</td><td>Easy run</td><td>Recovery effort</td></tr>
                <tr><td>Friday</td><td>Easy run</td><td>Pre-long-run prep</td></tr>
                <tr><td>Saturday</td><td>Long run</td><td>Core of the week</td></tr>
                <tr><td>Sunday</td><td>Rest</td><td>Full recovery</td></tr>
              </>
            ) : (
              <>
                <tr><td>Monday</td><td>Rest</td><td>Full rest after Saturday long run</td></tr>
                <tr><td>Tuesday</td><td>Easy run</td><td>Shake out the legs</td></tr>
                <tr><td>Wednesday</td><td>Quality workout</td><td>Tempo or marathon-pace kilometres</td></tr>
                <tr><td>Thursday</td><td>Easy run</td><td>Recovery effort</td></tr>
                <tr><td>Friday</td><td>Easy run</td><td>Pre-long-run prep, keep it easy</td></tr>
                <tr><td>Saturday</td><td>Long run</td><td>Core of the week</td></tr>
                <tr><td>Sunday</td><td>Rest</td><td>Active recovery or walk</td></tr>
              </>
            )}
          </tbody>
        </table>
      </div>

      <p className="subsection-title">Fueling on long runs</p>
      <div className="table-shell">
        <table className="week-table">
          <thead>
            <tr><th>Run length</th><th>Fuel strategy</th></tr>
          </thead>
          <tbody>
            <tr><td>Under 16 km</td><td>Water only, no gel needed</td></tr>
            <tr><td>16–22 km</td><td>1 gel at km 12–13, water at all stops</td></tr>
            <tr><td>22–29 km</td><td>Gel every 45 min from km 10 onward</td></tr>
            <tr><td>29–{Math.max(32, plan.longestRun.longKm)} km</td><td>Gel every 40–45 min, electrolytes, practice race-day plan exactly</td></tr>
          </tbody>
        </table>
      </div>

      <div className="note-box">Peak long run in this version: {plan.longestRun.longKm} km. Never try a new gel, shoe, or clothing item on race day.</div>
    </div>
  );
}
