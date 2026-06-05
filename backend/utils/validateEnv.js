/**
 * Validates that required environment variables are set before the server starts.
 * Exits the process with a descriptive error if any are missing.
 */
const validateEnv = () => {
  const required = [
    { key: 'MONGO_URI', hint: 'MongoDB connection string, e.g. mongodb://localhost:27017/dealsnap' },
    { key: 'SERP_API_KEY', hint: 'Your SerpAPI key from https://serpapi.com/dashboard' },
    { key: 'JWT_SECRET', hint: 'A long random secret string for signing JWTs' },
  ];

  const missing = required.filter(({ key }) => !process.env[key]);

  if (missing.length > 0) {
    console.error('\n❌  Missing required environment variables:\n');
    missing.forEach(({ key, hint }) => {
      console.error(`   ${key}`);
      console.error(`   → ${hint}\n`);
    });
    console.error('   Copy backend/.env.example to backend/.env and fill in the values.\n');
    process.exit(1);
  }

  // Warn if JWT_SECRET looks weak
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.warn('⚠️  JWT_SECRET is short — use at least 32 random characters in production.');
  }

  if (process.env.NODE_ENV !== 'test') {
    console.log('✅  Environment variables validated');
  }
};

module.exports = validateEnv;
