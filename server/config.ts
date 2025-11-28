import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const LM_STUDIO_URL = 'http://127.0.0.1:1234';
export const DATA_DIR = join(__dirname, '..', 'data');
export const BOTS_DIR = join(DATA_DIR, 'bots');
export const MEMORY_DIR = join(DATA_DIR, 'memory');

