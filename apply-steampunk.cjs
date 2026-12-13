const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        if (isDirectory) {
            walkDir(dirPath, callback);
        } else {
            callback(path.join(dir, f));
        }
    });
}

const replacements = [
    ['cyan-600', 'amber-700'],
    ['cyan-500', 'amber-600'],
    ['cyan-400', 'amber-500'],
    ['cyan-300', 'amber-400'],
    ['cyan-900', 'amber-900'],
    ['cyan-950', 'amber-950'],
    ['slate-950', 'stone-950'],
    ['slate-900', 'stone-900'],
    ['slate-800', 'stone-800'],
    ['slate-700', 'stone-700'],
    ['slate-600', 'stone-600'],
    ['slate-500', 'stone-500'],
    ['slate-400', 'stone-400'],
    ['slate-300', 'stone-300'],
    ['slate-200', 'stone-200'],
    ['slate-100', 'stone-100'],
    ['slate-50', 'stone-50'],
    ['shadow-cyan-500', 'shadow-amber-700'],
    ['shadow-cyan-900', 'shadow-amber-900'],
    ['ring-cyan-500', 'ring-amber-600'],
    ['from-cyan-500', 'from-amber-600'],
    ['via-cyan-500', 'via-amber-600'],
    ['to-cyan-500', 'to-amber-600'],
    ['from-cyan-900', 'from-amber-900'],
    ['to-cyan-900', 'to-amber-900'],
    ['border-cyan-500', 'border-amber-600'],
    ['border-cyan-400', 'border-amber-500'],
    ['border-cyan-300', 'border-amber-400'],
    ['bg-cyan-600', 'bg-amber-700'],
    ['bg-cyan-500', 'bg-amber-600'],
    ['text-cyan-500', 'text-amber-600'],
    ['text-cyan-400', 'text-amber-500'],
    ['text-cyan-300', 'text-amber-400'],
    ['hover:text-cyan-400', 'hover:text-amber-500'],
    ['hover:text-cyan-300', 'hover:text-amber-400'],
    ['hover:bg-cyan-600', 'hover:bg-amber-700'],
    ['hover:bg-cyan-500', 'hover:bg-amber-600'],
    ['focus:border-cyan-500', 'focus:border-amber-600'],
    ['focus:ring-cyan-500', 'focus:ring-amber-600'],
    ['bg-grid-pattern', 'bg-steampunk-grid'],
    ['bg-dots-pattern', 'bg-steampunk-dots'],
    ['bg-stripes-pattern', 'bg-steampunk-stripes'],
    ['bg-checkered-pattern', 'bg-steampunk-checkered'],
    ['bg-cool-gradient', 'bg-steampunk-gradient'],
    ['bg-box-gradient', 'bg-steampunk-box'],
    ['bg-holographic', 'bg-steampunk-holo'],
];

function processFile(filePath) {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts') && !filePath.endsWith('.css') && !filePath.endsWith('.html')) return;
    if (filePath.includes('node_modules')) return;
    
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    for (const [search, replace] of replacements) {
        content = content.split(search).join(replace);
    }
    
    if (content !== original) {
        fs.writeFileSync(filePath, content);
        console.log(`Updated ${filePath}`);
    }
}

walkDir('.', processFile);
processFile('./index.html');
