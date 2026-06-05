import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, CardMedia, CardContent, CardActions, Box, Typography,
  IconButton, Chip, Rating,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import useWishlistStore from '../../store/wishlistStore';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function ProductCard({ product, compact = false }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { addItem, removeItem, isInWishlist } = useWishlistStore();
  const inWishlist = isInWishlist(product.productId);

  const handleWishlist = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Sign in to save items to wishlist');
      return;
    }
    if (inWishlist) removeItem(product.productId);
    else addItem(product);
  };

  const handleClick = () => {
    if (product.immersiveProductPageToken) {
      navigate(
        `/product?token=${encodeURIComponent(product.immersiveProductPageToken)}&title=${encodeURIComponent(product.title)}`
      );
    } else if (product.productLink) {
      window.open(product.productLink, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <Card
      onClick={handleClick}
      sx={{
        cursor: 'pointer',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'all 0.25s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          border: '1px solid rgba(255,184,0,0.25)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
        },
      }}
    >
      {/* Tag badge */}
      {product.tag && (
        <Chip
          label={product.tag}
          size="small"
          sx={{
            position: 'absolute', top: 10, left: 10, zIndex: 2,
            background: 'linear-gradient(135deg,#FF6B35,#FFB800)',
            color: '#0a0a0f', fontWeight: 700, fontSize: '0.65rem',
            fontFamily: '"Syne", sans-serif',
          }}
        />
      )}

      {/* Wishlist button */}
      <IconButton
        onClick={handleWishlist}
        size="small"
        aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        sx={{
          position: 'absolute', top: 8, right: 8, zIndex: 2,
          background: 'rgba(8,8,16,0.7)',
          backdropFilter: 'blur(4px)',
          border: '1px solid rgba(255,255,255,0.08)',
          transition: 'all 0.2s',
          '&:hover': { background: 'rgba(239,68,68,0.15)', borderColor: '#EF4444' },
        }}
      >
        {inWishlist
          ? <FavoriteIcon sx={{ fontSize: 16, color: '#EF4444' }} />
          : <FavoriteBorderIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
        }
      </IconButton>

      {/* Product image */}
      <Box sx={{ p: compact ? 1.5 : 2, pb: 0 }}>
        <Box
          sx={{
            aspectRatio: '1/1',
            background: 'rgba(255,255,255,0.02)',
            borderRadius: 2,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CardMedia
            component="img"
            image={product.thumbnail}
            alt={product.title}
            sx={{ width: '80%', height: '80%', objectFit: 'contain' }}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/200x200/0f0f1a/333?text=No+Image';
            }}
          />
        </Box>
      </Box>

      <CardContent sx={{ flex: 1, pt: 1.5, pb: 0.5 }}>
        {/* Source */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
          {product.sourceIcon && (
            <img
              src={product.sourceIcon}
              alt=""
              style={{ width: 14, height: 14, objectFit: 'contain' }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          )}
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
            {product.source}
            {product.multipleSources && ' +more'}
          </Typography>
        </Box>

        {/* Title */}
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            lineHeight: 1.3,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            fontSize: compact ? '0.8rem' : '0.875rem',
            mb: 1,
          }}
        >
          {product.title}
        </Typography>

        {/* Rating */}
        {product.rating && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
            <Rating
              value={product.rating}
              readOnly
              precision={0.1}
              size="small"
              sx={{
                '& .MuiRating-iconFilled': { color: '#FFB800' },
                '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.15)' },
                fontSize: '0.75rem',
              }}
            />
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
              ({product.reviews?.toLocaleString('en-IN')})
            </Typography>
          </Box>
        )}

        {/* Price */}
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.5 }}>
          <Typography
            sx={{
              fontFamily: '"Syne", sans-serif',
              fontWeight: 700,
              fontSize: compact ? '1rem' : '1.1rem',
              color: '#FFB800',
              lineHeight: 1,
            }}
          >
            {product.price}
          </Typography>
          {product.originalPrice && product.originalPrice !== product.price && (
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', textDecoration: 'line-through', fontSize: '0.72rem' }}
            >
              {product.originalPrice}
            </Typography>
          )}
        </Box>

        {/* Installment */}
        {product.installment && (
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
            or {product.installment.price} × {product.installment.period} mo
          </Typography>
        )}
      </CardContent>

      <CardActions sx={{ px: 2, pb: 1.5, pt: 0.5 }}>
        {product.delivery ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <LocalShippingIcon sx={{ fontSize: 13, color: '#22C55E' }} />
            <Typography variant="caption" sx={{ color: '#22C55E', fontSize: '0.68rem', fontWeight: 500 }}>
              {product.delivery}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ flex: 1 }} />
        )}
      </CardActions>
    </Card>
  );
}
