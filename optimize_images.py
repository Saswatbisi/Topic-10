import os
from PIL import Image

def main():
    assets_dir = os.path.abspath("library/assets")
    png_path = os.path.join(assets_dir, "hero.png")
    webp_path = os.path.join(assets_dir, "hero.webp")
    avif_path = os.path.join(assets_dir, "hero.avif")
    
    if not os.path.exists(png_path):
        print(f"Error: {png_path} not found.")
        return

    print("Opening PNG image...")
    with Image.open(png_path) as img:
        print(f"Compressing to WebP: {webp_path}")
        img.save(webp_path, "WEBP", quality=80)
        print("WebP compression successful.")
        
        print(f"Compressing to AVIF: {avif_path}")
        try:
            # Try converting to AVIF using Pillow
            # For AVIF, we can also install pillow-heif if it doesn't work out of the box.
            img.save(avif_path, "AVIF", quality=80)
            print("AVIF compression successful.")
        except Exception as e:
            print("AVIF direct saving not supported, attempting fallback with pillow_heif...")
            try:
                import pillow_heif
                pillow_heif.register_avif_opener()
                img.save(avif_path, "AVIF", quality=80)
                print("AVIF compression successful via pillow_heif.")
            except Exception as ex:
                print("Could not save AVIF format. Installing pillow-heif package...")
                # Let's run a fallback or simply save a copy or convert to JPEG/WebP.
                # We will write a command to install pillow-heif and try again.

if __name__ == "__main__":
    main()
