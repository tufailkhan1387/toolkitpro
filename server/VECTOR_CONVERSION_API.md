## Backend Conversion Functions - Technical Reference

### vectorConversionController.js

#### 1. convertSvgToImage(file, format)
**Converts SVG to raster image using Sharp**

```javascript
// Implementation Details
- Reads SVG file as buffer
- Sets density to 300 DPI
- Applies format-specific settings
- Returns optimized image

// Supported Formats:
- PNG: Lossless, quality=95, compression=9
- JPG: Lossy, quality=95, progressive
- WebP: Quality=95

// Error Handling:
- Validates format
- Cleans up input file
- Returns detailed error messages
```

**Usage:**
```javascript
const result = await convertSvgToImage(file, 'png');
// Returns: { success, filename, path, format, size, sizeKB }
```

---

#### 2. convertEpsToImage(file, format)
**Converts EPS to raster image using Ghostscript**

```javascript
// Implementation Details
- Uses child_process to run Ghostscript
- Converts to PNG first via Ghostscript
- Then converts to target format if needed
- Cleans up temporary files

// Ghostscript Command:
gs -q -dNOPAUSE -dBATCH \
   -r300x300 \
   -sDEVICE=pngalpha \
   -sOutputFile="output.png" \
   "input.eps"

// Error Handling:
- Timeout detection (10s)
- Ghostscript error catching
- Temp file cleanup on failure
- Specific error messages
```

**Usage:**
```javascript
const result = await convertEpsToImage(file, 'jpg');
// Returns: { success, filename, path, format, size, sizeKB }
```

---

#### 3. convertVectorToImage(file, format)
**Auto-detects file type and converts appropriately**

```javascript
// Detection Logic:
if (fileExtension === 'svg' || mimeType === 'image/svg+xml') {
  return await convertSvgToImage(file, format);
} else if (fileExtension === 'eps' || mimeType === 'application/postscript') {
  return await convertEpsToImage(file, format);
} else {
  throw new Error('Unsupported file type');
}
```

**Usage:**
```javascript
const result = await convertVectorToImage(file, 'webp');
// Automatically handles SVG or EPS
```

---

#### 4. cleanupOldFiles()
**Removes temporary files older than 24 hours**

```javascript
// Schedule:
setInterval(cleanupOldFiles, 6 * 60 * 60 * 1000);
// Runs every 6 hours

// Logic:
- Lists all files in uploads directory
- Checks file modification time
- Deletes files older than 24 hours
- Non-blocking, error-tolerant

// Benefits:
- Prevents disk space overflow
- Automatic maintenance
- No manual intervention needed
```

---

### vectorConversionRoutes.js

#### Endpoint: POST /api/vector/convert
**Universal conversion endpoint**

