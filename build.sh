#!/bin/bash

# Copy manifest to dist
cp public/manifest.json dist/manifest.json

# Create icon directories if needed (placeholder)
mkdir -p dist/icons
echo "Build complete. Manifest copied."
