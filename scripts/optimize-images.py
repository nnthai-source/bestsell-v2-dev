import os
from PIL import Image

d = os.path.join(os.path.dirname(__file__), '..', 'saas-ui', 'assets', 'images', 'shophongto')
d = os.path.abspath(d)

for f in sorted(os.listdir(d)):
    if f.endswith('.png'):
        p = os.path.join(d, f)
        sz = os.path.getsize(p)
        if sz > 2800000:
            print(f"Compressing {f} ({sz} bytes)...")
            img = Image.open(p)
            w, h = img.size
            if w > 1200:
                img = img.resize((int(w * 0.82), int(h * 0.82)), Image.Resampling.LANCZOS)
            img.save(p, optimize=True)
            new_sz = os.path.getsize(p)
            print(f"  -> New size: {new_sz} bytes")
        else:
            print(f"OK: {f} ({sz} bytes)")
