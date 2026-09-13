#!/usr/bin/env python3
"""
PWA Icon Generator for StudyAlone / DeepStudy
Generates all required standard PWA icons, maskable icons (with Android adaptive safe-zone padding),
iOS apple-touch-icons, and favicons from a high-resolution source image.

Usage:
  python3 scripts/generate-pwa-icons.py [optional_source_path]
Default source: public/dark_icon.png (or public/app-logo-source.png if present)
"""

import sys
import os
from PIL import Image, ImageOps

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.dirname(SCRIPT_DIR)
PUBLIC_DIR = os.path.join(FRONTEND_DIR, "public")

BG_COLOR = (8, 8, 10, 255)  # #08080a matching app theme

def get_source_path():
    if len(sys.argv) > 1:
        custom_path = sys.argv[1]
        if os.path.isabs(custom_path):
            return custom_path
        return os.path.join(FRONTEND_DIR, custom_path)
    
    # Priority order for auto-detection
    candidates = [
        os.path.join(PUBLIC_DIR, "app-logo-source.png"),
        os.path.join(PUBLIC_DIR, "dark_icon.png"),
        os.path.join(PUBLIC_DIR, "icon.png"),
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    raise FileNotFoundError(f"No valid source image found in {PUBLIC_DIR}")

def make_square(img):
    """Pad non-square image to 1:1 aspect ratio keeping transparency."""
    w, h = img.size
    if w == h:
        return img
    max_side = max(w, h)
    new_img = Image.new("RGBA", (max_side, max_side), (0, 0, 0, 0))
    offset = ((max_side - w) // 2, (max_side - h) // 2)
    new_img.paste(img, offset, img)
    return new_img

def generate_standard_icon(source_img, size, bg_fill=None):
    """Generate resized icon with optional background fill."""
    if bg_fill:
        canvas = Image.new("RGBA", (size, size), bg_fill)
    else:
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    
    resized = source_img.resize((size, size), Image.Resampling.LANCZOS)
    canvas.paste(resized, (0, 0), resized)
    return canvas

def generate_maskable_icon(source_img, size, bg_color=BG_COLOR, safe_zone_ratio=0.78):
    """
    Generate Android adaptive / maskable icon.
    Puts the icon within the 80% inner safe circle on a solid brand background.
    """
    canvas = Image.new("RGBA", (size, size), bg_color)
    inner_size = int(size * safe_zone_ratio)
    resized = source_img.resize((inner_size, inner_size), Image.Resampling.LANCZOS)
    offset = ((size - inner_size) // 2, ((size - inner_size) // 2))
    canvas.paste(resized, offset, resized)
    return canvas

def main():
    source_path = get_source_path()
    print(f"[*] Reading source logo from: {source_path}")
    source_img = Image.open(source_path).convert("RGBA")
    square_img = make_square(source_img)

    targets = [
        ("icon-192.png", generate_standard_icon(square_img, 192)),
        ("icon-512.png", generate_standard_icon(square_img, 512)),
        ("icon-maskable-192.png", generate_maskable_icon(square_img, 192)),
        ("icon-maskable-512.png", generate_maskable_icon(square_img, 512)),
        ("apple-touch-icon.png", generate_maskable_icon(square_img, 180, bg_color=BG_COLOR, safe_zone_ratio=0.85)),
        ("favicon.png", generate_standard_icon(square_img, 48)),
        
        # Legacy fallback overwrites so cached/stale URLs display the current logo
        ("fmasterlogosm.png", generate_standard_icon(square_img, 192)),
        ("fmasterlogo.png", generate_standard_icon(square_img, 192)),
        ("FM_logo.png", generate_standard_icon(square_img, 512)),
    ]

    for filename, img in targets:
        dest_path = os.path.join(PUBLIC_DIR, filename)
        img.save(dest_path, "PNG", optimize=True)
        print(f"  [+] Generated: {filename} ({img.size[0]}x{img.size[1]})")

    print("\n[✓] All PWA and mobile icons generated successfully in public/!")

if __name__ == "__main__":
    main()
