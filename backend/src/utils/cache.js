const NodeCache = require('node-cache');

const TTL = parseInt(process.env.CACHE_TTL_SECONDS || '300', 10);

const cache = new NodeCache({ stdTTL: TTL, checkperiod: TTL * 0.2 });

const buildKey = (prefix, params) => {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}:${params[k]}`)
    .join('|');
  return `${prefix}::${sorted}`;
};

module.exports = { cache, buildKey };
