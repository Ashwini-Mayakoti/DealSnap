import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Container, Typography, Grid, Divider } from '@mui/material';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(255,255,255,0.01)',
        py: 5,
        mt: 'auto',
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        <Grid container spacing={4} justifyContent="space-between">
          {/* Brand */}
          <Grid item xs={12} md={4}>
            <Typography
              sx={{
                fontFamily: '"Syne", sans-serif',
                fontWeight: 800,
                fontSize: '1.3rem',
                background: 'linear-gradient(135deg, #FFB800, #FF6B35)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
              }}
            >
              DealSnap
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', lineHeight: 1.7, fontSize: '0.85rem', maxWidth: 280 }}
            >
              Compare prices across Amazon, Flipkart, Apple and 100+ sellers instantly.
              Find the best deal every time.
            </Typography>
          </Grid>

          {/* Links */}
          <Grid item xs={6} md={2}>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                fontSize: '0.7rem',
                display: 'block',
                mb: 1.5,
              }}
            >
              Navigate
            </Typography>
            {[
              { label: 'Home', to: '/' },
              { label: 'Wishlist', to: '/wishlist' },
              { label: 'Sign In', to: '/auth' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                style={{ textDecoration: 'none', display: 'block', marginBottom: 8 }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.85rem',
                    transition: 'color 0.2s',
                    '&:hover': { color: '#FFB800' },
                  }}
                >
                  {link.label}
                </Typography>
              </Link>
            ))}
          </Grid>

          {/* Popular searches */}
          <Grid item xs={6} md={3}>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                fontSize: '0.7rem',
                display: 'block',
                mb: 1.5,
              }}
            >
              Popular Searches
            </Typography>
            {['iPhone 17', 'Samsung Galaxy', 'MacBook', 'Sony Headphones', 'Smart TV'].map((q) => (
              <Link
                key={q}
                to={`/search?q=${encodeURIComponent(q)}`}
                style={{ textDecoration: 'none', display: 'block', marginBottom: 8 }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.85rem',
                    transition: 'color 0.2s',
                    '&:hover': { color: '#FFB800' },
                  }}
                >
                  {q}
                </Typography>
              </Link>
            ))}
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', my: 3 }} />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>
            © {new Date().getFullYear()} DealSnap. Prices powered by Google Shopping.
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.72rem' }}>
            Prices may vary. Always verify on seller site before purchase.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
