require('dotenv').config();

const jwtConfig = {
  secret: process.env.JWT_SECRET || 'your-secret-key-here',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
  expiresIn: process.env.JWT_EXPIRE || '1h',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '7d'
};

module.exports = jwtConfig;
