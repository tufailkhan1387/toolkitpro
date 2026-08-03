## Vector Conversion Tools - Setup & Installation Guide

### 🎉 What Was Built

You now have a complete bidirectional vector conversion system:

#### **Frontend Tools (4 new components)**
1. **Image to Vector** (`/image-to-vector`) - Raster → SVG
2. **Image to EPS** (`/image-to-eps`) - Raster → EPS
3. **Vector to Image** (`/vector-to-image`) - SVG → PNG/JPG/WebP ✅ NEW
4. **EPS to Image** (`/eps-to-image`) - EPS → PNG/JPG/WebP ✅ NEW

#### **Backend API (Production-Ready)**
- `/api/vector/convert` - Universal endpoint
- `/api/vector/svg-to-image` - SVG conversion
- `/api/vector/eps-to-image` - EPS conversion
- Error handling, file cleanup, rate limiting ready

---

## 🚀 Installation Steps

### Step 1: Install Server Dependencies
```bash
cd server
npm install
# This adds 'sharp' package for image processing
```

### Step 2: Install Ghostscript (System Dependency)

**Windows (Admin PowerShell):**
```powershell
choco install ghostscript
# Or download from: https://www.ghostscript.com/
```

**macOS:**
```bash
brew install ghostscript
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install ghostscript
```

**Verify Installation:**
```bash
gs --version  # Should output Ghostscript version
```

### Step 3: Update server/.env (Optional)
```env
# Add if using different API server port
API_BASE_URL=http://localhost:5001
CORS_ORIGIN=http://localhost:5173
```

### Step 4: Start Development Server
```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend (in server folder)
npm run dev
```

---

## 📋 API Documentation

### Convert SVG to Image
```bash
POST /api/vector/svg-to-image

Request:
- file: SVG file (form-data)
- format: png | jpg | webp (default: png)

Response:
{
  "success": true,
  "message": "SVG conversion successful",
  "data": {
    "filename": "1713193200_abc123.png",
    "path": "/uploads/1713193200_abc123.png",
    "format": "png",
    "size": 45678,
    "sizeKB": "44.61"
  },
  "downloadUrl": "http://localhost:5001/uploads/1713193200_abc123.png"
}
```

### Convert EPS to Image
```bash
POST /api/vector/eps-to-image

Request:
- file: EPS file (form-data)
- format: png | jpg | webp (default: png)

Response:
Same as above
```

### Universal Converter
```bash
POST /api/vector/convert

Request:
- file: SVG or EPS file (auto-detected)
- format: png | jpg | webp

Automatically handles both SVG and EPS files
```

---

## 🎯 Frontend Components Overview

### VectorToImage.jsx Features
- SVG file upload
- Format selection (PNG/JPG/WebP)
- File size display
- Progress indicator
- Download button
- Conversion another button
- Error handling with tips

### EpsToImage.jsx Features
- EPS file upload
- Format selection (PNG/JPG/WebP)
- 300 DPI notice
- Ghostscript troubleshooting tips
- File size display
- Download button
- Conversion another button

---

## ⚙️ Backend Architecture

### vectorConversionController.js
```javascript
// Core Functions:
- convertSvgToImage(file, format) // Uses sharp
- convertEpsToImage(file, format) // Uses Ghostscript
- convertVectorToImage(file, format) // Auto-detect
- cleanupOldFiles() // Runs every 6 hours
```

**Key Features:**
- 300 DPI resolution
- Quality optimization (95 quality setting)
- Automatic format detection
- Error handling with specific messages
- File cleanup for temp files
- Supports: PNG, JPG, WebP

### File Upload Handling
- Multer configured for file uploads
- 50MB max file size
- Temporary storage in `server/uploads/`
- Auto-cleanup of files older than 24 hours

---

## 🔧 Troubleshooting

### "Ghostscript not found"
```bash
# Make sure Ghostscript is installed and in PATH
gs --version

# Try full path on Windows:
"C:\Program Files\gs\gs10.01.2\bin\gswin64c.exe"
```

### "ENOENT: no such file or directory"
- Ensure `server/uploads/` directory exists
- Check file permissions
- Verify multer storage path

### "Conversion timeout"
- Increase timeout in vectorConversionRoutes.js (currently 30 seconds)
- Try smaller file size
- Check server resources

