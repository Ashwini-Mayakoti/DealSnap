import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

export default function PageLoader({ message = 'Loading...' }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        background: 'var(--bg)',
      }}
    >
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        {/* Outer ring */}
        <CircularProgress
          size={44}
          thickness={2}
          sx={{
            color: 'rgba(255,184,0,0.15)',
            position: 'absolute',
          }}
          variant="determinate"
          value={100}
        />
        {/* Spinning arc */}
        <CircularProgress
          size={44}
          thickness={2}
          sx={{
            color: '#FFB800',
            animationDuration: '900ms',
          }}
        />
      </Box>
      <Typography
        variant="caption"
        sx={{
          color: 'rgba(255,255,255,0.25)',
          fontFamily: '"DM Sans", sans-serif',
          fontSize: '0.78rem',
          letterSpacing: '0.04em',
        }}
      >
        {message}
      </Typography>
    </Box>
  );
}
