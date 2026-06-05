import { useState, useCallback, useRef, useEffect } from 'react';
import api from '../services/api';

export function useSearch() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchInfo, setSearchInfo] = useState(null);
  const [filters, setFilters] = useState([]);
  const abortRef = useRef(null);
  const mountedRef = useRef(true);

  // Track mount state so we never call setState after unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const search = useCallback(async ({ query, sortBy, minPrice, maxPrice, page = 0 } = {}) => {
    if (!query?.trim()) return;

    // Cancel previous in-flight request
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    if (mountedRef.current) { setLoading(true); setError(''); }

    try {
      const params = { q: query.trim() };
      if (sortBy) params.sort_by = sortBy;
      if (minPrice > 0) params.min_price = minPrice;
      if (maxPrice && maxPrice < 200000) params.max_price = maxPrice;
      if (page > 0) params.page = page;

      const { data } = await api.get('/search', {
        params,
        signal: abortRef.current.signal,
      });

      if (!mountedRef.current) return;
      setProducts(data.products || []);
      setSearchInfo(data.searchInfo || null);
      setFilters(data.filters || []);
    } catch (err) {
      // Axios cancellation or native AbortController signal
      if (
        err.name === 'CanceledError' ||
        err.name === 'AbortError' ||
        err.code === 'ERR_CANCELED'
      ) return;
      if (!mountedRef.current) return;
      const msg = err.response?.data?.message;
      if (err.response?.status === 429) {
        setError('API rate limit reached. Please wait a moment and try again.');
      } else if (err.response?.status >= 500) {
        setError('Server error. Please try again shortly.');
      } else {
        setError(msg || 'Failed to fetch results. Please check your connection.');
      }
      setProducts([]);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setProducts([]);
    setError('');
    setSearchInfo(null);
    setFilters([]);
  }, []);

  return { products, loading, error, searchInfo, filters, search, clear };
}

export function useProductDetail() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetch = useCallback(async (token, moreStores = true) => {
    if (!token) { setError('No product token.'); return; }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/product', {
        params: { token, more_stores: moreStores },
      });
      setProduct(data.product);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load product details.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { product, loading, error, fetch };
}
