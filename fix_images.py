
from PIL import Image
import os
import sys

def make_transparent(image_path):
    try:
        img = Image.open(image_path)
        img = img.convert("RGBA")
        datas = img.getdata()

        # Get corner color (assuming it's the background)
        bg_color = datas[0]
        
        # If it's already transparent, skip
        if bg_color[3] == 0:
            print(f"Skipping {image_path}: Already transparent at corner")
            return

        new_data = []
        # Tolerance for background matching
        tolerance = 30
        
        for item in datas:
            # Check if color is close to background color
            if all(abs(item[i] - bg_color[i]) <= tolerance for i in range(3)):
                new_data.append((255, 255, 255, 0)) # Make transparent
            else:
                new_data.append(item)

        img.putdata(new_data)
        img.save(image_path, "PNG")
        print(f"Processed {image_path}: Background ({bg_color}) remove attempted.")
        
    except Exception as e:
        print(f"Error processing {image_path}: {e}")

assets_dir = "public/assets/racing"
files = ["player_car.png", "enemy_car_1.png", "enemy_car_2.png", "enemy_car_3.png"]

for f in files:
    path = os.path.join(assets_dir, f)
    if os.path.exists(path):
        make_transparent(path)
    else:
        print(f"File not found: {path}")
