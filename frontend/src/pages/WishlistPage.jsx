import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Container, Grid, Typography, Button, IconButton,
  Card, CardContent, Rating,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SearchIcon from '@mui/icons-material/Search';
import useWishlistStore from '../store/wishlistStore';
import useAuthStore from '../store/authStore';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { items, removeItem, clearWishlist, fetchWishlist } = useWishlistStore();

  // Sync with server on mount in case items changed in another tab
  useEffect(() => {
    if (isAuthenticated) fetchWishlist();
  }, [isAuthenticated, fetchWishlist]);

  if (!isAuthenticated) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', pt: 8 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography sx={{ fontSize: '3.5rem', mb: 2 }}>🔐</Typography>
          <Typography variant="h5" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, mb: 1 }}>
            Sign in to view your wishlist
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 3, fontSize: '0.9rem' }}>
            Save your favourite products and compare prices anytime.
          </Typography>
          <Button variant="contained" component={Link} to="/auth">
            Sign In
          </Button>
        </Box>
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', pt: 8 }}>
        <Box sx={{ textAlign: 'center' }}>
          <FavoriteIcon sx={{ fontSize: '4rem', color: 'rgba(239,68,68,0.25)', mb: 2 }} />
          <Typography variant="h5" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, mb: 1 }}>
            Your wishlist is empty
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 3, fontSize: '0.9rem' }}>
            Start searching and save your favourite products.
          </Typography>
          <Button variant="contained" startIcon={<SearchIcon />} onClick={() => navigate('/')}>
            Start Searching
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', pt: 10, pb: 8 }}>
      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            mb: 4, flexWrap: 'wrap', gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: 700, mb: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <FavoriteIcon sx={{ color: '#EF4444', fontSize: '1.8rem' }} />
              My Wishlist
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {items.length} saved {items.length === 1 ? 'product' : 'products'}
            </Typography>
          </Box>
          <Button
            variant="outlined"
            size="small"
            onClick={clearWishlist}
            sx={{
              borderColor: 'rgba(239,68,68,0.3)',
              color: '#EF4444',
              fontSize: '0.8rem',
              fontFamily: '"Syne", sans-serif',
              '&:hover': { borderColor: '#EF4444', background: 'rgba(239,68,68,0.06)' },
            }}
          >
            Clear All
          </Button>
        </Box>

        {/* Grid */}
        <Grid container spacing={2}>
          {items.map((item) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={item.productId}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: item.immersiveProductPageToken ? 'pointer' : 'default',
                  transition: 'all 0.2s',
                  '&:hover': item.immersiveProductPageToken
                    ? { border: '1px solid rgba(255,184,0,0.25)', transform: 'translateY(-3px)' }
                    : {},
                }}
                onClick={() => {
                  if (item.immersiveProductPageToken) {
                    navigate(
                      `/product?token=${encodeURIComponent(item.immersiveProductPageToken)}&title=${encodeURIComponent(item.title)}`
                    );
                  }
                }}
              >
                {/* Image */}
                <Box sx={{ p: 2, pb: 0 }}>
                  <Box
                    sx={{
                      aspectRatio: '1/1',
                      background: 'rgba(255,255,255,0.02)',
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        style={{ width: '75%', height: '75%', objectFit: 'contain' }}
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/200x200/0f0f1a/333?text=No+Image';
                        }}
                      />
                    ) : (
                      <FavoriteIcon sx={{ fontSize: '3rem', color: 'rgba(255,255,255,0.04)' }} />
                    )}
                  </Box>
                </Box>

                <CardContent sx={{ flex: 1, pb: 0 }}>
                  {/* Source */}
                  {item.source && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                      {item.sourceIcon && (
                        <img
                          src={item.sourceIcon}
                          alt=""
                          style={{ width: 14, height: 14, objectFit: 'contain' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      )}
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                        {item.source}
                      </Typography>
                    </Box>
                  )}

                  {/* Title */}
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 500,
                      lineHeight: 1.3,
                      mb: 1,
                      fontSize: '0.875rem',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {item.title}
                  </Typography>

                  {/* Rating */}
                  {item.rating && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
                      <Rating
                        value={item.rating}
                        readOnly
                        precision={0.1}
                        size="small"
                        sx={{
                          '& .MuiRating-iconFilled': { color: '#FFB800' },
                          '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.15)' },
                          fontSize: '0.75rem',
                        }}
                      />
                      {item.reviews && (
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
                          ({item.reviews.toLocaleString('en-IN')})
                        </Typography>
                      )}
                    </Box>
                  )}

                  {/* Price */}
                  <Typography
                    sx={{
                      fontFamily: '"Syne", sans-serif',
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      color: '#FFB800',
                    }}
                  >
                    {item.price || '—'}
                  </Typography>

                  {/* Delivery */}
                  {item.delivery && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      <LocalShippingIcon sx={{ fontSize: 13, color: '#22C55E' }} />
                      <Typography variant="caption" sx={{ color: '#22C55E', fontSize: '0.68rem' }}>
                        {item.delivery}
                      </Typography>
                    </Box>
                  )}
                </CardContent>

                {/* Delete button */}
                <Box sx={{ px: 2, pb: 2, pt: 1, display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton
                    size="small"
                    aria-label="Remove from wishlist"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeItem(item.productId);
                    }}
                    sx={{
                      color: 'text.secondary',
                      '&:hover': { color: '#EF4444', background: 'rgba(239,68,68,0.08)' },
                    }}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
