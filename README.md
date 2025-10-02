# 🎨 Art Board

A simple, modern web application for tracking your artistic progress. Upload and organize your artwork with ease! Optimized for Cloudflare Pages hosting.

## Features

- **📁 Easy Upload**: Drag & drop or click to upload images
- **🖼️ Gallery View**: Beautiful grid layout to showcase your art
- **📝 Progress Tracking**: Add titles, descriptions, and timestamps
- **🔍 Search & Sort**: Find your artwork quickly
- **💾 Data Export/Import**: Backup and restore your collection
- **📱 Responsive Design**: Works on desktop and mobile
- **🎨 Modern UI**: Clean, beautiful interface
- **⚡ Performance Optimized**: Fast loading with Cloudflare CDN
- **🔄 Auto Compression**: Images are automatically compressed for better performance

## Getting Started

### Option 1: Deploy to Cloudflare Pages (Recommended)

1. **Fork this repository** to your GitHub account
2. **Go to Cloudflare Dashboard** → **Pages** → **Create a project**
3. **Connect to Git** and select your forked repository
4. **Configure build settings**:
   - Build command: `npm run build`
   - Build output directory: (leave empty)
   - Root directory: (leave empty)
5. **Deploy** - Your site will be live at `https://your-project-name.pages.dev`
6. **Optional**: Add a custom domain in the Pages settings

### Option 2: Use as GitHub Pages

1. Fork this repository
2. Go to your repository settings
3. Scroll down to "Pages" section
4. Select "Deploy from a branch" and choose "main"
5. Your site will be available at `https://yourusername.github.io/ArtBoard`

### Option 3: Run Locally

1. Clone or download this repository
2. Run `npm run build` to build the project
3. Open `index.html` in your web browser
4. Start uploading your artwork!

### Development

For development and customization, see [DEVELOPMENT.md](DEVELOPMENT.md) for detailed instructions.

## How to Use

1. **Upload Images**: Drag and drop images onto the upload area or click to browse
2. **View Gallery**: Your images will appear in a beautiful grid layout
3. **Add Details**: Click on any image to view details and add/edit title and description
4. **Search**: Use the search box to find specific images
5. **Sort**: Sort by newest, oldest, or title
6. **Backup**: Export your data to keep it safe, or import from a previous backup

## Supported Formats

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

## Data Storage

Your images and metadata are stored locally in your browser using localStorage. This means:
- ✅ **No server required** - Everything runs client-side
- ✅ **Works offline** - No internet needed after initial load
- ✅ **Your data stays private** - Never leaves your device
- ⚠️ **Data is tied to your browser/device** - Use export/import to backup

## Backup & Restore

- **Export**: Click "Export Data" to download a JSON backup file
- **Import**: Click "Import Data" to restore from a backup file
- **Recommendation**: Export your data regularly to avoid losing your collection

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers

## Technical Details

- **Frontend**: Pure HTML5, CSS3, JavaScript (no frameworks)
- **Storage**: Browser localStorage with compression
- **Hosting**: Cloudflare Pages (global CDN)
- **Performance**: Optimized with service workers, lazy loading, and image compression
- **Responsive**: Mobile-first design with CSS custom properties
- **Caching**: Intelligent caching headers for optimal performance
- **Security**: Security headers and best practices

## Cloudflare Pages Advantages

- **🌍 Global CDN**: Your site is served from 200+ locations worldwide
- **⚡ Lightning Fast**: Sub-100ms response times globally
- **🔄 Auto Deploy**: Automatic deployments on git push
- **🛡️ Security**: Built-in DDoS protection and security features
- **📊 Analytics**: Built-in web analytics
- **🔧 Easy Configuration**: Simple setup with wrangler.toml
- **💾 Unlimited Bandwidth**: No bandwidth restrictions
- **🔒 Free SSL**: Automatic HTTPS certificates

## Customization

You can easily customize the appearance by editing `styles.css`:
- Change colors in the CSS custom properties (`:root` section)
- Modify the layout in the grid sections
- Update fonts and spacing
- Adjust the glass morphism effects

## Troubleshooting

### Images not loading?
- Check that your images are in supported formats
- Ensure images aren't too large (browsers have storage limits)
- Try refreshing the page
- Images are automatically compressed to 1200px max dimension

### Data not saving?
- Check if your browser allows localStorage
- Clear browser cache and try again
- Export your data as a backup
- Service worker may be caching old data - try hard refresh (Ctrl+F5)

### Performance issues?
- Large images are automatically compressed for better performance
- Service worker provides offline caching
- Lazy loading improves initial page load
- Export and re-import data to clean up storage

### Cloudflare Pages deployment issues?
- Ensure all files are in the root directory
- Check that `_headers` and `_redirects` files are present
- Verify build settings are empty (no build command needed)
- Check Cloudflare Pages dashboard for deployment logs

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is open source and available under the [MIT License](LICENSE).

---

Made with ❤️ for artists who want to track their progress
