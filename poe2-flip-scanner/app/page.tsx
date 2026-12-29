'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownUp, ChevronDown, ExternalLink, RefreshCw, Search, TrendingUp, Zap } from 'lucide-react';

type Market = {
  league?: string;
  market_id?: string;
  market_pair?: string[];
  volume_traded?: Record<string, number>;
  lowest_stock?: Record<string, number>;
  highest_stock?: Record<string, number>;
  lowest_ratio?: Record<string, number>;
  highest_ratio?: Record<string, number>;
};
type PageData = { next_change_id?: number; markets?: Market[]; error?: string };

const nice = (s: string) => {
  const tail = s.split('/').pop() || s;
  return tail.replace(/^Currency/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
};
const n = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? v : Number(v || 0);
const format = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 3 });
function pairInfo(m: Market) {
  const pair = m.market_pair || (m.market_id || '').split('|');
  const a = pair[0] || 'Unknown';
  const b = pair[1] || 'Unknown';
  const lo = m.lowest_ratio || {};
  const hi = m.highest_ratio || {};
  const keys = [...new Set([...Object.keys(lo), ...Object.keys(hi)])];
  const low = keys.reduce((sum, k) => sum + n(lo[k]), 0);
  const high = keys.reduce((sum, k) => sum + n(hi[k]), 0);
  const volume = Object.values(m.volume_traded || {}).reduce((sum, v) => sum + n(v), 0);
  const spread = high > 0 ? Math.max(0, (high - low) / high * 100) : 0;
  return { a, b, low, high, volume, spread, key: m.market_id || `${a}|${b}` };
}

