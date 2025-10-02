#!/usr/bin/env node

/**
 * Build script for Art Board
 * Copies source files to root directory for deployment
 */

const fs = require('fs');
const path = require('path');

const srcDir = './src';
const distDir = './';

// Files to copy from src to root
const filesToCopy = [
    'index.html',
    'styles.css',
    'js/script.js'
];

// Directories to create
const dirsToCreate = [
    'js'
];

console.log('🎨 Building Art Board...');

// Create directories
dirsToCreate.forEach(dir => {
    const dirPath = path.join(distDir, dir);
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`📁 Created directory: ${dir}`);
    }
});

// Copy files
filesToCopy.forEach(file => {
    const srcPath = path.join(srcDir, file);
    const distPath = path.join(distDir, file);
    
    if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, distPath);
        console.log(`📄 Copied: ${file}`);
    } else {
        console.warn(`⚠️  File not found: ${srcPath}`);
    }
});

console.log('✅ Build complete!');
console.log('📦 Ready for deployment to Cloudflare Pages');
