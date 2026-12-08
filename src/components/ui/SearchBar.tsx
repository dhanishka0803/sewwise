import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Users, ShoppingBag, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';

interface SearchResult {
  type: 'customer' | 'order';
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

const SearchBar: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (debouncedQuery.length >= 2) performSearch(debouncedQuery);
    else setResults([]);
  }, [debouncedQuery]);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); inputRef.current?.focus(); }
      if (e.key === 'Escape') { setIsOpen(false); setQuery(''); }
    };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, []);

  const performSearch = async (q: string) => {
    setIsLoading(true);
    try {
      const [cRes, oRes] = await Promise.all([
        api.get('/customers', { params: { search: q, limit: 3 } }),
        api.get('/orders', { params: { search: q, limit: 3 } }),
      ]);
      const out: SearchResult[] = [];
      if (cRes.data.success) {
        cRes.data.data.forEach((c: { id: string; name: string; phone: string }) =>
          out.push({ type: 'customer', id: c.id, title: c.name, subtitle: c.phone, href: `/customers/${c.id}` })
        );
      }
      if (oRes.data.success) {
        oRes.data.data.forEach((o: { id: string; orderId: string; garmentType: string; customer?: { name: string }; status: string }) =>
          out.push({ type: 'order', id: o.id, title: o.orderId, subtitle: `${o.garmentType} · ${o.customer?.name ?? ''} · ${o.status}`, href: `/orders/${o.id}` })
        );
      }
      setResults(out);
      setIsOpen(true);
    } catch { /* silent */ }
    finally { setIsLoading(false); }
  };

  const clear = () => { setQuery(''); setResults([]); setIsOpen(false); };

  const handleFocus = () => {
    if (query.length >= 2) setIsOpen(true);
  };

  return (
    <div ref={wrapperRef} className="relative hidden sm:block">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ width: 14, height: 14, color: 'var(--muted)' }} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={handleFocus}
          placeholder="Search…  Ctrl+K"
          aria-label="Global search"
          className="pl-8 pr-7 py-1.5 text-sm rounded-lg w-52 lg:w-60"
          style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--line)', color: 'var(--ink)', outline: 'none' }}
        />
        {query && (
          <button onClick={clear} className="absolute right-2 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }}>
            {isLoading ? <Loader2 style={{ width: 14, height: 14 }} className="animate-spin" /> : <X style={{ width: 14, height: 14 }} />}
          </button>
        )}
      </div>

      {isOpen && (
        <div
          className="absolute top-full left-0 mt-1.5 w-72 z-50 overflow-hidden animate-fade-in rounded-xl"
          style={{ background: 'var(--surface)', border: '1px solid var(--line)', boxShadow: 'none' }}
        >
          {results.length === 0 && query.length >= 2 && !isLoading ? (
            <p className="px-4 py-6 text-sm text-center" style={{ color: 'var(--muted)' }}>No results for "{query}"</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-4 text-xs" style={{ color: 'var(--muted)' }}>Type at least 2 characters…</p>
          ) : (
            <>
              {(['customer', 'order'] as const).map(type => {
                const group = results.filter(r => r.type === type);
                if (!group.length) return null;
                return (
                  <div key={type}>
                    <p className="px-3 pt-3 pb-1" style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {type === 'customer' ? 'Customers' : 'Orders'}
                    </p>
                    {group.map(r => (
                      <Link
                        key={r.id}
                        to={r.href}
                        onClick={clear}
                        className="flex items-center gap-2.5 px-3 py-2.5 transition-colors"
                        style={{ textDecoration: 'none', color: 'inherit' }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg)')}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <span className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: 'var(--bg)', color: 'var(--brand)' }}>
                          {r.type === 'customer' ? <Users style={{ width: 12, height: 12 }} /> : <ShoppingBag style={{ width: 12, height: 12 }} />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate" style={{ color: 'var(--ink)' }}>{r.title}</p>
                          <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>{r.subtitle}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