export default function Home() {
  const [pages, setPages] = useState<PageData[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [league, setLeague] = useState('all');
  const [query, setQuery] = useState('');
  const [minVolume, setMinVolume] = useState('0');
  const [sort, setSort] = useState('spread');
  const load = useCallback(async (next?: string | null) => {
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/markets' + (next ? `?cursor=${encodeURIComponent(next)}` : ''));
      const data: PageData = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load exchange history.');
      setPages(prev => next ? [...prev, data] : [data]);
      setCursor(data.next_change_id ? String(data.next_change_id) : null);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unknown error'); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { load(null); }, [load]);

  const rows = useMemo(() => pages.flatMap(p => (p.markets || []).map(m => ({ ...m, ...pairInfo(m) })))
    .filter(m => league === 'all' || m.league === league)
    .filter(m => `${nice(m.a)} ${nice(m.b)} ${m.league || ''}`.toLowerCase().includes(query.toLowerCase()))
    .filter(m => m.volume >= Number(minVolume || 0))
    .sort((a,b) => sort === 'volume' ? b.volume-a.volume : sort === 'high' ? b.high-a.high : b.spread-a.spread), [pages, league, query, minVolume, sort]);

  const leagues = useMemo(() => [...new Set(pages.flatMap(p => (p.markets || []).map(m => m.league).filter(Boolean) as string[]))].sort(), [pages]);
  const totalVolume = rows.reduce((s,r) => s+r.volume,0);
  const best = rows[0];

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Zap size={19}/></span><span>WRAECLAST<span className="brand-muted">FLIPS</span></span></a>
      <div className="top-actions"><span className="live-dot"></span><span>GGG OFFICIAL HISTORY</span><button className="icon-btn" onClick={() => load(null)} title="Refresh"><RefreshCw size={16}/></button></div>
    </header>
    <section className="hero">
      <div className="eyebrow"><span className="eyebrow-line"></span> PATH OF EXILE 2 / MARKET INTELLIGENCE</div>
      <h1>Find the <em>spread.</em><br/>Make the flip.</h1>
      <p className="hero-copy">Scan official currency exchange history for wide buy/sell ranges, active markets, and potential arbitrage opportunities.</p>
      <div className="hero-note"><Activity size={15}/> Historical hourly exchange data · Not live orders</div>
    </section>
    <section className="stats">
      <div className="stat"><span>MARKETS LOADED</span><strong>{rows.length.toLocaleString()}</strong><small>Across {leagues.length || '—'} leagues</small></div>
      <div className="stat"><span>OBSERVED VOLUME</span><strong>{format(totalVolume)}</strong><small>Summed reported currency units</small></div>
      <div className="stat"><span>WIDEST OBSERVED SPREAD</span><strong>{best ? `${format(best.spread)}%` : '—'}</strong><small>{best ? `${nice(best.a)} / ${nice(best.b)}` : 'Waiting for data'}</small></div>
    </section>
    <section className="panel">
      <div className="panel-head"><div><div className="section-kicker">EXCHANGE SCANNER</div><h2>Potential flip opportunities</h2></div><span className="count-pill">{rows.length} RESULTS</span></div>
      <div className="filters">
        <label className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search currency or league..."/></label>
        <label className="select-wrap"><span>LEAGUE</span><select value={league} onChange={e=>setLeague(e.target.value)}><option value="all">All leagues</option>{leagues.map(l=><option key={l}>{l}</option>)}</select><ChevronDown size={14}/></label>
        <label className="select-wrap"><span>SORT BY</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="spread">Spread %</option><option value="volume">Volume</option><option value="high">High ratio</option></select><ChevronDown size={14}/></label>
        <label className="select-wrap volume-filter"><span>MIN VOLUME</span><select value={minVolume} onChange={e=>setMinVolume(e.target.value)}><option value="0">Any</option><option value="10">10+</option><option value="50">50+</option><option value="100">100+</option><option value="500">500+</option></select><ChevronDown size={14}/></label>
      </div>
      {error && <div className="error">{error}</div>}
      {busy && pages.length===0 ? <div className="loading"><RefreshCw className="spin" size={22}/> Connecting to GGG market history...</div> :
      <div className="table-wrap"><table><thead><tr><th>MARKET PAIR</th><th>LEAGUE</th><th>LOWEST RATIO</th><th>HIGHEST RATIO</th><th>OBSERVED SPREAD</th><th>VOLUME</th></tr></thead>
      <tbody>{rows.slice(0,100).map((r,i)=><tr key={`${r.key}-${i}`}><td><div className="pair"><span className="coin">{nice(r.a).slice(0,1)}</span><div><b>{nice(r.a)}</b><small>for {nice(r.b)}</small></div></div></td><td><span className="league-tag">{r.league || '—'}</span></td><td className="number">{r.low ? format(r.low) : '—'}</td><td className="number">{r.high ? format(r.high) : '—'}</td><td><span className={`spread ${r.spread>0?'positive':''}`}>{format(r.spread)}%</span></td><td className="number muted">{format(r.volume)}</td></tr>)}</tbody></table>
      {!rows.length && !busy && <div className="empty">No market rows match these filters. Load another history page or adjust your filters.</div>}
      </div>}
      <div className="panel-foot"><span>Showing up to 100 matching markets from {pages.length} hourly page(s).</span><button className="load-btn" disabled={busy || !cursor} onClick={()=>load(cursor)}>{busy ? 'LOADING...' : cursor ? 'LOAD NEXT HOUR' : 'NO MORE PAGES'} <ArrowDownUp size={14}/></button></div>
    </section>
    <footer><div><b>TRADE SMART. STAY SHARP.</b><p>Independent fan-made tool. Not affiliated with Grinding Gear Games.</p></div><a href="https://www.pathofexile.com/developer/docs/reference#currencyexchange" target="_blank" rel="noreferrer">GGG API DOCS <ExternalLink size={13}/></a></footer>
    <div className="disclaimer">Spread is calculated from GGG's reported lowest/highest historical ratios. It is not guaranteed profit, executable pricing, or a recommendation. Account for fees, stock, slippage, and market movement.</div>
  </main>;
}
