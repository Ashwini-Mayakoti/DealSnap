import React from 'react';
import { Box, Grid } from '@mui/material';

function SkeletonCard() {
  return (
    <Box
      sx={{
        borderRadius: 2,
        border: '1px solid rgba(255,255,255,0.05)',
        background: 'var(--bg-card)',
        overflow: 'hidden',
        p: 2,
      }}
    >
      {/* Image area */}
      <Box
        className="skeleton"
        sx={{ aspectRatio: '1/1', borderRadius: 1.5, mb: 1.5 }}
      />
      {/* Source line */}
      <Box className="skeleton" sx={{ height: 10, width: '40%', borderRadius: 1, mb: 1 }} />
      {/* Title lines */}
      <Box className="skeleton" sx={{ height: 12, width: '90%', borderRadius: 1, mb: 0.75 }} />
      <Box className="skeleton" sx={{ height: 12, width: '65%', borderRadius: 1, mb: 1.5 }} />
      {/* Rating */}
      <Box className="skeleton" sx={{ height: 10, width: '55%', borderRadius: 1, mb: 1 }} />
      {/* Price */}
      <Box className="skeleton" sx={{ height: 20, width: '45%', borderRadius: 1, mb: 1 }} />
      {/* Delivery */}
      <Box className="skeleton" sx={{ height: 10, width: '60%', borderRadius: 1 }} />
    </Box>
  );
}

export default function ProductGridSkeleton({ count = 10 }) {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid item xs={6} sm={4} md={3} lg={2.4} key={i}>
          <SkeletonCard />
        </Grid>
      ))}
    </Grid>
  );
}

export function ProductDetailSkeleton() {
  return (
    <Grid container spacing={4}>
      {/* Left */}
      <Grid item xs={12} md={5} lg={4}>
        <Box className="skeleton" sx={{ aspectRatio: '1/1', borderRadius: 3, mb: 2 }} />
        <Box sx={{ display: 'flex', gap: 1 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Box key={i} className="skeleton" sx={{ width: 56, height: 56, borderRadius: 1.5, flexShrink: 0 }} />
          ))}
        </Box>
      </Grid>
      {/* Right */}
      <Grid item xs={12} md={7} lg={8}>
        <Box className="skeleton" sx={{ height: 14, width: '20%', borderRadius: 1, mb: 1 }} />
        <Box className="skeleton" sx={{ height: 32, width: '85%', borderRadius: 1, mb: 1 }} />
        <Box className="skeleton" sx={{ height: 32, width: '60%', borderRadius: 1, mb: 2 }} />
        <Box className="skeleton" sx={{ height: 16, width: '40%', borderRadius: 1, mb: 1 }} />
        <Box className="skeleton" sx={{ height: 16, width: '30%', borderRadius: 1, mb: 3 }} />
        {/* Store cards */}
        {Array.from({ length: 4 }).map((_, i) => (
          <Box
            key={i}
            className="skeleton"
            sx={{ height: 100, borderRadius: 2, mb: 1.5 }}
          />
        ))}
      </Grid>
    </Grid>
  );
}
