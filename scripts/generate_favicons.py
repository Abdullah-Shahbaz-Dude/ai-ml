import os
from PIL import Image

def main():
    root = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
    logo_path = os.path.join(root, "src", "app", "logo.png")
    
    if not os.path.exists(logo_path):
        print(f"Error: {logo_path} not found")
        return

    logo = Image.open(logo_path).convert("RGBA")
    bbox = logo.getbbox()
    cropped = logo.crop(bbox)

    def make_square_icon(size, padding_ratio=0.08):
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        usable_h = int(size * (1.0 - 2 * padding_ratio))
        usable_w = int(usable_h * cropped.width / cropped.height)
        if usable_w > int(size * (1.0 - 2 * padding_ratio)):
            usable_w = int(size * (1.0 - 2 * padding_ratio))
            usable_h = int(usable_w * cropped.height / cropped.width)
        resized = cropped.resize((usable_w, usable_h), Image.Resampling.LANCZOS)
        offset = ((size - usable_w) // 2, (size - usable_h) // 2)
        canvas.paste(resized, offset, mask=resized)
        return canvas

    # Ensure directories exist
    os.makedirs(os.path.join(root, "public"), exist_ok=True)
    os.makedirs(os.path.join(root, "src", "app"), exist_ok=True)

    # 1. 512x512 master icon
    icon_512 = make_square_icon(512, padding_ratio=0.06)
    icon_512.save(os.path.join(root, "src", "app", "icon.png"), format="PNG")
    icon_512.save(os.path.join(root, "public", "icon.png"), format="PNG")

    # 2. Apple Touch Icon 180x180
    apple_icon = make_square_icon(180, padding_ratio=0.08)
    apple_icon.save(os.path.join(root, "src", "app", "apple-icon.png"), format="PNG")
    apple_icon.save(os.path.join(root, "public", "apple-icon.png"), format="PNG")

    # 3. Multi-resolution ICO (16, 32, 48, 64)
    ico_canvas = make_square_icon(256, padding_ratio=0.03)
    ico_canvas.save(
        os.path.join(root, "src", "app", "favicon.ico"),
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64)],
    )
    ico_canvas.save(
        os.path.join(root, "public", "favicon.ico"),
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64)],
    )

    print("Successfully generated all favicon assets from header logo.png!")

if __name__ == "__main__":
    main()
