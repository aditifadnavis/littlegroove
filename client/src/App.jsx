import { useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api.js';
import Auth from './components/Auth.jsx';
import Focus from './components/Focus.jsx';
import Garden from './components/Garden.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('focus');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!getToken()) return setReady(true);
    api.me().then((d) => setUser(d.user)).catch(() => setToken(null)).finally(() => setReady(true));
  }, []);

  const refreshStats = useCallback(() => api.stats().then(setStats).catch(() => {}), []);
  useEffect(() => { if (user) refreshStats(); }, [user, refreshStats]);

  const logout = () => { setToken(null); setUser(null); setStats(null); };

  if (!ready) return null;
  if (!user) return <Auth onAuth={(d) => { setToken(d.token); setUser(d.user); }} />;

  return (
    <div className="shell">
      <header className="top">
        <h1 className="brand">Little Groove</h1>
        <nav className="tabs" aria-label="Main">
          <button className={tab === 'focus' ? 'on' : ''} onClick={() => setTab('focus')}>Focus</button>
          <button className={tab === 'garden' ? 'on' : ''} onClick={() => setTab('garden')}>My garden</button>
        </nav>
        <div className="who">
          <span>Hi, {user.name.split(' ')[0]}</span>
          <button className="link" onClick={logout}>Log out</button>
        </div>
      </header>

      {stats && (
        <section className="stats" aria-label="Your progress">
          <div><b>{stats.completed}</b> sessions done</div>
          <div><b>{stats.totalMinutes}</b> minutes focused</div>
          <div><b>{stats.streak}</b> day streak</div>
        </section>
      )}

      {tab === 'focus' ? <Focus onProgress={refreshStats} goGarden={() => setTab('garden')} /> : <Garden />}
    </div>
  );
}
