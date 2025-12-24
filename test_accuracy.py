#!/usr/bin/env python3
"""Test script to check face recognition accuracy and similarity scores."""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'backend'))

from face_engine import FaceEngine
from vector_store import VectorStore
import numpy as np


def test_face_detection(image_path):
    """Test face detection on an image."""
    print(f"\n{'='*60}")
    print(f"Testing: {image_path}")
    print('='*60)

    engine = FaceEngine()

    # Detect faces
    print("\n1. Detecting faces...")
    faces = engine.detect_faces(image_path)

    if not faces:
        print("❌ No faces detected!")
        print("\nTroubleshooting:")
        print("- Make sure the image contains a clear, visible face")
        print("- Try using a higher resolution image")
        print("- Check if the face is too small or at an extreme angle")
        return False

    print(f"✓ Found {len(faces)} face(s)")
    for i, face in enumerate(faces):
        coords = face['coordinates']
        print(f"  Face {i+1}: x={coords['x']}, y={coords['y']}, w={coords['w']}, h={coords['h']}")
        print(f"          Confidence: {face['confidence']:.2f}")

    # Extract embeddings
    print("\n2. Extracting embeddings...")
    embeddings = engine.extract_all_embeddings(image_path)

    if not embeddings:
        print("❌ Failed to extract embeddings!")
        return False

    print(f"✓ Extracted {len(embeddings)} embedding(s)")
    for i, emb_data in enumerate(embeddings):
        emb = emb_data['embedding']
        print(f"  Embedding {i+1}: {len(emb)} dimensions")
        print(f"                Min: {emb.min():.4f}, Max: {emb.max():.4f}")

    return True


def test_similarity(image1, image2):
    """Test similarity between two images."""
    print(f"\n{'='*60}")
    print(f"Testing Similarity")
    print('='*60)
    print(f"Image 1: {image1}")
    print(f"Image 2: {image2}")

    engine = FaceEngine()

    # Extract embeddings
    print("\nExtracting embeddings...")
    emb1 = engine.extract_embedding(image1)
    emb2 = engine.extract_embedding(image2)

    if emb1 is None or emb2 is None:
        print("❌ Failed to extract embeddings!")
        return

    # Calculate similarity
    similarity = engine.cosine_similarity(emb1, emb2)
    distance = engine.euclidean_distance(emb1, emb2)

    print(f"\n📊 Results:")
    print(f"  Cosine Similarity: {similarity:.4f} (1.0 = identical)")
    print(f"  Euclidean Distance: {distance:.4f} (0.0 = identical)")

    # Interpret results
    print(f"\n🎯 Interpretation:")
    if similarity >= 0.9:
        print("  ⭐⭐⭐⭐⭐ Excellent match! (90%+ similar)")
    elif similarity >= 0.8:
        print("  ⭐⭐⭐⭐ Very good match (80-90% similar)")
    elif similarity >= 0.7:
        print("  ⭐⭐⭐ Good match (70-80% similar)")
    elif similarity >= 0.6:
        print("  ⭐⭐ Fair match (60-70% similar)")
    elif similarity >= 0.5:
        print("  ⭐ Weak match (50-60% similar)")
    else:
        print("  ❌ Poor match (< 50% similar)")

    print(f"\n💡 Recommended Threshold:")
    if similarity >= 0.8:
        print(f"  Use threshold 0.7-0.8 for strict matching")
    elif similarity >= 0.6:
        print(f"  Use threshold 0.5-0.6 for balanced matching")
    else:
        print(f"  Use threshold 0.3-0.4 for lenient matching")
        print(f"  ⚠️  Warning: These images may not contain the same person!")


def check_database():
    """Check what's in the database."""
    print(f"\n{'='*60}")
    print(f"Checking Database")
    print('='*60)

    store = VectorStore()
    stats = store.get_stats()

    print(f"\n📊 Database Stats:")
    print(f"  Total Faces: {stats['total_faces']}")
    print(f"  Unique Images: {stats['unique_images']}")
    print(f"  Collection: {stats['collection_name']}")
    print(f"  Location: {stats['persist_directory']}")

    if stats['total_faces'] == 0:
        print("\n⚠️  Database is empty!")
        print("   1. Go to http://localhost:8000")
        print("   2. Upload images")
        print("   3. Click 'Index All Images'")


def main():
    """Run diagnostic tests."""
    print("\n" + "="*60)
    print("  FACE SEARCH ACCURACY TEST")
    print("="*60)

    print("\nCurrent Configuration:")
    from config import FACE_MODEL, DETECTOR_BACKEND, SIMILARITY_THRESHOLD
    print(f"  Model: {FACE_MODEL}")
    print(f"  Detector: {DETECTOR_BACKEND}")
    print(f"  Threshold: {SIMILARITY_THRESHOLD}")

    # Check database
    check_database()

    # Get image path from user
    print("\n" + "="*60)
    print("Test Options:")
    print("="*60)
    print("\n1. Test face detection on your image")
    print("2. Test similarity between two images")
    print("3. Just show database stats")

    choice = input("\nEnter choice (1-3): ").strip()

    if choice == "1":
        image_path = input("\nEnter image path: ").strip()
        if Path(image_path).exists():
            test_face_detection(image_path)
        else:
            print(f"❌ File not found: {image_path}")

    elif choice == "2":
        image1 = input("\nEnter first image path: ").strip()
        image2 = input("Enter second image path: ").strip()

        if Path(image1).exists() and Path(image2).exists():
            test_similarity(image1, image2)
        else:
            print(f"❌ One or both files not found")

    elif choice == "3":
        pass  # Already showed stats above

    else:
        print("Invalid choice")

    print("\n" + "="*60)
    print("Test Complete!")
    print("="*60 + "\n")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nTest cancelled by user.")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()

