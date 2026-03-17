import { clsx, type ClassValue } from 'clsx';

/**
 * Utility function to join class names conditionally.
 * Accepts any number of arguments and returns an empty string if none provided.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
