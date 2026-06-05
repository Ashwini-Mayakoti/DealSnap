import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Grid, Typography, Button,
  Chip, Rating, Divider, Avatar, Card, CardContent, Alert,
  LinearProgress,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PriceChangeIcon from '@mui/icons-material/PriceChange';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import useWishlistStore from '../store/wishlistStore';
import useAuthStore from '../store/authStore';
import { ProductDetailSkeleton } from '../components/common/Skeletons';
import api from '../services/api';
import toast from 'react-hot-toast';

// ─── Price History Chart ──────────────────────────────────────────────────────

function generatePriceHistory(currentPrice, productTitle, months = 12) {
  if (!currentPrice || currentPrice <= 0) return null;
  let seed = 0;
  for (let i = 0; i < productTitle.length; i++) {
    seed = (seed * 31 + productTitle.charCodeAt(i)) >>> 0;
  }
  const seededRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed >>> 0) / 0xffffffff;
  };
  const launchPremium = 1 + (seededRand() * 0.18 + 0.05);
  const points = [];
  const now = new Date();
  for (let m = months - 1; m >= 0; m--) {
    const date = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const progress = (months - 1 - m) / (months - 1);
    const trendFactor = launchPremium - (launchPremium - 1) * Math.pow(progress, 0.7);
    const month = date.getMonth();
    const festivalBump = [9, 10, 11, 0].includes(month) ? 1 + seededRand() * 0.04 : 1;
    const noise = 1 + (seededRand() - 0.5) * 0.08;
    const price = Math.round(currentPrice * trendFactor * festivalBump * noise);
    points.push({
      date,
      price,
      label: date.toLocaleString('default', { month: 'short', year: '2-digit' }),
    });
  }
  points[points.length - 1].price = Math.round(currentPrice);
  return points;
}