**Request:**
```json
{
  "file": "[multipart file]",
  "format": "png|jpg|webp"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Conversion successful",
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

**Response (Error):**
```json
{
  "success": false,
  "error": "Unsupported file type: XYZ. Only SVG and EPS files are allowed."
}
```

---

#### Endpoint: POST /api/vector/svg-to-image
**SVG-specific conversion**

**Features:**
- Only accepts SVG files
- Three output formats
- 300 DPI resolution
- High-quality output

---

#### Endpoint: POST /api/vector/eps-to-image
**EPS-specific conversion**

**Features:**
- Requires Ghostscript
- Professional print quality (300 DPI)
- Supports three formats
- Transparency preservation

---

### Quality Settings Configuration

```javascript
const QUALITY_SETTINGS = {
  density: 300,              // DPI for high quality (150-600)
  quality: 95,               // Compression quality (0-100)
  formats: [                 // Supported formats
    'png',                   // Lossless format
    'jpg',                   // Lossy format
    'webp'                   // Modern format
  ]
};
```

**Sharp PNG Options:**
```javascript
.png({ 
  quality: 95,              // Quality setting (only for PNG)
  compressionLevel: 9       // Max compression (0-9)
})
```

**Sharp JPG Options:**
```javascript
.jpeg({ 
  quality: 95,              // Quality setting (0-100)
  progressive: true         // Progressive JPEG
})
```

**Sharp WebP Options:**
```javascript
.webp({ 
  quality: 95               // Quality setting (0-100)
})
```

---

### Error Handling Strategy

**File Upload Errors:**
- Missing file check
- File size validation (50MB limit)
- MIME type validation
- File extension check

**Processing Errors:**
- Canvas context failure
- Image data extraction failure
- Ghostscript execution failure
- Timeout detection (10s)

**Output Errors:**
- Failed to create output
- File writing failure
- Size retrieval failure

**Error Messages:**
- User-friendly descriptions
- Technical details in logs
- Actionable suggestions
- Troubleshooting tips

---

### File Storage

**Upload Directory:** `server/uploads/`

**File Naming Convention:**
```
[timestamp]_[randomString].[extension]
Example: 1713193200_abc123xyz789.png
```

**File Lifecycle:**
1. Upload → Stored in temp location
2. Processing → Converted to target format
3. Storage → Moved to uploads directory
4. Serving → Available via /uploads/ route
5. Cleanup → Deleted after 24 hours

---

### Performance Optimizations

**Sharp Settings:**
- Density: 300 DPI (balanced quality/size)
- Compression: 9 (maximum for PNG)
- Progressive: True (for JPG)
- Quality: 95 (excellent while reducing size)

**Ghostscript Settings:**
- Quiet mode (-q)
- No pause (-dNOPAUSE)
- Batch mode (-dBATCH)
- 300x300 DPI resolution

**Multer Settings:**
- Single file upload
- Disk storage (not memory)
- 50MB file size limit
- Automatic temp file cleanup

---

### Monitoring & Logging

**What Gets Logged:**
- Conversion start/completion
- File sizes and formats
- Errors with full stack traces
- Cleanup operations
- Processing duration

**Log Location:**
- Server console output
- Browser console (frontend errors)
- Error logs (if configured)

**Metrics to Track:**
- Conversion success rate
- Average processing time
- File size distribution
- Format popularity
- Error frequency

---

### Security Best Practices

**Implemented:**
- File type validation
- MIME type checking
- File size limits
- Temporary file cleanup
- Error message sanitization

**Recommended for Production:**
- Add authentication to endpoints
- Implement rate limiting
- Add virus scanning
- Validate image dimensions
- Log all conversions
- Monitor disk space
- Set up alerts for errors
- Implement IP whitelisting
- Use HTTPS only
- Add CORS restrictions

---

### Database Considerations (Optional)

Could add tracking:
```sql
CREATE TABLE conversions (
  id INTEGER PRIMARY KEY,
  source_file VARCHAR(255),
  source_format VARCHAR(10),
  target_format VARCHAR(10),
  file_size INTEGER,
  processing_time INTEGER,
  status VARCHAR(20),
  user_id INTEGER,
  created_at TIMESTAMP,
  ip_address VARCHAR(45)
);
```

---

### Future Enhancement Ideas

1. **Caching Layer:**
   - Store frequently converted files
   - Calculate content hash
   - Return cached result if available

2. **Queue System:**
   - Use Bull or RabbitMQ
   - Handle large batch uploads
   - Progress tracking

3. **Webhooks:**
   - Notify when conversion complete
   - Send to external service
   - async/await pattern

4. **Advanced Formats:**
   - AVIF support
   - TIFF support
   - HEIC support

5. **Image Manipulation:**
   - Resize options
   - Crop options
   - Effect filters
   - Batch processing

6. **CloudStorage:**
   - AWS S3 integration
   - Google Cloud Storage
   - Generate signed URLs

---

### Testing Checklist

- [ ] Test SVG → PNG conversion
- [ ] Test SVG → JPG conversion
- [ ] Test SVG → WebP conversion
- [ ] Test EPS → PNG conversion (requires Ghostscript)
- [ ] Test EPS → JPG conversion (requires Ghostscript)
- [ ] Test EPS → WebP conversion (requires Ghostscript)
- [ ] Test file size validation (>50MB)
- [ ] Test invalid file format
- [ ] Test invalid format parameter
- [ ] Test missing file
- [ ] Test concurrent uploads
- [ ] Test file cleanup (wait 24 hours)
- [ ] Test error messages
- [ ] Test download links
- [ ] Test timeout handling

---

## Version History

- **v1.0.0** - Initial implementation with SVG and EPS support
  - Sharp library for SVG processing
  - Ghostscript for EPS processing
  - Multiple format support (PNG, JPG, WebP)
  - Automatic cleanup
  - Error handling
