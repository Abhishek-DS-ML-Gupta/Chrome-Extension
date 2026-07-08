import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const manifestPath = path.join(__dirname, 'public', 'manifest.json');
const distPath = path.join(__dirname, 'dist', 'manifest.json');

try {
  fs.copyFileSync(manifestPath, distPath);
  console.log('✓ Manifest copied to dist/');
  
  // Create icons directory
  const iconsDir = path.join(__dirname, 'dist', 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
    console.log('✓ Icons directory created');
  }
} catch (err) {
  console.error('✗ Post-build error:', err instanceof Error ? err.message : err);
  process.exit(1);
}
