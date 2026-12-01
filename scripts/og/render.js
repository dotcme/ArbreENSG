// Rend scripts/og/og-image.html en public/og-image.png (1200 × 630) avec un
// Chrome/Chromium headless. Choisir le binaire avec CHROME=/chemin/vers/chrome.
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const template = fileURLToPath(new URL('./og-image.html', import.meta.url));
const output = fileURLToPath(new URL('../../public/og-image.png', import.meta.url));
const candidates = [process.env.CHROME, 'chromium', 'chromium-browser', 'google-chrome-stable', 'google-chrome']
  .filter(Boolean);

const args = [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--allow-file-access-from-files',
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  // Laisse le temps aux polices Google Fonts de se charger.
  '--virtual-time-budget=8000',
  `--screenshot=${output}`,
  pathToFileURL(template).href,
];

for (const binary of candidates) {
  try {
    execFileSync(binary, args, { stdio: 'ignore' });
    console.log(`Image écrite dans ${output}`);
    process.exit(0);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
console.error('Chrome ou Chromium introuvable : définir CHROME=/chemin/vers/chrome.');
process.exit(1);
