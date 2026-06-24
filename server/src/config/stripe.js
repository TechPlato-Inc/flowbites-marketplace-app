import Stripe from 'stripe';

let _stripe = null;
let _lastKey = null;

const PLACEHOLDER_PATTERNS = ['your_', '_here', 'placeholder', 'changeme', 'example'];

function isPlaceholderKey(key) {
  if (!key || key.length < 20) return true;
  const lower = key.toLowerCase();
  return PLACEHOLDER_PATTERNS.some(p => lower.includes(p));
}

/**
 * Returns true if Stripe is not properly configured (demo/test-placeholder mode).
 * Re-reads process.env each call so DB-loaded credentials take effect immediately.
 */
export function isDemoMode() {
  return isPlaceholderKey(process.env.STRIPE_SECRET_KEY || '');
}

/**
 * Returns a live Stripe instance using the current STRIPE_SECRET_KEY env var.
 * Re-creates the instance if the key has changed (e.g. after loadConfigIntoEnv).
 * Returns null when in demo mode.
 */
export function getStripe() {
  if (isDemoMode()) {
    _stripe = null;
    _lastKey = null;
    return null;
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!_stripe || _lastKey !== key) {
    _stripe = new Stripe(key);
    _lastKey = key;
  }

  return _stripe;
}

/** Call after updating Stripe credentials in DB to force re-initialization. */
export function resetStripeConfig() {
  _stripe = null;
  _lastKey = null;
}

// Log initial state at startup
if (isDemoMode()) {
  console.log('💳 Stripe running in DEMO MODE — payments will be auto-fulfilled without charging.');
  console.log('   To enable real payments, set STRIPE_SECRET_KEY in your .env file or admin credentials.');
} else {
  const key = process.env.STRIPE_SECRET_KEY || '';
  const keyType = key.startsWith('sk_live') ? 'LIVE' : 'TEST';
  console.log(`💳 Stripe configured in ${keyType} mode.`);
}
