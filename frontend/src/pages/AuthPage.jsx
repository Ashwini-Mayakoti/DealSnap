import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  Box, Container, Typography, TextField, Button,
  CircularProgress, InputAdornment, IconButton, Alert, Tabs, Tab,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import useAuthStore from '../store/authStore';

const inputSx = {
  '& .MuiOutlinedInput-root': {
    background: 'rgba(255,255,255,0.03)',
    fontSize: '0.9rem',
    fontFamily: '"DM Sans", sans-serif',
  },
  '& .MuiInputLabel-root': { fontSize: '0.85rem', fontFamily: '"DM Sans", sans-serif' },
  '& .MuiInputAdornment-root .MuiSvgIcon-root': { fontSize: '1.1rem', color: 'rgba(255,255,255,0.3)' },
};

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, signup, loading, isAuthenticated } = useAuthStore();
  const [tab, setTab] = useState(0); // 0=login, 1=signup
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({ name: '', email: '', password: '' });

  // Where to go after successful auth
  const from = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    let result;
    if (tab === 0) {
      result = await login(form.email, form.password);
    } else {
      if (!form.name.trim()) { setError('Name is required'); return; }
      result = await signup(form.name, form.email, form.password);
    }
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background */}
      <Box sx={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(255,184,0,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <Container maxWidth="xs" sx={{ position: 'relative', pt: 10 }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography sx={{
            fontFamily: '"Syne", sans-serif', fontWeight: 800, fontSize: '2rem',
            background: 'linear-gradient(135deg, #FFB800, #FF6B35)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            mb: 0.5,
          }}>
            DealSnap
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
            {tab === 0 ? 'Welcome back' : 'Create your account'}
          </Typography>
        </Box>

        {/* Card */}
        <Box
          sx={{
            background: 'var(--bg-card)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 3,
            p: 4,
            backdropFilter: 'blur(10px)',
          }}
        >
          <Tabs
            value={tab}
            onChange={(_, v) => { setTab(v); setError(''); setForm({ name: '', email: '', password: '' }); }}
            variant="fullWidth"
            sx={{
              mb: 3,
              '& .MuiTabs-indicator': { background: 'linear-gradient(135deg, #FFB800, #FF6B35)', height: 2, borderRadius: 1 },
              '& .MuiTab-root': {
                fontFamily: '"Syne", sans-serif', fontWeight: 600, fontSize: '0.875rem',
                textTransform: 'none', color: 'text.secondary',
                '&.Mui-selected': { color: '#FFB800' },
              },
            }}
          >
            <Tab label="Sign In" />
            <Tab label="Sign Up" />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5, background: 'rgba(239,68,68,0.08)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)', fontSize: '0.82rem', '& .MuiAlert-icon': { color: '#EF4444' } }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {tab === 1 && (
              <TextField
                name="name"
                label="Full Name"
                value={form.name}
                onChange={handleChange}
                fullWidth
                required
                autoComplete="name"
                sx={inputSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start"><PersonIcon /></InputAdornment>
                  ),
                }}
              />
            )}

            <TextField
              name="email"
              label="Email Address"
              type="email"
              value={form.email}
              onChange={handleChange}
              fullWidth
              required
              autoComplete="email"
              sx={inputSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><EmailIcon /></InputAdornment>
                ),
              }}
            />

            <TextField
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              fullWidth
              required
              autoComplete={tab === 0 ? 'current-password' : 'new-password'}
              helperText={tab === 1 ? 'Minimum 6 characters' : ''}
              sx={{
                ...inputSx,
                '& .MuiFormHelperText-root': { fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', ml: 0 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><LockIcon /></InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small" sx={{ color: 'rgba(255,255,255,0.3)' }}>
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{
                py: 1.5,
                fontFamily: '"Syne", sans-serif',
                fontWeight: 700,
                fontSize: '0.95rem',
                mt: 0.5,
              }}
            >
              {loading ? (
                <CircularProgress size={20} sx={{ color: '#0a0a0f' }} />
              ) : (
                tab === 0 ? 'Sign In' : 'Create Account'
              )}
            </Button>
          </Box>
        </Box>

        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 3, color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem' }}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </Typography>
      </Container>
    </Box>
  );
}
