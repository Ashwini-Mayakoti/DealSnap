import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 3,
            p: 4,
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: '4rem' }}>⚡</Typography>
          <Typography
            variant="h5"
            sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700 }}
          >
            Something went wrong
          </Typography>
          <Typography sx={{ color: 'text.secondary', maxWidth: 420, fontSize: '0.9rem' }}>
            An unexpected error occurred. Please refresh the page or try again.
          </Typography>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <Box
              sx={{
                p: 2,
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 2,
                maxWidth: 600,
                textAlign: 'left',
              }}
            >
              <Typography
                component="pre"
                sx={{ color: '#EF4444', fontSize: '0.75rem', overflow: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
              >
                {this.state.error.toString()}
              </Typography>
            </Box>
          )}
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={() => window.location.reload()}
          >
            Reload Page
          </Button>
        </Box>
      );
    }
    return this.props.children;
  }
}
