import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Garden() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.garden().then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return null;
  const found = data.collection.filter((c) => c.discovered).length;

  return (
    <main className="garden-page">
      <section className="card">
        <h2>My garden</h2>
        {data.plants.length === 0
          ? <p className="empty">Your garden is empty. Finish a focus session to plant your first seed.</p>
          : (
            <ul className="lawn">
              {data.plants.map((p) => (
                <li key={p.id} className={p.rarity} title={`${p.name} · ${p.session_name} (${p.duration_min} min)`}>
                  <span>{p.emoji}</span>
                </li>
              ))}
            </ul>
          )}
      </section>

      <section className="card">
        <h2>Collection <small>{found} of {data.collection.length} found</small></h2>
        <ul className="dex">
          {data.collection.map((c) => (
            <li key={c.type} className={`${c.rarity} ${c.discovered ? '' : 'locked'}`}>
              <span className="e">{c.discovered ? c.emoji : '?'}</span>
              <b>{c.discovered ? c.name : 'Not found yet'}</b>
              <em>{c.rarity}</em>
            </li>
          ))}
        </ul>
        <p className="sub">Longer sessions raise your odds of rare and legendary plants.</p>
      </section>
    </main>
  );
}
