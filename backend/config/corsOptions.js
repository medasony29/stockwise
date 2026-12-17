const DEFAULT_CLIENT_ORIGINS = ["http://localhost:5173"];

const getAllowedOrigins = (configuredOrigins = process.env.CLIENT_ORIGINS) => {
  if (!configuredOrigins) {
    return DEFAULT_CLIENT_ORIGINS;
  }

  return configuredOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const corsOptions = {
  origin(origin, callback) {
    if (!origin || getAllowedOrigins().includes(origin)) {
      return callback(null, true);
    }

    return callback(null, false);
  },
};

module.exports = { corsOptions, getAllowedOrigins };
