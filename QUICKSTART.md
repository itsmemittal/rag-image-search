# Quick Start Guide

Get your Face Search System up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install required packages
pip install -r requirements.txt
```

**Note:** First-time installation may take 5-10 minutes as it downloads face recognition models (~500MB).

## Step 2: Start the Server

### Option A: Using the run script (Easiest)

**macOS/Linux:**
```bash
./run.sh
```

**Windows:**
```batch
run.bat
```

### Option B: Manually

```bash
cd backend
python main.py
```

The server will start at `http://localhost:8000`

## Step 3: Test the System (Optional)

Before using the application, you can run the test suite:

```bash
python test_system.py
```

This will verify all components are working correctly.

## Step 4: Use the Application

### Upload Images

1. Open `http://localhost:8000` in your browser
2. Click on the **Upload** tab
3. Drag & drop images or click to browse
4. Upload images containing faces (JPEG, PNG, WebP, BMP)

### Index Images

1. Go to the **Index** tab
2. Click **"Index All Images"**
3. Wait for the indexing process to complete
   - This extracts face embeddings from all uploaded images
   - Progress will be shown on screen

### Search for Faces

1. Go to the **Search** tab
2. Upload an image with a face you want to find
3. Adjust settings:
   - **Similarity Threshold**: 0.6 (default) - higher = stricter matching
   - **Max Results**: 20 (default)
4. View results with similarity scores

### View Statistics

1. Go to the **Stats** tab
2. See:
   - Total faces indexed
   - Number of unique images
   - Database status

## Example Workflow

```
1. Upload 100 photos from your vacation
   └─> Upload tab → Select files → Upload

2. Index all the photos
   └─> Index tab → Index All Images → Wait

3. Search for a specific person
   └─> Search tab → Upload photo of that person → See all matches
```

## Troubleshooting

### Problem: "No module named 'deepface'"

**Solution:** Install dependencies
```bash
pip install -r requirements.txt
```

### Problem: "No faces detected"

**Solutions:**
- Ensure the image contains a clear, visible face
- Try a higher-quality image
- Make sure the face is not too small in the image
- Try different images

### Problem: Server won't start

**Solutions:**
- Check if port 8000 is already in use
- Try a different port: `python main.py` (then edit config.py)
- Check Python version: `python --version` (needs 3.8+)

### Problem: Out of memory during indexing

**Solutions:**
- Process images in smaller batches
- Use a lighter model (change `FACE_MODEL` in .env to `OpenFace`)
- Reduce image resolution before uploading

### Problem: Slow search or indexing

**Solutions:**
- Use opencv detector (fastest)
- Use a lighter model (VGG-Face or OpenFace)
- Close other applications to free up CPU/RAM

## Tips for Best Results

### For Better Accuracy

- Use high-quality images (not blurry or pixelated)
- Ensure faces are well-lit and clearly visible
- Use frontal face photos for best matching
- Set similarity threshold to 0.7 or higher

### For Faster Processing

- Use the default opencv detector
- Use VGG-Face model for speed
- Reduce image size before uploading (max 1920x1080)
- Process images in batches

### For Better Organization

1. **Organize by folder** before uploading
2. **Use descriptive filenames**
3. **Remove duplicates** before indexing
4. **Clean up poor-quality** images

## Next Steps

Once you're comfortable with the basics:

1. **Tune the similarity threshold** for your specific use case
2. **Experiment with different models** (see Configuration Guide)
3. **Try different detectors** for better accuracy or speed
4. **Explore the API** at `http://localhost:8000/docs`
5. **Read the full README** for advanced features

## Configuration

Create a `.env` file to customize settings:

```env
# Face Recognition
FACE_MODEL=Facenet512          # Options: VGG-Face, Facenet, Facenet512, ArcFace
DETECTOR_BACKEND=opencv        # Options: opencv, mtcnn, retinaface, ssd

# Search Settings
SIMILARITY_THRESHOLD=0.6       # 0.3-0.9 (higher = stricter)
MAX_RESULTS=20                 # Number of results to return

# Server Settings
API_PORT=8000                  # Change if port 8000 is in use
```

## API Usage

If you prefer to use the API directly:

```bash
# Upload image
curl -X POST "http://localhost:8000/api/upload" -F "file=@photo.jpg"

# Index all
curl -X POST "http://localhost:8000/api/index/all"

# Search
curl -X POST "http://localhost:8000/api/search" -F "file=@query.jpg"

# Get stats
curl "http://localhost:8000/api/stats"
```

See full API documentation at `http://localhost:8000/docs`

## Need Help?

1. Run the test suite: `python test_system.py`
2. Check the logs in the terminal
3. Review the README.md for detailed documentation
4. Check the API docs at `/docs`

---

**Happy searching! 🔍**

