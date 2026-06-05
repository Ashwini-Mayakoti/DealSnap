import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, InputBase, IconButton, Paper } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';

export default function SearchBar({ compact = false, large = false, autoFocus = false }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  // Keep input in sync when URL changes (e.g. clicking a suggested search)
  useEffect(() => {
    const urlQuery = searchParams.get('q') || '';
    setQuery(urlQuery);
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const handleClear = () => {
    setQuery('');
  };

  return (
    <Box component="form" onSubmit={handleSearch} sx={{ width: '100%' }}>
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          alignItems: 'center',
          background: compact
            ? 'rgba(255,255,255,0.06)'
            : large
            ? 'rgba(255,255,255,0.04)'
            : 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: large ? 3 : 2,
          px: compact ? 1.5 : 2,
          py: compact ? 0.25 : large ? 1 : 0.5,
          transition: 'all 0.2s ease',
          '&:focus-within': {
            border: '1px solid rgba(255,184,0,0.5)',
            background: compact
              ? 'rgba(255,255,255,0.08)'
              : 'rgba(255,255,255,0.06)',
            boxShadow: '0 0 0 3px rgba(255,184,0,0.08)',
          },
        }}
      >
        <InputBase
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={large ? 'Search for iPhone, laptop, fridge...' : 'Search products...'}
          autoFocus={autoFocus}
          inputProps={{ 'aria-label': 'search products' }}
          sx={{
            flex: 1,
            color: 'text.primary',
            fontSize: compact ? '0.875rem' : large ? '1.1rem' : '0.95rem',
            fontFamily: '"DM Sans", sans-serif',
            '& input::placeholder': { color: 'rgba(255,255,255,0.3)', opacity: 1 },
          }}
        />

        {/* Clear button - shown when there's text */}
        {query && !large && (
          <IconButton
            size="small"
            onClick={handleClear}
            sx={{
              color: 'rgba(255,255,255,0.2)',
              p: 0.25,
              mr: 0.25,
              '&:hover': { color: 'rgba(255,255,255,0.5)' },
            }}
          >
            <CloseIcon sx={{ fontSize: 14 }} />
          </IconButton>
        )}

        <IconButton
          type="submit"
          size={compact ? 'small' : 'medium'}
          aria-label="search"
          sx={{
            color: query ? '#FFB800' : 'text.secondary',
            transition: 'color 0.2s',
            '&:hover': { color: '#FFB800', background: 'rgba(255,184,0,0.1)' },
          }}
        >
          <SearchIcon fontSize={large ? 'medium' : 'small'} />
        </IconButton>
      </Paper>
    </Box>
  );
}
