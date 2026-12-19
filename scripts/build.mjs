import { mkdir } from 'node:fs/promises';
import path from 'node:path';

// Static pages deploy once; new content is stored in Netlify Blobs.
const source = path.resolve('public');
await mkdir(source, { recursive: true });
console.log('Daily Art Inspiration static frontend is ready.');
