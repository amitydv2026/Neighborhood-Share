/**
 * Validates required environment variables on server startup.
 * Fails fast with a clear message rather than a cryptic runtime error later.
 */
const validateEnv = () => {
  const required = ['MONGO_URI', 'JWT_SECRET', 'PORT'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(
      `\n❌ Missing required environment variables: ${missing.join(', ')}\n` +
        `   Copy server/.env.example to server/.env and fill in all values.\n`
    );
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 32) {
    console.error('\n❌ JWT_SECRET must be at least 32 characters for security.\n');
    process.exit(1);
  }

  console.log('✅ Environment variables validated');
};

module.exports = validateEnv;
