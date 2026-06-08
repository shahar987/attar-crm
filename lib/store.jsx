'use client';

import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabaseClient';

export const AppContext = createContext(null);

/* ── Context key → Postgres table name ─────────────────────────
   Column names map 1:1 via camelCase↔snake_case (see helpers below),
   so no per-table field mapping is needed. */
const TABLE_MAP = {
  customers:        'customers',
  products:         'products',
  samples:          'samples',
  categories:       'categories',
  shades:           'shades',
  materialNames:    'material_names',
  customerProducts: 'customer_products',
  customerSamples:  'customer_samples',
  activities:       'activities',
};

const EMPTY_DATA = {
  customers: [], products: [], samples: [], categories: [], shades: [],
  materialNames: [], customerProducts: [], customerSamples: [], activities: [],
};

/* ── camelCase ↔ snake_case helpers ──────────────────────────── */
const toSnake = (s) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
const toCamel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const mapKeys = (obj, fn) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [fn(k), v]));
const rowToCamel = (row) => mapKeys(row, toCamel);
const recordToSnake = (rec) => mapKeys(rec, toSnake);

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(EMPTY_DATA);
  const [nav, setNav] = useState({ page: 'dashboard', subpage: 'list', params: null });

  // Mirror of `data` for side-effect computations without stale closures.
  const dataRef = useRef(data);
  useEffect(() => { dataRef.current = data; }, [data]);

  const isLoggedIn = Boolean(session);
  const currentPage = nav.page;

  /* ── Auth ─────────────────────────────────────────────────── */
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error; // null on success
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setData(EMPTY_DATA);
    setNav({ page: 'dashboard', subpage: 'list', params: null });
  }, []);

  /* ── Initial load (after login) ───────────────────────────── */
  const loadAll = useCallback(async () => {
    setLoading(true);
    const keys = Object.keys(TABLE_MAP);
    const results = await Promise.all(
      keys.map((k) =>
        supabase
          .from(TABLE_MAP[k])
          .select('*')
          // newest-first for the activity feed; stable order elsewhere
          .order('id', { ascending: k !== 'activities' })
      )
    );
    const next = {};
    keys.forEach((k, i) => {
      const { data: rows, error } = results[i];
      if (error) console.error(`[load ${k}]`, error.message);
      next[k] = (rows || []).map(rowToCamel);
    });
    setData(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (session) loadAll();
  }, [session, loadAll]);

  /* ── CRUD helpers (same API the components already use) ───── */
  const addRecord = useCallback(async (key, record) => {
    const table = TABLE_MAP[key];
    const { data: rows, error } = await supabase
      .from(table)
      .insert(recordToSnake(record))
      .select();
    if (error) { console.error(`[add ${key}]`, error.message); return; }
    const row = rowToCamel(rows[0]);
    setData((prev) => ({ ...prev, [key]: [row, ...prev[key]] }));
  }, []);

  const updateRecord = useCallback(async (key, id, updates) => {
    const table = TABLE_MAP[key];
    const { error } = await supabase
      .from(table)
      .update(recordToSnake(updates))
      .eq('id', id);
    if (error) { console.error(`[update ${key}]`, error.message); return; }
    setData((prev) => ({
      ...prev,
      [key]: prev[key].map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
  }, []);

  const deleteRecord = useCallback(async (key, id) => {
    const table = TABLE_MAP[key];
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) { console.error(`[delete ${key}]`, error.message); return; }
    setData((prev) => ({ ...prev, [key]: prev[key].filter((r) => r.id !== id) }));
  }, []);

  // Generic functional update. Used for the customer↔product unlink, which
  // filters rows out — we detect removed rows (by id) and delete them in the DB.
  const updateData = useCallback((key, updater) => {
    const prevArr = dataRef.current[key] || [];
    const next = typeof updater === 'function' ? updater(prevArr) : updater;
    setData((prev) => ({ ...prev, [key]: next }));

    const table = TABLE_MAP[key];
    if (table) {
      const nextIds = new Set(next.map((r) => r.id));
      prevArr
        .filter((r) => r.id != null && !nextIds.has(r.id))
        .forEach((r) => {
          supabase
            .from(table)
            .delete()
            .eq('id', r.id)
            .then(({ error }) => error && console.error(`[unlink ${key}]`, error.message));
        });
    }
  }, []);

  /* ── Navigation ───────────────────────────────────────────── */
  const navigate = useCallback((page, subpage = 'list', params = null) => {
    setNav({ page, subpage, params });
  }, []);

  const ctx = {
    data, loading, authReady,
    isLoggedIn, signIn, signOut,
    addRecord, updateRecord, deleteRecord, updateData,
    nav, navigate, currentPage,
  };

  return <AppContext.Provider value={ctx}>{children}</AppContext.Provider>;
}
