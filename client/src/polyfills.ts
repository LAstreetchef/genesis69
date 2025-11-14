// Browser polyfills for Solana libraries
import { Buffer as BufferPolyfill } from "buffer/";

// Add Buffer to global scope
(globalThis as any).Buffer = BufferPolyfill;
(globalThis as any).global = globalThis;
(globalThis as any).process = { env: {} };

export {};
