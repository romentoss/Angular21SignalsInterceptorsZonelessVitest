import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envFile = path.join(__dirname, '../src/environments/environment.ts');
const content = `export const environment = {
  production: false,
  apiNinjasKey: '${process.env.API_NINJAS_KEY || 'your_api_key_here'}'
};
`;

fs.writeFileSync(envFile, content);
console.log('Environment file generated from .env');