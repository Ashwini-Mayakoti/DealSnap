import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Box, Button, IconButton, Badge, Avatar,
  Menu, MenuItem, Typography, useScrollTrigger, Slide,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import useAuthStore from '../../store/authStore';
import useWishlistStore from '../../store/wishlistStore';
import SearchBar from './SearchBar';

function HideOnScroll({ children }) {
  const trigger = useScrollTrigger();
  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { items } = useWishlistStore();
  const [anchorEl, setAnchorEl] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';
  const isWishlist = location.pathname === '/wishlist';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout(); // authStore.logout now clears wishlist internally
    setAnchorEl(null);
    navigate('/');
  };

  return (
    <HideOnScroll>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          background:
            scrolled || !isHome ? 'rgba(8,8,16,0.92)' : 'transparent',
          backdropFilter: scrolled || !isHome ? 'blur(20px)' : 'none',
          borderBottom:
            scrolled || !isHome ? '1px solid rgba(255,255,255,0.06)' : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        <Toolbar
          sx={{
            maxWidth: 1400,
            mx: 'auto',
            width: '100%',
            px: { xs: 2, md: 4 },
            gap: 2,
          }}
        >
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <Typography
              sx={{
                fontFamily: '"Syne", sans-serif',
                fontWeight: 800,
                fontSize: { xs: '1.3rem', md: '1.5rem' },
                background: 'linear-gradient(135deg, #FFB800, #FF6B35)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.02em',
              }}
            >
              DealSnap
            </Typography>
          </Link>

          {/* Inline search bar — hidden on home page */}
          {!isHome && (
            <Box sx={{ flex: 1, maxWidth: 500 }}>
              <SearchBar compact />
            </Box>
          )}

          <Box sx={{ flex: isHome ? 1 : 0 }} />

          {/* Right actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Wishlist */}
            <IconButton
              component={Link}
              to="/wishlist"
              aria-label="Wishlist"
              sx={{
                color: isWishlist ? '#EF4444' : 'text.secondary',
                '&:hover': { color: '#EF4444' },
              }}
            >
              <Badge
                badgeContent={items.length}
                sx={{
                  '& .MuiBadge-badge': {
                    background: '#EF4444',
                    color: '#fff',
                    fontSize: 10,
                    minWidth: 16,
                    height: 16,
                  },
                }}
              >
                <FavoriteIcon fontSize="small" />
              </Badge>
            </IconButton>

            {/* User menu / Sign in */}
            {isAuthenticated ? (
              <>
                <IconButton
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                  sx={{ p: 0 }}
                  aria-label="User menu"
                >
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      background: 'linear-gradient(135deg, #FFB800, #FF6B35)',
                      fontSize: 13,
                      fontFamily: '"Syne", sans-serif',
                      fontWeight: 700,
                      color: '#0a0a0f',
                    }}
                  >
                    {user?.name?.[0]?.toUpperCase()}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                  PaperProps={{
                    sx: {
                      background: '#14141f',
                      border: '1px solid rgba(255,255,255,0.08)',
                      mt: 1,
                      minWidth: 180,
                    },
                  }}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <MenuItem
                    disabled
                    sx={{ opacity: 0.5, fontSize: '0.78rem', fontFamily: '"DM Sans", sans-serif' }}
                  >
                    {user?.email}
                  </MenuItem>
                  <MenuItem
                    component={Link}
                    to="/wishlist"
                    onClick={() => setAnchorEl(null)}
                    sx={{ fontSize: '0.88rem', fontFamily: '"DM Sans", sans-serif' }}
                  >
                    <FavoriteIcon fontSize="small" sx={{ mr: 1.5, color: '#EF4444', fontSize: '1rem' }} />
                    My Wishlist
                  </MenuItem>
                  <MenuItem
                    onClick={handleLogout}
                    sx={{ color: 'error.main', fontSize: '0.88rem', fontFamily: '"DM Sans", sans-serif' }}
                  >
                    <LogoutIcon fontSize="small" sx={{ mr: 1.5, fontSize: '1rem' }} />
                    Sign Out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                variant="outlined"
                size="small"
                component={Link}
                to="/auth"
                startIcon={<PersonIcon />}
                sx={{
                  borderColor: 'rgba(255,184,0,0.4)',
                  color: '#FFB800',
                  fontFamily: '"Syne", sans-serif',
                  fontSize: '0.8rem',
                  '&:hover': {
                    borderColor: '#FFB800',
                    background: 'rgba(255,184,0,0.06)',
                  },
                }}
              >
                Sign In
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>
    </HideOnScroll>
  );
}
