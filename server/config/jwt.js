/**
 * Returns the JWT signing secret from environment variables.
 * Fails fast when JWT_SECRET is not configured.
 */
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  return secret;
};
