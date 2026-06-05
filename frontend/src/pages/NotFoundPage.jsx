import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import SearchIcon from '@mui/icons-material/Search';

export default function NotFoundPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 2,
        p: 4,
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(255,184,0,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <Typography
        sx={{
          fontFamily: '"Syne", sans-serif',
          fontWeight: 800,
          fontSize: { xs: '6rem', md: '10rem' },
          lineHeight: 1,
          background: 'linear-gradient(135deg, rgba(255,184,0,0.15), rgba(255,107,53,0.1))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.04em',
          userSelect: 'none',
        }}
      >
        404
      </Typography>

      <Typography
        variant="h5"
        sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, mt: -2 }}
      >
        Page not found
      </Typography>

      <Typography
        sx={{
          color: 'text.secondary',
          fontSize: '0.9rem',
          maxWidth: 360,
          lineHeight: 1.6,
        }}
      >
        The page you're looking for doesn't exist or has been moved.
      </Typography>

      <Box sx={{ display: 'flex', gap: 1.5, mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button
          variant="contained"
          component={Link}
          to="/"
          startIcon={<HomeIcon />}
          sx={{ fontFamily: '"Syne", sans-serif' }}
        >
          Go Home
        </Button>
        <Button
          variant="outlined"
          component={Link}
          to="/search"
          startIcon={<SearchIcon />}
          sx={{
            borderColor: 'rgba(255,255,255,0.15)',
            color: 'text.secondary',
            fontFamily: '"Syne", sans-serif',
            '&:hover': { borderColor: '#FFB800', color: '#FFB800' },
          }}
        >
          Search Products
        </Button>
      </Box>
    </Box>
  );
}
