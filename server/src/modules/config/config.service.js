import crypto from 'crypto';
import { AppConfig } from './appConfig.model.js';

const ALGO = 'aes-256-gcm';

// Derive a 32-byte key from the encryption key env var
const ENCRYPTION_KEY = process.env.CONFIG_ENCRYPTION_KEY || 'flowbites-default-enc-key-change-me!';
const KEY = crypto.scryptSync(ENCRYPTION_KEY, 'flowbites-config-salt-v1', 32);

// Keys that require a server restart to take effect (initialized at startup)
const REQUIRES_RESTART = new Set([
  'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'RESEND_API_KEY',
]);

export const PREDEFINED_CONFIGS = [
  // Stripe
  { key: 'STRIPE_SECRET_KEY',          label: 'Secret Key',            category: 'stripe',    isSecret: true,  description: 'Stripe secret API key (sk_live_... or sk_test_...)' },
  { key: 'STRIPE_PUBLISHABLE_KEY',     label: 'Publishable Key',       category: 'stripe',    isSecret: false, description: 'Stripe publishable key (pk_live_... or pk_test_...)' },
  { key: 'STRIPE_WEBHOOK_SECRET',      label: 'Webhook Secret',        category: 'stripe',    isSecret: true,  description: 'Stripe webhook signing secret (whsec_...)' },
  { key: 'STRIPE_CONNECT_CLIENT_ID',   label: 'Connect Client ID',     category: 'stripe',    isSecret: false, description: 'Stripe Connect platform client ID (ca_...)' },
  { key: 'STRIPE_PLATFORM_FEE_PERCENT',label: 'Platform Fee %',        category: 'stripe',    isSecret: false, description: 'Percentage fee charged on each sale (e.g. 10)' },
  // Cloudinary
  { key: 'CLOUDINARY_CLOUD_NAME',      label: 'Cloud Name',            category: 'cloudinary',isSecret: false, description: 'Your Cloudinary cloud name' },
  { key: 'CLOUDINARY_API_KEY',         label: 'API Key',               category: 'cloudinary',isSecret: false, description: 'Cloudinary API key' },
  { key: 'CLOUDINARY_API_SECRET',      label: 'API Secret',            category: 'cloudinary',isSecret: true,  description: 'Cloudinary API secret' },
  // Resend
  { key: 'RESEND_API_KEY',             label: 'Resend API Key',        category: 'resend',    isSecret: true,  description: 'Resend email service API key (re_...)' },
  { key: 'EMAIL_FROM',                 label: 'Sender Email',          category: 'resend',    isSecret: false, description: 'From address for sent emails (e.g. noreply@flowbites.com)' },
  { key: 'FROM_NAME',                  label: 'Sender Name',           category: 'resend',    isSecret: false, description: 'Display name for sent emails (e.g. Flowbites)' },
  // General
  { key: 'CLIENT_URL',                 label: 'Frontend URL',          category: 'general',   isSecret: false, description: 'Frontend app URL (e.g. https://flowbites.com)' },
  { key: 'SITE_URL',                   label: 'Site URL',              category: 'general',   isSecret: false, description: 'Public site URL used in links' },
  { key: 'SUPPORT_EMAIL',              label: 'Support Email',         category: 'general',   isSecret: false, description: 'Public support email address' },
  // Security
  { key: 'JWT_ACCESS_SECRET',          label: 'JWT Access Secret',     category: 'security',  isSecret: true,  description: 'Secret for signing JWT access tokens' },
  { key: 'JWT_REFRESH_SECRET',         label: 'JWT Refresh Secret',    category: 'security',  isSecret: true,  description: 'Secret for signing JWT refresh tokens' },
  // Social Links
  { key: 'SOCIAL_X_URL',              label: 'X (Twitter) URL',       category: 'social',    isSecret: false, description: 'X/Twitter profile URL (e.g. https://x.com/flowbites)' },
  { key: 'SOCIAL_GITHUB_URL',         label: 'GitHub URL',            category: 'social',    isSecret: false, description: 'GitHub organization URL (e.g. https://github.com/flowbites)' },
  { key: 'SOCIAL_LINKEDIN_URL',       label: 'LinkedIn URL',          category: 'social',    isSecret: false, description: 'LinkedIn company page URL' },
  { key: 'SOCIAL_YOUTUBE_URL',        label: 'YouTube URL',           category: 'social',    isSecret: false, description: 'YouTube channel URL' },
  { key: 'SOCIAL_FACEBOOK_URL',       label: 'Facebook URL',          category: 'social',    isSecret: false, description: 'Facebook page URL' },
  { key: 'SOCIAL_INSTAGRAM_URL',      label: 'Instagram URL',         category: 'social',    isSecret: false, description: 'Instagram profile URL' },
  { key: 'SOCIAL_DISCORD_URL',        label: 'Discord URL',           category: 'social',    isSecret: false, description: 'Discord server invite URL' },
];

