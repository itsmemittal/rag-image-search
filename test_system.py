#!/usr/bin/env python3
"""Test script for Face Search System."""

import os
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent / 'backend'))

def test_imports():
    """Test if all required packages are installed."""
    print("\n=== Testing Package Imports ===")

    packages = {
        'fastapi': 'FastAPI',
        'uvicorn': 'Uvicorn',
        'chromadb': 'ChromaDB',
        'deepface': 'DeepFace',
        'cv2': 'OpenCV',
        'PIL': 'Pillow',
        'numpy': 'NumPy',
    }

    failed = []
    for package, name in packages.items():
        try:
            __import__(package)
            print(f"✓ {name} imported successfully")
        except ImportError as e:
            print(f"✗ {name} import failed: {e}")
            failed.append(name)

    if failed:
        print(f"\n❌ Missing packages: {', '.join(failed)}")
        print("Please run: pip install -r requirements.txt")
        return False
    else:
        print("\n✓ All packages installed successfully!")
        return True


def test_directories():
    """Test if required directories exist."""
    print("\n=== Testing Directory Structure ===")

    base_dir = Path(__file__).parent
    required_dirs = [
        'backend',
        'backend/api',
        'frontend',
        'data',
        'data/images',
        'data/vector_db'
    ]

    failed = []
    for dir_path in required_dirs:
        full_path = base_dir / dir_path
        if full_path.exists():
            print(f"✓ {dir_path} exists")
        else:
            print(f"✗ {dir_path} missing")
            failed.append(dir_path)
            # Create missing directory
            full_path.mkdir(parents=True, exist_ok=True)
            print(f"  → Created {dir_path}")

    if failed:
        print(f"\n⚠️  Created missing directories")

    print("\n✓ Directory structure is ready!")
    return True


def test_config():
    """Test configuration loading."""
    print("\n=== Testing Configuration ===")

    try:
        from config import (
            IMAGES_DIR, VECTOR_DB_PATH, FACE_MODEL,
            DETECTOR_BACKEND, SIMILARITY_THRESHOLD
        )

        print(f"✓ Images directory: {IMAGES_DIR}")
        print(f"✓ Vector DB path: {VECTOR_DB_PATH}")
        print(f"✓ Face model: {FACE_MODEL}")
        print(f"✓ Detector backend: {DETECTOR_BACKEND}")
        print(f"✓ Similarity threshold: {SIMILARITY_THRESHOLD}")

        print("\n✓ Configuration loaded successfully!")
        return True

    except Exception as e:
        print(f"\n❌ Configuration error: {e}")
        return False


def test_face_engine():
    """Test face recognition engine."""
    print("\n=== Testing Face Recognition Engine ===")

    try:
        from face_engine import FaceEngine

        print("Initializing face engine...")
        engine = FaceEngine()

        print(f"✓ Face engine initialized")
        print(f"  Model: {engine.model_name}")
        print(f"  Detector: {engine.detector_backend}")

        print("\n✓ Face engine is ready!")
        return True

    except Exception as e:
        print(f"\n❌ Face engine error: {e}")
        print("\nNote: First run may download model files (this is normal)")
        return False


def test_vector_store():
    """Test vector database."""
    print("\n=== Testing Vector Database ===")

    try:
        from vector_store import VectorStore

        print("Initializing vector store...")
        store = VectorStore()

        stats = store.get_stats()
        print(f"✓ Vector store initialized")
        print(f"  Collection: {stats.get('collection_name')}")
        print(f"  Total faces: {stats.get('total_faces', 0)}")
        print(f"  Unique images: {stats.get('unique_images', 0)}")

        print("\n✓ Vector database is ready!")
        return True

    except Exception as e:
        print(f"\n❌ Vector store error: {e}")
        return False


def test_api():
    """Test API configuration."""
    print("\n=== Testing API ===")

    try:
        from main import app

        print("✓ FastAPI app loaded")
        print(f"  Title: {app.title}")
        print(f"  Version: {app.version}")

        # Count routes
        routes = [r for r in app.routes if hasattr(r, 'methods')]
        print(f"  API routes: {len(routes)}")

        print("\n✓ API is ready!")
        return True

    except Exception as e:
        print(f"\n❌ API error: {e}")
        return False


def test_frontend():
    """Test frontend files."""
    print("\n=== Testing Frontend ===")

    base_dir = Path(__file__).parent
    frontend_files = [
        'frontend/index.html',
        'frontend/styles.css',
        'frontend/app.js'
    ]

    all_exist = True
    for file_path in frontend_files:
        full_path = base_dir / file_path
        if full_path.exists():
            size = full_path.stat().st_size
            print(f"✓ {file_path} ({size:,} bytes)")
        else:
            print(f"✗ {file_path} missing")
            all_exist = False

    if all_exist:
        print("\n✓ Frontend files are ready!")
        return True
    else:
        print("\n❌ Some frontend files are missing")
        return False


def print_next_steps():
    """Print next steps for the user."""
    print("\n" + "="*50)
    print("   SYSTEM TEST COMPLETE")
    print("="*50)
    print("\n📋 Next Steps:\n")
    print("1. Start the server:")
    print("   ./run.sh                 (macOS/Linux)")
    print("   run.bat                  (Windows)")
    print("   or: python backend/main.py")
    print()
    print("2. Open your browser:")
    print("   http://localhost:8000")
    print()
    print("3. Upload some images:")
    print("   - Go to the Upload page")
    print("   - Drag & drop or browse for images")
    print("   - Upload images with faces")
    print()
    print("4. Index the images:")
    print("   - Go to the Index page")
    print("   - Click 'Index All Images'")
    print("   - Wait for processing to complete")
    print()
    print("5. Search for faces:")
    print("   - Go to the Search page")
    print("   - Upload a query image with a face")
    print("   - View matching results!")
    print()
    print("📚 For more information, see README.md")
    print()


def main():
    """Run all tests."""
    print("\n" + "="*50)
    print("   FACE SEARCH SYSTEM - TEST SUITE")
    print("="*50)

    tests = [
        ("Package Imports", test_imports),
        ("Directory Structure", test_directories),
        ("Configuration", test_config),
        ("Face Engine", test_face_engine),
        ("Vector Database", test_vector_store),
        ("API", test_api),
        ("Frontend", test_frontend),
    ]

    results = []
    for name, test_func in tests:
        try:
            result = test_func()
            results.append((name, result))
        except Exception as e:
            print(f"\n❌ Unexpected error in {name}: {e}")
            results.append((name, False))

    # Summary
    print("\n" + "="*50)
    print("   TEST SUMMARY")
    print("="*50)

    passed = sum(1 for _, result in results if result)
    total = len(results)

    for name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status}: {name}")

    print(f"\nPassed: {passed}/{total}")

    if passed == total:
        print("\n🎉 All tests passed! System is ready to use.")
        print_next_steps()
        return 0
    else:
        print("\n⚠️  Some tests failed. Please fix the issues above.")
        return 1


if __name__ == "__main__":
    sys.exit(main())

