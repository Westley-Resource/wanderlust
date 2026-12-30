import { parseFrontmatter, publicFeed } from './public-feed.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const contentDir = path.join(__dirname, '../src/content');
const outputDir = path.join(__dirname, '../public');
const outputFile = path.join(outputDir, 'blog-metadata.json');

// Ensure public directory exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

const entries = [];

try {
    const files = fs.readdirSync(contentDir);

    files.forEach(file => {
        if (path.extname(file) === '.md') {
            const filePath = path.join(contentDir, file);
            const content = fs.readFileSync(filePath, 'utf-8');
            const frontmatter = parseFrontmatter(content);
            const slug = path.basename(file, '.md');

            entries.push([slug, frontmatter]);
        }
    });

    const metadata = publicFeed(entries);
    if (!Object.keys(metadata).length) throw new Error('Refusing to publish an empty feed');
    fs.writeFileSync(outputFile, JSON.stringify(metadata, null, 2));
    console.log(`Successfully generated metadata for ${Object.keys(metadata).length} posts to ${outputFile}`);

} catch (error) {
    console.error('Error generating metadata:', error);
    process.exit(1);
}