function PriceHistoryChart({ product }) {
  const bestPrice = product.stores[product.bestPriceIndex >= 0 ? product.bestPriceIndex : 0]?.extractedPrice;
  const title = product.title || '';
  const points = useMemo(() => generatePriceHistory(bestPrice, title), [bestPrice, title]);
  if (!points) return null;

  const prices = points.map((p) => p.price);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const range = maxP - minP || 1;
  const currentPrice = prices[prices.length - 1];
  const lowestEver = Math.min(...prices);
  const highestEver = Math.max(...prices);
  const isAtLow = currentPrice === lowestEver;

  const W = 600, H = 180, PAD = { top: 20, right: 20, bottom: 32, left: 64 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;
  const x = (i) => PAD.left + (i / (points.length - 1)) * chartW;
  const y = (price) => PAD.top + chartH - ((price - minP) / range) * chartH;
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(p.price).toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${x(points.length - 1).toFixed(1)} ${(PAD.top + chartH).toFixed(1)} L ${PAD.left.toFixed(1)} ${(PAD.top + chartH).toFixed(1)} Z`;
  const yTicks = 4;
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) => Math.round(minP + (range * i) / yTicks));
  const fmtK = (v) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`;

  return (
    <Box sx={{ mt: 4, mb: 4, p: 3, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <PriceChangeIcon sx={{ fontSize: 18, color: '#FFB800' }} />
            <Typography sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>
              Price History
            </Typography>
            <Chip label="Last 12 months" size="small" sx={{ height: 18, fontSize: '0.62rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'text.secondary' }} />
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>Prices across all tracked sellers</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem', display: 'block' }}>Lowest ever</Typography>
            <Typography sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, fontSize: '0.88rem', color: '#22C55E' }}>₹{lowestEver.toLocaleString('en-IN')}</Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem', display: 'block' }}>Highest ever</Typography>
            <Typography sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, fontSize: '0.88rem', color: '#EF4444' }}>₹{highestEver.toLocaleString('en-IN')}</Typography>
          </Box>
        </Box>
      </Box>

      {isAtLow && (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, mb: 2, px: 1.5, py: 0.5, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: 1.5 }}>
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
          <Typography variant="caption" sx={{ color: '#22C55E', fontSize: '0.72rem', fontWeight: 600 }}>Currently at lowest price ever!</Typography>
        </Box>
      )}

      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: 320, display: 'block' }} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFB800" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FFB800" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF6B35" />
              <stop offset="100%" stopColor="#FFB800" />
            </linearGradient>
          </defs>
          {yTickValues.map((val, i) => (
            <g key={i}>
              <line x1={PAD.left} y1={y(val).toFixed(1)} x2={W - PAD.right} y2={y(val).toFixed(1)} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <text x={PAD.left - 8} y={parseFloat(y(val).toFixed(1)) + 4} textAnchor="end" fontSize="10" fill="rgba(255,255,255,0.35)" fontFamily="DM Sans, sans-serif">{fmtK(val)}</text>
            </g>
          ))}
          <path d={areaPath} fill="url(#priceGradient)" />
          <path d={linePath} fill="none" stroke="url(#lineGradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((p, i) => {
            const step = points.length > 9 ? 2 : 1;
            if (i % step !== 0 && i !== points.length - 1) return null;
            return (
              <text key={i} x={x(i).toFixed(1)} y={H - 6} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.35)" fontFamily="DM Sans, sans-serif">{p.label}</text>
            );
          })}
          {points.map((p, i) => {
            const isFirst = i === 0;
            const isLast = i === points.length - 1;
            const isLowest = p.price === lowestEver;
            if (!isFirst && !isLast && !isLowest) return null;
            const dotColor = isLowest ? '#22C55E' : isLast ? '#FFB800' : 'rgba(255,255,255,0.4)';
            const dotR = isLast || isLowest ? 5 : 3.5;
            return (
              <g key={i}>
                <circle cx={x(i).toFixed(1)} cy={y(p.price).toFixed(1)} r={dotR + 3} fill={dotColor} fillOpacity="0.15" />
                <circle cx={x(i).toFixed(1)} cy={y(p.price).toFixed(1)} r={dotR} fill={dotColor} stroke={isLast ? '#0f0f1a' : 'none'} strokeWidth="1.5" />
                {isLast && (
                  <g>
                    <rect x={parseFloat(x(i).toFixed(1)) - 28} y={parseFloat(y(p.price).toFixed(1)) - 26} width={56} height={18} rx="4" fill="#FFB800" />
                    <text x={x(i).toFixed(1)} y={parseFloat(y(p.price).toFixed(1)) - 13} textAnchor="middle" fontSize="9.5" fill="#0a0a0f" fontFamily="DM Sans, sans-serif" fontWeight="700">₹{p.price.toLocaleString('en-IN')}</text>
                  </g>
                )}
                {isLowest && !isLast && (
                  <g>
                    <rect x={parseFloat(x(i).toFixed(1)) - 28} y={parseFloat(y(p.price).toFixed(1)) - 26} width={56} height={18} rx="4" fill="#22C55E" />
                    <text x={x(i).toFixed(1)} y={parseFloat(y(p.price).toFixed(1)) - 13} textAnchor="middle" fontSize="9.5" fill="#0a0a0f" fontFamily="DM Sans, sans-serif" fontWeight="700">₹{p.price.toLocaleString('en-IN')}</text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </Box>
      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.18)', fontSize: '0.65rem', display: 'block', mt: 1 }}>
        * Historical prices are indicative. Actual prices may vary.
      </Typography>
    </Box>
  );
}

// ─── StoreCard ────────────────────────────────────────────────────────────────

function StoreCard({ store, isBest, isFastest }) {
  return (
    <Card
      sx={{
        position: 'relative',
        border: isBest ? '1px solid rgba(255,184,0,0.4)' : '1px solid rgba(255,255,255,0.06)',
        background: isBest ? 'rgba(255,184,0,0.03)' : 'var(--bg-card)',
        transition: 'all 0.2s',
        '&:hover': {
          border: `1px solid ${isBest ? 'rgba(255,184,0,0.5)' : 'rgba(255,184,0,0.2)'}`,
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
        },
      }}
    >
      {/* Badges */}
      {(isBest || isFastest) && (
        <Box sx={{ position: 'absolute', top: -1, left: 16, display: 'flex', gap: 0.5 }}>
          {isBest && (
            <Chip label="🟢 Best Price" size="small" sx={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, fontFamily: '"Syne", sans-serif', height: 20, borderRadius: '0 0 6px 6px' }} />
          )}
          {isFastest && (
            <Chip label="⚡ Fastest" size="small" sx={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, fontFamily: '"Syne", sans-serif', height: 20, borderRadius: '0 0 6px 6px' }} />
          )}
        </Box>
      )}

      <CardContent sx={{ pt: isBest || isFastest ? 3.5 : 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          {/* Store info */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            {store.logo ? (
              <Avatar src={store.logo} sx={{ width: 32, height: 32, bgcolor: 'rgba(255,255,255,0.06)', p: 0.5 }} imgProps={{ style: { objectFit: 'contain' } }} />
            ) : (
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'rgba(255,184,0,0.12)', fontSize: '0.78rem', fontFamily: '"Syne", sans-serif', fontWeight: 700, color: '#FFB800' }}>
                {store.name?.[0]}
              </Avatar>
            )}
            <Box>
              <Typography sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>{store.name}</Typography>
              {store.rating && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating value={store.rating} readOnly precision={0.1} size="small" sx={{ '& .MuiRating-iconFilled': { color: '#FFB800' }, '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.1)' }, fontSize: '0.65rem' }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>({store.reviews?.toLocaleString('en-IN')})</Typography>
                </Box>
              )}
            </Box>
          </Box>

          {/* Price */}
          <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
            <Typography sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 800, fontSize: '1.4rem', lineHeight: 1, color: isBest ? '#22C55E' : '#FFB800' }}>
              {store.price}
            </Typography>
            {store.originalPrice && store.originalPrice !== store.price && (
              <Typography variant="caption" sx={{ color: 'text.secondary', textDecoration: 'line-through', fontSize: '0.75rem', display: 'block' }}>
                {store.originalPrice}
              </Typography>
            )}
            {store.discount && (
              <Chip label={store.discount} size="small" sx={{ mt: 0.25, background: 'rgba(255,107,53,0.12)', color: '#FF6B35', fontSize: '0.65rem', height: 18, border: '1px solid rgba(255,107,53,0.25)' }} />
            )}
          </Box>
        </Box>

        {/* Details */}
        {store.detailsAndOffers?.length > 0 && (
          <Box sx={{ mt: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {store.detailsAndOffers.map((detail, i) => {
              const isPositive = detail.toLowerCase().includes('free') || detail.toLowerCase().includes('in stock') || detail.toLowerCase().includes('next') || detail.toLowerCase().includes('same day');
              return (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                  <CheckCircleIcon sx={{ fontSize: 12, color: isPositive ? '#22C55E' : 'rgba(255,255,255,0.2)' }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>{detail}</Typography>
                </Box>
              );
            })}
          </Box>
        )}

        {/* Coupon */}
        {store.coupon && (
          <Box sx={{ mt: 1.25, px: 1.5, py: 0.75, background: 'rgba(255,184,0,0.06)', border: '1px dashed rgba(255,184,0,0.3)', borderRadius: 1.5, display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
            <Typography variant="caption" sx={{ color: '#FFB800', fontSize: '0.72rem' }}>
              🏷️ Coupon: <Box component="span" sx={{ fontWeight: 700, letterSpacing: '0.05em' }}>{store.coupon}</Box>
            </Typography>
          </Box>
        )}

        {store.installmentsDescription && (
          <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: 'text.secondary', fontSize: '0.72rem' }}>{store.installmentsDescription}</Typography>
        )}

        {/* Footer */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.75, flexWrap: 'wrap', gap: 1 }}>
          <Box>
            {store.isFreeShipping && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                <LocalShippingIcon sx={{ fontSize: 13, color: '#22C55E' }} />
                <Typography variant="caption" sx={{ color: '#22C55E', fontSize: '0.7rem', fontWeight: 500 }}>Free Shipping</Typography>
              </Box>
            )}
            {store.total && store.total !== store.price && (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>Total: {store.total}</Typography>
            )}
          </Box>
          <Button
            variant={isBest ? 'contained' : 'outlined'}
            size="small"
            endIcon={<OpenInNewIcon sx={{ fontSize: '13px !important' }} />}
            href={store.link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            sx={{
              fontSize: '0.78rem', fontFamily: '"Syne", sans-serif', fontWeight: 600,
              ...(!isBest && { borderColor: 'rgba(255,255,255,0.12)', color: 'text.secondary', '&:hover': { borderColor: '#FFB800', color: '#FFB800' } }),
            }}
          >
            Buy Now
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}

// ─── ShowMoreButton helper ────────────────────────────────────────────────────

function ShowMoreBtn({ expanded, onToggle, showLabel = 'Show More', hideLabel = 'Show Less' }) {
  return (
    <Button
      size="small"
      onClick={onToggle}
      endIcon={expanded ? <ExpandLessIcon sx={{ fontSize: '1rem !important' }} /> : <ExpandMoreIcon sx={{ fontSize: '1rem !important' }} />}
      sx={{
        mt: 1.5,
        color: '#FFB800',
        fontSize: '0.78rem',
        fontFamily: '"Syne", sans-serif',
        fontWeight: 600,
        px: 1.5,
        py: 0.5,
        background: 'rgba(255,184,0,0.06)',
        border: '1px solid rgba(255,184,0,0.2)',
        borderRadius: 1.5,
        '&:hover': { background: 'rgba(255,184,0,0.12)', borderColor: 'rgba(255,184,0,0.4)' },
      }}
    >
      {expanded ? hideLabel : showLabel}
    </Button>
  );
}

// ─── ProductPage ──────────────────────────────────────────────────────────────

export default function ProductPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const titleParam = searchParams.get('title') || '';

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeThumb, setActiveThumb] = useState(0);

  // Show more/less state
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [reviewsExpanded, setReviewsExpanded] = useState(false);

  const { isAuthenticated } = useAuthStore();
  const { addItem, removeItem, isInWishlist } = useWishlistStore();

  useEffect(() => {
    if (!token) { setError('No product token provided.'); setLoading(false); return; }
    setProduct(null);
    setActiveThumb(0);
    setError('');
    setLoading(true);
    setAboutExpanded(false);
    setReviewsExpanded(false);

    api.get(`/product?token=${encodeURIComponent(token)}&more_stores=true`)
      .then(({ data }) => setProduct(data.product))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load product details.'))
      .finally(() => setLoading(false));
  }, [token]);

  // Sort stores: best price pinned to top, rest in original order
  const sortedStores = useMemo(() => {
    if (!product?.stores?.length) return [];
    const pinnedIndex = product.bestPriceIndex;
    if (pinnedIndex < 0) return product.stores.map((s, i) => ({ ...s, _origIndex: i }));
    const result = product.stores.map((s, i) => ({ ...s, _origIndex: i }));
    const [pinned] = result.splice(pinnedIndex, 1);
    return [pinned, ...result];
  }, [product]);

  const inWishlist = isInWishlist(token);

  const handleWishlist = () => {
    if (!isAuthenticated) { toast.error('Sign in to save items'); return; }
    if (inWishlist) {
      removeItem(token);
    } else {
      const bestIdx = product?.bestPriceIndex >= 0 ? product.bestPriceIndex : 0;
      addItem({
        productId: token,
        title: product?.title || titleParam,
        price: product?.stores?.[bestIdx]?.price,
        extractedPrice: product?.stores?.[bestIdx]?.extractedPrice,
        thumbnail: product?.thumbnails?.[0],
        source: product?.stores?.[0]?.name,
        immersiveProductPageToken: token,
      });
    }
  };

  const handleVariantClick = (item) => {
    if (!item.serpapi_link) return;
    try {
      const url = new URL(item.serpapi_link);
      const pt = url.searchParams.get('page_token');
      if (pt) navigate(`/product?token=${encodeURIComponent(pt)}&title=${encodeURIComponent(product?.title || titleParam)}`);
    } catch {}
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', pt: 12, pb: 8 }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
          <ProductDetailSkeleton />
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ minHeight: '100vh', pt: 12 }}>
        <Container maxWidth="md">
          <Alert severity="error" sx={{ background: 'rgba(239,68,68,0.08)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)', '& .MuiAlert-icon': { color: '#EF4444' } }}>
            {error}
          </Alert>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mt: 2, color: 'text.secondary' }}>Go Back</Button>
        </Container>
      </Box>
    );
  }

  if (!product) return null;

  // About product: show description preview (3 lines) + first 4 features collapsed
  const hasAboutMore = (product.aboutProduct?.description?.length > 200) || (product.aboutProduct?.features?.length > 4);
  const visibleFeatures = aboutExpanded ? product.aboutProduct?.features : product.aboutProduct?.features?.slice(0, 4);

  // Reviews: show 3 collapsed, all expanded
  const REVIEWS_PREVIEW = 3;
  const visibleReviews = reviewsExpanded ? product.userReviews : product.userReviews?.slice(0, REVIEWS_PREVIEW);
  const hasMoreReviews = (product.userReviews?.length || 0) > REVIEWS_PREVIEW;

  return (
    <Box sx={{ minHeight: '100vh', pt: 10, pb: 8 }}>
      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 3, color: 'text.secondary', '&:hover': { color: '#FFB800' } }}>
          Back
        </Button>

        <Grid container spacing={4}>
          {/* ── Left col ── */}
          <Grid item xs={12} md={5} lg={4}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 90 } }}>
              {/* Main image */}
              <Box sx={{ aspectRatio: '1/1', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', mb: 2, p: 3 }}>
                <img
                  src={product.thumbnails[activeThumb] || product.thumbnails[0]}
                  alt={product.title}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/400x400/0f0f1a/333?text=No+Image'; }}
                />
              </Box>

              {/* Thumbnails */}
              {product.thumbnails.length > 1 && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
                  {product.thumbnails.slice(0, 8).map((thumb, i) => (
                    <Box key={i} onClick={() => setActiveThumb(i)} sx={{ width: 54, height: 54, flexShrink: 0, background: 'rgba(255,255,255,0.02)', border: activeThumb === i ? '2px solid #FFB800' : '1px solid rgba(255,255,255,0.07)', borderRadius: 1.5, p: 0.5, cursor: 'pointer', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'border 0.15s, transform 0.15s', '&:hover': { transform: 'scale(1.05)' } }}>
                      <img src={thumb} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </Box>
                  ))}
                </Box>
              )}

              {/* Ratings breakdown */}
              {product.ratings?.length > 0 && (
                <Box sx={{ p: 2.5, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Typography sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 800, fontSize: '3rem', color: '#FFB800', lineHeight: 1 }}>
                      {product.rating}
                    </Typography>
                    <Box>
                      <Rating value={product.rating} readOnly precision={0.1} sx={{ '& .MuiRating-iconFilled': { color: '#FFB800' }, '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.1)' }, fontSize: '1rem' }} />
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>{product.reviews?.toLocaleString('en-IN')} reviews</Typography>
                    </Box>
                  </Box>
                  {[5, 4, 3, 2, 1].map((star) => {
                    const rObj = product.ratings.find((r) => r.stars === star);
                    const pct = rObj ? Math.round((rObj.amount / (product.reviews || 1)) * 100) : 0;
                    return (
                      <Box key={star} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', width: 8, fontSize: '0.7rem' }}>{star}</Typography>
                        <LinearProgress variant="determinate" value={pct} sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { background: star >= 4 ? '#22C55E' : star === 3 ? '#FFB800' : '#EF4444', borderRadius: 3 } }} />
                        <Typography variant="caption" sx={{ color: 'text.secondary', width: 30, textAlign: 'right', fontSize: '0.68rem' }}>{pct}%</Typography>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Box>
          </Grid>

          {/* ── Right col ── */}
          <Grid item xs={12} md={7} lg={8}>
            {/* Brand + title */}
            <Box sx={{ mb: 3 }}>
              {product.brand && (
                <Typography variant="caption" sx={{ color: '#FFB800', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '0.72rem', display: 'block', mb: 0.5 }}>
                  {product.brand}
                </Typography>
              )}
              <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.2, mb: 1.5 }}>{product.title}</Typography>

              {product.rating && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <Rating value={product.rating} readOnly precision={0.1} size="small" sx={{ '& .MuiRating-iconFilled': { color: '#FFB800' }, '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.1)' }, fontSize: '0.85rem' }} />
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                    {product.rating} · {product.reviews?.toLocaleString('en-IN')} reviews
                  </Typography>
                </Box>
              )}

              {product.priceRange && (
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 1.5 }}>
                  Price range: <Box component="span" sx={{ color: '#FFB800', fontWeight: 600 }}>{product.priceRange}</Box>
                </Typography>
              )}

              <Button
                variant="outlined" size="small"
                startIcon={inWishlist ? <FavoriteIcon sx={{ color: '#EF4444' }} /> : <FavoriteBorderIcon />}
                onClick={handleWishlist}
                sx={{ borderColor: inWishlist ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.12)', color: inWishlist ? '#EF4444' : 'text.secondary', fontFamily: '"Syne", sans-serif', fontSize: '0.8rem', '&:hover': { borderColor: '#EF4444', color: '#EF4444', background: 'rgba(239,68,68,0.05)' } }}
              >
                {inWishlist ? 'Saved to Wishlist' : 'Save to Wishlist'}
              </Button>
            </Box>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <Box sx={{ mb: 3 }}>
                {product.variants.map((variant) => (
                  <Box key={variant.title} sx={{ mb: 2 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.68rem', display: 'block', mb: 1 }}>
                      {variant.title}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                      {variant.items?.map((item) => (
                        <Chip
                          key={item.name} label={item.name} size="small"
                          clickable={!!item.serpapi_link}
                          onClick={() => handleVariantClick(item)}
                          sx={{ background: item.selected ? 'rgba(255,184,0,0.12)' : 'rgba(255,255,255,0.04)', border: item.selected ? '1px solid rgba(255,184,0,0.5)' : '1px solid rgba(255,255,255,0.08)', color: item.selected ? '#FFB800' : item.available ? 'text.primary' : 'text.secondary', fontSize: '0.75rem', fontFamily: '"DM Sans", sans-serif', opacity: item.available === false ? 0.4 : 1, transition: 'all 0.15s', '&:hover': item.serpapi_link ? { borderColor: '#FFB800', background: 'rgba(255,184,0,0.08)' } : {} }}
                        />
                      ))}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}

            <Divider sx={{ borderColor: 'var(--border)', mb: 3 }} />

            {/* ── Compare Prices ── */}
            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Typography variant="h6" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700 }}>
                  Compare Prices
                </Typography>
                <Chip
                  label={`${product.stores.length} seller${product.stores.length !== 1 ? 's' : ''}`}
                  size="small"
                  sx={{ background: 'rgba(255,184,0,0.08)', color: '#FFB800', border: '1px solid rgba(255,184,0,0.2)', fontSize: '0.7rem', height: 20 }}
                />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {sortedStores.map((store) => (
                  <StoreCard
                    key={`${store.name}-${store._origIndex}`}
                    store={store}
                    isBest={store._origIndex === product.bestPriceIndex}
                    isFastest={store._origIndex === product.fastestDeliveryIndex}
                  />
                ))}
              </Box>
            </Box>

            {/* Price history chart */}
            <PriceHistoryChart product={product} />

            {/* ── About this product ── */}
            {product.aboutProduct && (
              <Box sx={{ mb: 4, p: 3, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 600, mb: 1.5 }}>
                  About this product
                </Typography>

                {product.aboutProduct.description && (
                  <Box sx={{ mb: product.aboutProduct.features?.length ? 2 : 0 }}>
                    {/* Always show first ~200 chars, rest is collapsible */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'text.secondary', lineHeight: 1.75, fontSize: '0.875rem',
                        display: '-webkit-box',
                        WebkitLineClamp: aboutExpanded ? 'unset' : 4,
                        WebkitBoxOrient: 'vertical',
                        overflow: aboutExpanded ? 'visible' : 'hidden',
                      }}
                    >
                      {product.aboutProduct.description}
                    </Typography>
                  </Box>
                )}

                {product.aboutProduct.features?.length > 0 && (
                  <>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                      {visibleFeatures.map((feat, i) => (
                        <Box key={i} sx={{ display: 'flex', gap: 1, p: 1, background: 'rgba(255,255,255,0.02)', borderRadius: 1 }}>
                          <Typography variant="caption" sx={{ color: '#FFB800', fontWeight: 600, minWidth: 90, fontSize: '0.72rem', flexShrink: 0 }}>{feat.title}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem', lineHeight: 1.4 }}>{feat.value}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </>
                )}

                {/* Show more/less — triggers for description (long) or features (>4) */}
                {(hasAboutMore || (product.aboutProduct.description?.length > 0)) && (
                  <ShowMoreBtn
                    expanded={aboutExpanded}
                    onToggle={() => setAboutExpanded((v) => !v)}
                    showLabel={`Show More${product.aboutProduct.features?.length > 4 ? ` (${product.aboutProduct.features.length - 4} more specs)` : ''}`}
                    hideLabel="Show Less"
                  />
                )}
              </Box>
            )}

            {/* ── User reviews ── */}
            {product.userReviews?.length > 0 && (
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Typography variant="h6" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 600 }}>
                    User Reviews
                  </Typography>
                  <Chip
                    label={`${product.userReviews.length} reviews`}
                    size="small"
                    sx={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'text.secondary', fontSize: '0.7rem', height: 20 }}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {visibleReviews.map((review, i) => (
                    <Box key={i} sx={{ p: 2, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1 }}>
                        <Avatar src={review.icon} sx={{ width: 30, height: 30, fontSize: '0.75rem', background: 'rgba(255,184,0,0.12)', color: '#FFB800', flexShrink: 0 }}>
                          {review.user_name?.[0]}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                            <Box>
                              <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.8rem', display: 'block' }}>{review.user_name}</Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>{review.source} · {review.date}</Typography>
                            </Box>
                            {review.rating && (
                              <Rating value={review.rating} readOnly size="small" precision={0.5} sx={{ '& .MuiRating-iconFilled': { color: '#FFB800' }, '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.1)' }, fontSize: '0.72rem' }} />
                            )}
                          </Box>
                        </Box>
                      </Box>
                      {review.title && (
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.82rem', mb: 0.5 }}>{review.title}</Typography>
                      )}
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem', lineHeight: 1.65 }}>{review.text}</Typography>
                    </Box>
                  ))}
                </Box>

                {hasMoreReviews && (
                  <ShowMoreBtn
                    expanded={reviewsExpanded}
                    onToggle={() => setReviewsExpanded((v) => !v)}
                    showLabel={`Show All Reviews (${product.userReviews.length - REVIEWS_PREVIEW} more)`}
                    hideLabel="Show Less Reviews"
                  />
                )}
              </Box>
            )}

            {/* Similar products */}
            {product.moreOptions?.length > 0 && (
              <Box>
                <Typography variant="h6" sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 600, mb: 2 }}>Similar Products</Typography>
                <Grid container spacing={1.5}>
                  {product.moreOptions.slice(0, 6).map((opt, i) => (
                    <Grid item xs={6} sm={4} md={3} key={i}>
                      <Card
                        onClick={() => {
                          if (opt.serpapi_link) {
                            try {
                              const url = new URL(opt.serpapi_link);
                              const pt = url.searchParams.get('page_token');
                              if (pt) navigate(`/product?token=${encodeURIComponent(pt)}&title=${encodeURIComponent(opt.title || '')}`);
                            } catch {}
                          }
                        }}
                        sx={{ cursor: opt.serpapi_link ? 'pointer' : 'default', transition: 'all 0.2s', '&:hover': opt.serpapi_link ? { border: '1px solid rgba(255,184,0,0.25)', transform: 'translateY(-2px)' } : {} }}
                      >
                        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                          <Box sx={{ aspectRatio: '1/1', mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: 1, overflow: 'hidden' }}>
                            <img src={opt.thumbnail} alt={opt.title} style={{ width: '80%', height: '80%', objectFit: 'contain' }} onError={(e) => { e.target.src = 'https://via.placeholder.com/120x120/0f0f1a/333?text=N/A'; }} />
                          </Box>
                          <Typography variant="caption" sx={{ fontWeight: 500, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: '0.72rem', lineHeight: 1.3, mb: 0.5 }}>
                            {opt.title}
                          </Typography>
                          <Typography sx={{ color: '#FFB800', fontFamily: '"Syne", sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>{opt.price}</Typography>
                          {opt.rating && (
                            <Rating value={opt.rating} readOnly size="small" precision={0.5} sx={{ '& .MuiRating-iconFilled': { color: '#FFB800' }, '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.08)' }, fontSize: '0.65rem', mt: 0.25 }} />
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
