from pathlib import Path
from PIL import Image, ImageOps

source = Image.open("assets/profile-photo.jpeg").convert("L")
source = ImageOps.autocontrast(source)
pixel = source.resize((52, 78), Image.Resampling.BILINEAR)
pixel = pixel.point(lambda value: int(round(value / 32) * 32))
pixel = pixel.resize(source.size, Image.Resampling.NEAREST).convert("RGB")
Path("assets").mkdir(exist_ok=True)
pixel.save("assets/profile-photo-pixel.png", optimize=True)
