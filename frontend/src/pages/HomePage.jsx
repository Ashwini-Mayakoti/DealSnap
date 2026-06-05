import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Container, Grid, Button, Chip, CircularProgress, Tabs, Tab,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchBar from '../components/common/SearchBar';
import ProductCard from '../components/common/ProductCard';
import api from '../services/api';

const QUICK_SEARCHES = [
  'iPhone 16', 'Samsung Galaxy S25', 'MacBook Air', 'Sony WH-1000XM5',
  'PS5', 'iPad Pro', 'Dyson V15', 'Samsung OLED TV',
];

const CATEGORY_ICONS = {
  mobiles: '📱', laptops: '💻', appliances: '🏠',
  fashion: '👗', audio: '🎧', cameras: '📷',
};

export default function HomePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const { data } = await api.get('/search/trending');
        setCategories(data.categories || []);
      } catch (err) {
        console.error('Failed to load trending products');
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  const activeCategory = categories[activeTab];

  return (
    <Box sx={{ minHeight: '100vh' }}>
      {/* Hero Section */}
      <Box
        sx={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          pt: 8,
        }}
      >
        {/* Background elements */}
        <Box sx={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(255,184,0,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <Box sx={{
          position: 'absolute', bottom: '10%', right: '-5%',
          width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(255,107,53,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <Container maxWidth="md" sx={{ position: 'relative', textAlign: 'center', py: 8 }}>
          {/* Eyebrow */}
          <Box className="fade-up" sx={{ mb: 3 }}>
            <Chip
              icon={<TrendingUpIcon sx={{ fontSize: '14px !important', color: '#FFB800 !important' }} />}
              label="Compare prices across all platforms"
              sx={{
                background: 'rgba(255,184,0,0.1)',
                border: '1px solid rgba(255,184,0,0.2)',
                color: '#FFB800',
                fontFamily: '"DM Sans", sans-serif',
                fontSize: '0.8rem',
                letterSpacing: '0.02em',
              }}
            />
          </Box>

          {/* Main headline */}
          <Typography
            variant="h1"
            className="fade-up-delay-1"
            sx={{
              fontSize: { xs: '2.8rem', sm: '4rem', md: '5.5rem' },
              lineHeight: 1.05,
              letterSpacing: '-0.04em',
              mb: 2,
            }}
          >
            Find the{' '}
            <Box component="span" sx={{
              background: 'linear-gradient(135deg, #FFB800 0%, #FF6B35 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              best deal
            </Box>
            <br />instantly.
          </Typography>

          <Typography
            variant="h6"
            className="fade-up-delay-2"
            sx={{
              color: 'text.secondary',
              fontWeight: 300,
              fontSize: { xs: '1rem', md: '1.15rem' },
              mb: 5,
              maxWidth: 480,
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            Compare prices across Amazon, Flipkart, Apple, and 100+ sellers — all in one search.
          </Typography>

          {/* Search bar */}
          <Box className="fade-up-delay-3" sx={{ maxWidth: 600, mx: 'auto', mb: 3 }}>
            <SearchBar large autoFocus />
          </Box>

          {/* Quick searches */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
            {QUICK_SEARCHES.map((q) => (
              <Chip
                key={q}
                label={q}
                onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                size="small"
                sx={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'text.secondary',
                  cursor: 'pointer',
                  fontFamily: '"DM Sans", sans-serif',
                  fontSize: '0.78rem',
                  transition: 'all 0.2s',
                  '&:hover': {
                    background: 'rgba(255,184,0,0.1)',
                    borderColor: 'rgba(255,184,0,0.3)',
                    color: '#FFB800',
                  },
                }}
              />
            ))}
          </Box>
        </Container>

        {/* Scroll indicator */}
        <Box sx={{
          position: 'absolute', bottom: 30, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5,
          opacity: 0.4,
        }}>
          <Typography variant="caption" sx={{ fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Scroll
          </Typography>
          <Box sx={{
            width: 1, height: 40,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.3), transparent)',
          }} />
        </Box>
      </Box>

      {/* Trending Products Section */}
      <Box sx={{ py: 8, background: 'rgba(255,255,255,0.01)', borderTop: '1px solid var(--border)' }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                Trending Now
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Popular products across top categories
              </Typography>
            </Box>
          </Box>

          {/* Category tabs */}
          {categories.length > 0 && (
            <>
              <Tabs
                value={activeTab}
                onChange={(_, v) => setActiveTab(v)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  mb: 4,
                  '& .MuiTabs-indicator': { background: 'linear-gradient(135deg, #FFB800, #FF6B35)', height: 2 },
                  '& .MuiTab-root': {
                    color: 'text.secondary',
                    fontFamily: '"Syne", sans-serif',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    textTransform: 'none',
                    minWidth: 'auto',
                    px: 2,
                    py: 1,
                    '&.Mui-selected': { color: '#FFB800' },
                  },
                  '& .MuiTabs-flexContainer': { gap: 0 },
                }}
              >
                {categories.map((cat) => (
                  <Tab
                    key={cat.id}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <span>{CATEGORY_ICONS[cat.id] || '🛍️'}</span>
                        <span>{cat.label}</span>
                      </Box>
                    }
                  />
                ))}
              </Tabs>

              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress sx={{ color: '#FFB800' }} />
                </Box>
              ) : activeCategory?.products?.length > 0 ? (
                <>
                  <Grid container spacing={2}>
                    {activeCategory.products.map((product) => (
                      <Grid item xs={6} sm={4} md={3} lg={2} key={product.productId}>
                        <ProductCard product={product} compact />
                      </Grid>
                    ))}
                  </Grid>
                  <Box sx={{ textAlign: 'center', mt: 4 }}>
                    <Button
                      variant="outlined"
                      endIcon={<ArrowForwardIcon />}
                      onClick={() => navigate(`/search?q=${encodeURIComponent(activeCategory.query)}`)}
                      sx={{
                        borderColor: 'rgba(255,184,0,0.3)',
                        color: '#FFB800',
                        '&:hover': { borderColor: '#FFB800', background: 'rgba(255,184,0,0.06)' },
                      }}
                    >
                      View All {activeCategory.label}
                    </Button>
                  </Box>
                </>
              ) : (
                <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 8 }}>
                  No products found for this category.
                </Typography>
              )}
            </>
          )}

          {!loading && categories.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
              <Typography>Start searching to discover great deals!</Typography>
            </Box>
          )}
        </Container>
      </Box>

      {/* Stats bar */}
      <Box sx={{
        py: 6,
        borderTop: '1px solid var(--border)',
        background: 'linear-gradient(135deg, rgba(255,184,0,0.03) 0%, rgba(255,107,53,0.03) 100%)',
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center">
            {[
              { value: '100+', label: 'Sellers tracked' },
              { value: '₹0', label: 'Cost to compare' },
              { value: 'Real-time', label: 'Price updates' },
              { value: '∞', label: 'Products searchable' },
            ].map((stat) => (
              <Grid item xs={6} md={3} key={stat.label} sx={{ textAlign: 'center' }}>
                <Typography sx={{
                  fontFamily: '"Syne", sans-serif',
                  fontWeight: 800,
                  fontSize: '2rem',
                  background: 'linear-gradient(135deg, #FFB800, #FF6B35)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {stat.label}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}