function encrypt(text) {
  if (!text) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decrypt(encValue) {
  if (!encValue || !encValue.startsWith('enc:')) return encValue;
  try {
    const parts = encValue.split(':');
    // Format: enc:<iv>:<tag>:<data>
    const iv = Buffer.from(parts[1], 'hex');
    const tag = Buffer.from(parts[2], 'hex');
    const data = Buffer.from(parts[3], 'hex');
    const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
}

function maskSecret(value) {
  if (!value) return '';
  if (value.length <= 8) return '••••••••';
  return value.slice(0, 4) + '••••' + value.slice(-4);
}

/**
 * Get all predefined configs, masking secret values for the API response.
 */
export async function getAllConfigs() {
  const dbConfigs = await AppConfig.find({}).lean();
  const configMap = Object.fromEntries(dbConfigs.map(c => [c.key, c]));

  return PREDEFINED_CONFIGS.map(def => {
    const dbEntry = configMap[def.key];
    const rawValue = dbEntry?.isEncrypted ? decrypt(dbEntry.value) : (dbEntry?.value ?? '');

    // Fall back to process.env if not in DB yet
    const effectiveValue = rawValue || process.env[def.key] || '';
    const isSet = !!effectiveValue;

    return {
      key: def.key,
      label: def.label,
      category: def.category,
      isSecret: def.isSecret,
      description: def.description,
      // Non-secrets: return actual value. Secrets: return masked preview.
      value: def.isSecret ? maskSecret(effectiveValue) : effectiveValue,
      isSet,
      requiresRestart: REQUIRES_RESTART.has(def.key),
      updatedAt: dbEntry?.updatedAt ?? null,
    };
  });
}

/**
 * Persist a batch of config updates to MongoDB and reload into process.env.
 * @param {Array<{key: string, value: string}>} updates
 * @param {string} updatedBy - User ObjectId string
 * @returns {{ updated: string[], requiresRestart: string[] }}
 */
export async function updateConfigs(updates, updatedBy) {
  const updated = [];
  const requiresRestart = [];

  for (const { key, value } of updates) {
    const def = PREDEFINED_CONFIGS.find(d => d.key === key);
    if (!def || value === undefined || value === null) continue;
    if (!value.trim()) continue; // skip blanks

    const storedValue = def.isSecret ? encrypt(value.trim()) : value.trim();

    await AppConfig.findOneAndUpdate(
      { key },
      {
        key,
        value: storedValue,
        category: def.category,
        label: def.label,
        description: def.description,
        isSecret: def.isSecret,
        isEncrypted: def.isSecret,
        updatedBy: updatedBy || null,
      },
      { upsert: true, new: true },
    );

    // Hot-reload into process.env so subsequent reads pick up new value
    process.env[key] = value.trim();

    updated.push(key);
    if (REQUIRES_RESTART.has(key)) requiresRestart.push(key);
  }

  // After updating Cloudinary credentials, reset its configured flag so it
  // re-initializes on the next upload call (cloudinary.js uses lazy init).
  const cloudinaryKeys = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
  if (updates.some(u => cloudinaryKeys.includes(u.key))) {
    try {
      const { resetCloudinaryConfig } = await import('../../config/cloudinary.js');
      resetCloudinaryConfig?.();
    } catch { /* non-critical */ }
  }

  // After updating Stripe credentials, reset its instance so it re-initializes
  // on the next payment call (stripe.js uses lazy init).
  const stripeKeys = ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'];
  if (updates.some(u => stripeKeys.includes(u.key))) {
    try {
      const { resetStripeConfig } = await import('../../config/stripe.js');
      resetStripeConfig?.();
    } catch { /* non-critical */ }
  }

  return { updated, requiresRestart };
}

export async function getSocialLinks() {
  const socialKeys = PREDEFINED_CONFIGS.filter(c => c.category === 'social').map(c => c.key);
  const dbConfigs = await AppConfig.find({ key: { $in: socialKeys }, value: { $ne: '' } }).lean();
  const links = {};
  for (const config of dbConfigs) {
    const value = config.isEncrypted ? decrypt(config.value) : config.value;
    if (value) {
      const name = config.key.replace('SOCIAL_', '').replace('_URL', '').toLowerCase();
      links[name] = value;
    }
  }
  return links;
}

const PLACEHOLDER_PATTERNS = ['placeholder', 'your_', '_here', 'changeme', 'example', 'sk_test_placeholder', 'whsec_placeholder', 're_placeholder'];

function isPlaceholderValue(val) {
  if (!val) return true;
  const lower = val.toLowerCase();
  return PLACEHOLDER_PATTERNS.some(p => lower.includes(p));
}

/**
 * Called at server startup (after DB connects) to load persisted config into process.env.
 * DB values override placeholder values from .env — real env values take precedence.
 */
export async function loadConfigIntoEnv() {
  try {
    const dbConfigs = await AppConfig.find({ value: { $ne: '' } }).lean();
    let loaded = 0;

    for (const config of dbConfigs) {
      const existingVal = process.env[config.key];
      // Skip if a real (non-placeholder) value is already set in the environment
      if (existingVal && !isPlaceholderValue(existingVal)) continue;

      const value = config.isEncrypted ? decrypt(config.value) : config.value;
      if (value) {
        process.env[config.key] = value;
        loaded++;
      }
    }

    if (loaded > 0) {
      console.log(`⚙️  Loaded ${loaded} config entries from database into process.env`);
    }
  } catch (err) {
    console.error('⚠️  Failed to load config from DB:', err.message);
  }
}
