import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box, Container, Grid, Typography,
  FormControl, Select, MenuItem, Slider, Button, Chip,
  Collapse, Alert,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import CloseIcon from '@mui/icons-material/Close';
import ProductCard from '../components/common/ProductCard';
import ProductGridSkeleton from '../components/common/Skeletons';
import { useSearch } from '../hooks/useSearch';

const SORT_OPTIONS = [
  { value: '', label: 'Relevance' },
  { value: '1', label: 'Price: Low to High' },
  { value: '2', label: 'Price: High to Low' },
];

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const { products, loading, error, searchInfo, search } = useSearch();

  const [sortBy, setSortBy] = useState('');
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [appliedPriceRange, setAppliedPriceRange] = useState([0, 200000]);
  const [showFilters, setShowFilters] = useState(false);

  // `search` is memoised with useCallback and has no deps, so it's stable.
  // ESLint exhaustive-deps wants it listed — safe to include.
  useEffect(() => {
    if (!query) return;
    search({ query, sortBy, minPrice: appliedPriceRange[0], maxPrice: appliedPriceRange[1] });
  }, [query, sortBy, appliedPriceRange, search]);

  const handleApplyFilters = () => { setAppliedPriceRange(priceRange); setShowFilters(false); };
  const handleClearFilters = () => { setSortBy(''); setPriceRange([0, 200000]); setAppliedPriceRange([0, 200000]); };

  const hasActiveFilters = sortBy !== '' || appliedPriceRange[0] > 0 || appliedPriceRange[1] < 200000;

  return (
    <Box sx={{ minHeight: '100vh', pt: 10, pb: 8 }}>
      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
            {query ? <>Results for <Box component="span" sx={{ color: '#FFB800' }}>"{query}"</Box></> : 'Search Results'}
          </Typography>
          {!loading && searchInfo && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {searchInfo.shopping_results_state}{products.length > 0 && ` · ${products.length} products`}
            </Typography>
          )}
        </Box>

        {/* Toolbar */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, pb: 3, borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <Button
            startIcon={<TuneIcon />}
            onClick={() => setShowFilters((v) => !v)}
            variant={showFilters ? 'contained' : 'outlined'}
            size="small"
            sx={{ borderColor: 'rgba(255,255,255,0.15)', color: showFilters ? '#0a0a0f' : 'text.secondary', fontFamily: '"Syne", sans-serif', fontSize: '0.8rem', '&:hover': { borderColor: '#FFB800' } }}
          >
            Filters
          </Button>
          <FormControl size="small" sx={{ minWidth: 170 }}>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              displayEmpty
              sx={{ fontSize: '0.85rem', fontFamily: '"DM Sans", sans-serif', background: 'rgba(255,255,255,0.04)', borderRadius: 2, '& .MuiOutlinedInput-notchedOutline': { border: '1px solid rgba(255,255,255,0.1)' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,184,0,0.4)' }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#FFB800' }, '& .MuiSelect-icon': { color: 'text.secondary' } }}
            >
              {SORT_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: '0.85rem', fontFamily: '"DM Sans", sans-serif' }}>
                  {opt.value === '' ? <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>Sort by</Typography> : opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {hasActiveFilters && (
            <Button startIcon={<CloseIcon sx={{ fontSize: '14px !important' }} />} onClick={handleClearFilters} size="small" sx={{ color: 'text.secondary', fontSize: '0.78rem', '&:hover': { color: '#EF4444' } }}>
              Clear filters
            </Button>
          )}
          {appliedPriceRange[0] > 0 && (
            <Chip label={`Min: ₹${appliedPriceRange[0].toLocaleString('en-IN')}`} size="small" onDelete={() => setAppliedPriceRange([0, appliedPriceRange[1]])} sx={{ background: 'rgba(255,184,0,0.1)', color: '#FFB800', border: '1px solid rgba(255,184,0,0.25)', fontSize: '0.72rem' }} />
          )}
          {appliedPriceRange[1] < 200000 && (
            <Chip label={`Max: ₹${appliedPriceRange[1].toLocaleString('en-IN')}`} size="small" onDelete={() => setAppliedPriceRange([appliedPriceRange[0], 200000])} sx={{ background: 'rgba(255,184,0,0.1)', color: '#FFB800', border: '1px solid rgba(255,184,0,0.25)', fontSize: '0.72rem' }} />
          )}
          {sortBy && (
            <Chip label={SORT_OPTIONS.find((o) => o.value === sortBy)?.label} size="small" onDelete={() => setSortBy('')} sx={{ background: 'rgba(255,184,0,0.1)', color: '#FFB800', border: '1px solid rgba(255,184,0,0.25)', fontSize: '0.72rem' }} />
          )}
        </Box>

        {/* Price filter panel */}
        <Collapse in={showFilters}>
          <Box sx={{ mb: 3, p: 3, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 2 }}>
            <Typography variant="subtitle2" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 600, mb: 2 }}>Price Range (₹)</Typography>
            <Box sx={{ px: 1 }}>
              <Slider
                value={priceRange}
                onChange={(_, val) => setPriceRange(val)}
                min={0} max={200000} step={500}
                valueLabelDisplay="auto"
                valueLabelFormat={(v) => `₹${v.toLocaleString('en-IN')}`}
                sx={{
                  color: '#FFB800',
                  '& .MuiSlider-thumb': { background: '#FFB800', width: 18, height: 18, '&:hover': { boxShadow: '0 0 0 8px rgba(255,184,0,0.15)' } },
                  '& .MuiSlider-track': { background: 'linear-gradient(90deg,#FFB800,#FF6B35)', border: 'none' },
                  '& .MuiSlider-rail': { background: 'rgba(255,255,255,0.08)' },
                  '& .MuiSlider-valueLabel': { background: '#14141f', border: '1px solid rgba(255,184,0,0.3)', fontSize: '0.72rem' },
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>₹{priceRange[0].toLocaleString('en-IN')}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>₹{priceRange[1].toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 2.5 }}>
              <Button variant="contained" size="small" onClick={handleApplyFilters} sx={{ fontFamily: '"Syne", sans-serif', fontSize: '0.8rem', px: 3 }}>Apply</Button>
              <Button variant="text" size="small" onClick={() => setShowFilters(false)} sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>Cancel</Button>
            </Box>
          </Box>
        </Collapse>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#EF4444', '& .MuiAlert-icon': { color: '#EF4444' } }}>
            {error}
          </Alert>
        )}

        {/* Skeleton */}
        {loading && <ProductGridSkeleton count={12} />}

        {/* Grid */}
        {!loading && products.length > 0 && (
          <Grid container spacing={2}>
            {products.map((product) => (
              <Grid item xs={6} sm={4} md={3} lg={2.4} key={`${product.productId}-${product.position}`}>
                <ProductCard product={product} />
              </Grid>
            ))}
          </Grid>
        )}

        {/* Empty */}
        {!loading && !error && products.length === 0 && query && (
          <Box sx={{ textAlign: 'center', py: 14 }}>
            <Typography sx={{ fontSize: '4rem', mb: 2 }}>🔍</Typography>
            <Typography variant="h6" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, mb: 1 }}>No results found</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', maxWidth: 360, mx: 'auto' }}>
              Try a different search term, broaden your price range, or remove filters.
            </Typography>
            {hasActiveFilters && (
              <Button variant="outlined" onClick={handleClearFilters} sx={{ mt: 3, borderColor: 'rgba(255,184,0,0.3)', color: '#FFB800', '&:hover': { borderColor: '#FFB800' } }}>
                Clear Filters
              </Button>
            )}
          </Box>
        )}

        {!loading && !query && (
          <Box sx={{ textAlign: 'center', py: 14 }}>
            <Typography sx={{ fontSize: '3.5rem', mb: 2 }}>🛍️</Typography>
            <Typography variant="h6" sx={{ fontFamily: '"Syne", sans-serif', mb: 1 }}>Start your search</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>Use the search bar above to find the best prices.</Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
}
