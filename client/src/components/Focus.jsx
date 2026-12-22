import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

const PRESETS = [15, 25, 45, 60];
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Focus({ onProgress, goGarden }) {
  const [sessions, setSessions] = useState([]);
  const [name, setName] = useState('');
  const [mins, setMins] = useState(25);
  const [error, setError] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [reward, setReward] = useState(null);
  const endAt = useRef(0);
  const saveTimer = useRef(null);

  const active = sessions.find((s) => s.id === activeId);
  const total = (active?.duration_min || 0) * 60;
  const progress = total ? 1 - remaining / total : 0;

  const load = () => api.sessions().then(setSessions).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  // Timer: compare against a fixed end time so tab throttling doesn't cause drift.
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const left = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) finish();
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running]); // eslint-disable-line

  useEffect(() => { document.title = running ? `${fmt(remaining)} · Little Groove` : 'Little Groove · study, grow, repeat'; }, [running, remaining]);

  async function finish() {
    setRunning(false);
    try {
      const res = await api.completeSession(activeId);
      setReward(res.plant);
      setActiveId(null);
      await load(); onProgress();
    } catch (e) { setError(e.message); }
  }

  function select(s) {
    if (running) return;
    setActiveId(s.id); setRemaining(s.duration_min * 60);
  }
  function start() { endAt.current = Date.now() + remaining * 1000; setRunning(true); }
  function pause() { setRunning(false); }
  function reset() { setRunning(false); setRemaining(total); }

  async function add(e) {
    e.preventDefault(); setError('');
    try {
      const s = await api.addSession({ name, duration_min: Number(mins) });
      setSessions((prev) => [s, ...prev]); setName('');
      if (!activeId) select(s);
    } catch (err) { setError(err.message); }
  }

  async function remove(id) {
    if (id === activeId) { setRunning(false); setActiveId(null); }
    await api.deleteSession(id); load();
  }

  function editNotes(value) {
    setSessions((prev) => prev.map((s) => (s.id === activeId ? { ...s, notes: value } : s)));
    clearTimeout(saveTimer.current);
    const id = activeId;
    saveTimer.current = setTimeout(() => api.updateSession(id, { notes: value }).catch(() => {}), 600);
  }

  const stage = progress < 0.01 ? '🌰' : progress < 0.4 ? '🌱' : progress < 0.8 ? '🌿' : '🪴';
  const planned = sessions.filter((s) => s.status === 'planned');
  const done = sessions.filter((s) => s.status === 'completed');

  return (
    <main className="grid">
      <section className="card timer-card" aria-label="Timer">
        <div className="pot" aria-hidden style={{ '--p': progress }}>
          <span className="plant" style={{ transform: `scale(${0.7 + progress * 0.9})` }}>{active ? stage : '🌰'}</span>
          <span className="soil" />
        </div>
        <p className="clock" role="timer" aria-live="off">{active ? fmt(remaining) : '--:--'}</p>
        <p className="sub">{active ? active.name : 'Pick a session from your list to begin'}</p>
        <div className="progress" aria-hidden><i style={{ width: `${progress * 100}%` }} /></div>
        <div className="controls">
          {!running
            ? <button className="btn primary" disabled={!active || remaining === 0} onClick={start}>{progress > 0 ? 'Resume' : 'Start focus'}</button>
            : <button className="btn" onClick={pause}>Pause</button>}
          <button className="btn ghost" disabled={!active || (!running && progress === 0)} onClick={reset}>Reset</button>
        </div>
      </section>

      <section className="card list-card" aria-label="Session checklist">
        <h2>Today’s sessions</h2>
        <form className="add" onSubmit={add}>
          <input placeholder="What will you study?" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
          <div className="chips" role="group" aria-label="Duration in minutes">
            {PRESETS.map((p) => (
              <button type="button" key={p} className={Number(mins) === p ? 'chip on' : 'chip'} onClick={() => setMins(p)}>{p}m</button>
            ))}
            <input className="custom" type="number" min="1" max="240" value={mins} onChange={(e) => setMins(e.target.value)} aria-label="Custom minutes" />
          </div>
          <button className="btn primary">Add session</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}

        {planned.length === 0 && done.length === 0 && <p className="empty">Nothing planned yet. Add your first session above.</p>}
        <ul className="sessions">
          {planned.map((s) => (
            <li key={s.id} className={s.id === activeId ? 'sel' : ''}>
              <button className="pick" onClick={() => select(s)} disabled={running && s.id !== activeId}>
                <span className="box" aria-hidden />
                <span className="name">{s.name}</span>
                <span className="dur">{s.duration_min} min</span>
              </button>
              <button className="x" aria-label={`Delete ${s.name}`} onClick={() => remove(s.id)}>×</button>
            </li>
          ))}
          {done.map((s) => (
            <li key={s.id} className="done">
              <span className="box ticked" aria-hidden>✓</span>
              <span className="name">{s.name}</span>
              <span className="dur">{s.duration_min} min</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card notes-card" aria-label="Notes">
        <h2>Notes</h2>
        {active ? (
          <textarea value={active.notes} onChange={(e) => editNotes(e.target.value)}
            placeholder={`Jot down anything from “${active.name}”. It saves automatically.`} />
        ) : (
          <p className="empty">Select a session to write notes for it.</p>
        )}
        {done.some((s) => s.notes) && (
          <details>
            <summary>Notes from finished sessions</summary>
            {done.filter((s) => s.notes).map((s) => <article key={s.id}><h3>{s.name}</h3><p>{s.notes}</p></article>)}
          </details>
        )}
      </section>

      {reward && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="New plant">
          <div className={`card reward ${reward.rarity}`}>
            <p className="big-emoji">{reward.emoji}</p>
            <h2>{reward.name} planted</h2>
            <p className="sub">A {reward.rarity} plant joined your garden.</p>
            <div className="controls">
              <button className="btn primary" onClick={() => { setReward(null); goGarden(); }}>See my garden</button>
              <button className="btn ghost" onClick={() => setReward(null)}>Keep studying</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
