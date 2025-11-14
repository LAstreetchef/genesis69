/**
 * Environment-aware crypto utilities
 * Works in both Node.js and browser environments
 */

// Detect environment
const isBrowser = typeof window !== 'undefined';

/**
 * Interface representing the canonicalized water quality test data for hashing
 */
export interface CanonicalTestData {
  testDate: string;
  labName: string;
  labCertNumber: string | null;
  testType: string;
  phLevel: number | null;
  totalHardness: number | null;
  chlorineLevel: number | null;
  ironLevel: number | null;
  bacteriaCount: number | null;
  nitrateLevel: number | null;
  leadLevel: number | null;
  arsenicLevel: number | null;
  tdsLevel: number | null;
  turbidity: number | null;
  overallGrade: string;
  epaCompliant: boolean;
  whoCompliant: boolean;
  notes: string | null;
}

/**
 * Creates canonical JSON string from water quality test data.
 * Uses deterministic key ordering and null handling for consistent hashing.
 * 
 * @param testData - Water quality test parameters
 * @returns Canonical JSON string ready for hashing
 */
export function createCanonicalJSON(testData: CanonicalTestData): string {
  // Ensure consistent date format (ISO string, truncated to date only)
  const canonicalDate = typeof testData.testDate === 'string' 
    ? testData.testDate.split('T')[0] 
    : new Date(testData.testDate).toISOString().split('T')[0];

  // Build canonical object with sorted keys
  const canonical = {
    arsenicLevel: testData.arsenicLevel,
    bacteriaCount: testData.bacteriaCount,
    chlorineLevel: testData.chlorineLevel,
    epaCompliant: testData.epaCompliant,
    ironLevel: testData.ironLevel,
    labCertNumber: testData.labCertNumber,
    labName: testData.labName,
    leadLevel: testData.leadLevel,
    nitrateLevel: testData.nitrateLevel,
    notes: testData.notes,
    overallGrade: testData.overallGrade,
    phLevel: testData.phLevel,
    tdsLevel: testData.tdsLevel,
    testDate: canonicalDate,
    testType: testData.testType,
    totalHardness: testData.totalHardness,
    turbidity: testData.turbidity,
    whoCompliant: testData.whoCompliant,
  };

  // Stringify with no whitespace for consistency
  return JSON.stringify(canonical);
}

/**
 * Computes SHA-256 hash of water quality test data (Node.js only).
 * Use computeTestHashUniversal for cross-environment support.
 * 
 * @param testData - Water quality test parameters
 * @returns SHA-256 hash as hexadecimal string
 */
export function computeTestHash(testData: CanonicalTestData): string {
  if (isBrowser) {
    throw new Error('computeTestHash is only available in Node.js. Use computeTestHashBrowser or computeTestHashUniversal instead.');
  }
  
  // Dynamic import for Node.js environment only
  const crypto = require('crypto');
  const canonicalJSON = createCanonicalJSON(testData);
  const hash = crypto.createHash('sha256').update(canonicalJSON).digest('hex');
  return hash;
}

/**
 * Verifies that a given hash matches the test data.
 * Used for client-side verification of on-chain attestations.
 * 
 * @param testData - Water quality test parameters
 * @param expectedHash - The hash to verify against
 * @returns true if hash matches, false otherwise
 */
export function verifyTestHash(testData: CanonicalTestData, expectedHash: string): boolean {
  const computedHash = computeTestHash(testData);
  return computedHash === expectedHash;
}

/**
 * Browser-compatible version of hash computation (uses Web Crypto API)
 */
export async function computeTestHashBrowser(testData: CanonicalTestData): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto API not available in this environment');
  }
  
  const canonicalJSON = createCanonicalJSON(testData);
  const encoder = new TextEncoder();
  const data = encoder.encode(canonicalJSON);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hash;
}

/**
 * Universal hash computation that works in both Node.js and browser
 * Automatically detects environment and uses appropriate API
 */
export async function computeTestHashUniversal(testData: CanonicalTestData): Promise<string> {
  if (isBrowser) {
    return computeTestHashBrowser(testData);
  } else {
    return computeTestHash(testData);
  }
}

/**
 * Browser-compatible verification
 */
export async function verifyTestHashBrowser(testData: CanonicalTestData, expectedHash: string): Promise<boolean> {
  const computedHash = await computeTestHashBrowser(testData);
  return computedHash === expectedHash;
}

/**
 * Universal verification that works in both Node.js and browser
 */
export async function verifyTestHashUniversal(testData: CanonicalTestData, expectedHash: string): Promise<boolean> {
  const computedHash = await computeTestHashUniversal(testData);
  return computedHash === expectedHash;
}
