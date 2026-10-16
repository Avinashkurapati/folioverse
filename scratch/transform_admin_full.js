import fs from 'fs';
import path from 'path';

const filePath = path.resolve('client/src/components/admin/AdminDashboard.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// Global raw color code replacements
content = content.replace(/#e8e1d5/g, 'rgba(255,255,255,0.7)');
content = content.replace(/#272d36/g, 'rgba(255,255,255,0.1)');
content = content.replace(/#f0e9df/g, 'rgba(255,255,255,0.6)');
content = content.replace(/#f0eae0/g, 'rgba(255,255,255,0.6)');
content = content.replace(/#242a33/g, 'rgba(255,255,255,0.08)');
content = content.replace(/#ea580c/g, '#f59e0b');
content = content.replace(/#c2410c/g, '#d97706');
content = content.replace(/#1c2128/g, 'rgba(15,23,42,0.6)');
content = content.replace(/#ede6da/g, 'rgba(255,255,255,0.7)');
content = content.replace(/#303844/g, 'rgba(255,255,255,0.12)');
content = content.replace(/#2c333e/g, 'rgba(255,255,255,0.1)');
content = content.replace(/#181c22/g, 'rgba(15,23,42,0.65)');

fs.writeFileSync(filePath, content, 'utf-8');
console.log('All legacy hexes cleaned up in AdminDashboard.tsx!');