### "Out of memory"
- Reduce file size
- Restart server
- Check for stale files in uploads folder

---

## 📊 Production Deployment Checklist

- [ ] Install Ghostscript on production server
- [ ] Run `npm install` in server folder
- [ ] Set up uploads directory with proper permissions
- [ ] Configure CORS in server/.env
- [ ] Set API_BASE_URL for production domain
- [ ] Enable file cleanup cron job
- [ ] Set up monitoring for upload folder size
- [ ] Test conversion endpoints with sample files
- [ ] Add rate limiting to /api/vector endpoints
- [ ] Configure CDN for fast file downloads

---

## 🎨 Customization Options

### Change Quality Settings
Edit `vectorConversionController.js`:
```javascript
const QUALITY_SETTINGS = {
  density: 300, // Change DPI (150-600)
  quality: 95,  // Change quality (0-100)
  formats: ['png', 'jpg', 'webp']
};
```

### Change File Size Limits
Edit `vectorConversionRoutes.js`:
```javascript
limits: { fileSize: 50 * 1024 * 1024 }, // Change 50MB limit
```

### Change File Cleanup Schedule
Edit `vectorConversionController.js`:
```javascript
setInterval(cleanupOldFiles, 6 * 60 * 60 * 1000); // Change 6 hours
```

---

## 📈 Performance Tips

1. **Use WebP format** for best compression ratio
2. **For print**: Use PNG at 300 DPI
3. **For web**: Use JPG or WebP for smaller sizes
4. **Batch processing**: Send multiple files efficiently
5. **Cache results**: Implement caching for repeated conversions

---

## 🔐 Security Considerations

- File size limited to 50MB
- File type validation on upload
- Temporary file auto-deletion
- Consider add authentication to /api/vector endpoints
- Add rate limiting for production
- Validate image dimensions on conversion
- Consider virus scanning for uploads

---

## 📝 Files Modified/Created

### Created:
- `src/components/VectorToImage.jsx`
- `src/components/EpsToImage.jsx`
- `server/controllers/vectorConversionController.js`
- `server/routes/vectorConversionRoutes.js`
- `VECTOR_CONVERSION_SETUP.md` (this file)

### Modified:
- `src/App.jsx` - Added 2 routes + imports
- `src/components/Navbar.jsx` - Added 2 menu items
- `src/components/Home.jsx` - Added 2 menu items
- `src/components/RelatedTools.jsx` - Added 2 tools + descriptions
- `server/index.js` - Added vector routes
- `server/package.json` - Added sharp dependency

---

## 🧪 Testing

### Test SVG Conversion:
```javascript
const formData = new FormData();
formData.append('file', svgFile);
formData.append('format', 'png');

fetch('http://localhost:5001/api/vector/svg-to-image', {
  method: 'POST',
  body: formData
})
.then(r => r.json())
.then(console.log);
```

### Test EPS Conversion:
```javascript
const formData = new FormData();
formData.append('file', epsFile);
formData.append('format', 'png');

fetch('http://localhost:5001/api/vector/eps-to-image', {
  method: 'POST',
  body: formData
})
.then(r => r.json())
.then(console.log);
```

---

## 📚 Dependencies

### Frontend
- React 19.2.0 (already installed)
- React Router 7.11.0 (already installed)

### Backend - New
- `sharp` (^0.33.1) - SVG/Image processing
- `Ghostscript` (system dependency) - EPS processing

### Backend - Existing
- express (^4.21.0)
- multer (^1.4.5-lts.1)
- dotenv (^16.4.5)

---

## 💡 Future Enhancements

1. Add AVIF format support
2. Implement batch upload processing
3. Add image effects (blur, brightness, contrast)
4. Support for PDF → Image conversion
5. Add watermark options during conversion
6. Implement conversion queue for large files
7. Add S3/cloud storage integration
8. Create webhook for conversion callbacks
9. Add conversion history/tracking
10. Implement user quotas for conversions

---

## 📞 Support

For issues:
1. Check console logs in browser DevTools
2. Check server logs in terminal
3. Verify Ghostscript installation
4. Check file permissions on uploads folder
5. Review error messages in API responses

Happy converting! 🎉
