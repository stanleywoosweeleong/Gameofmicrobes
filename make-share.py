"""Share assets for the Share panel and WhatsApp link preview.

- Embeds an offline QR code of the GitHub Pages URL in src/index-template.html
  between <!--QR--> and <!--/QR--> (needs segno: python3 -m pip install segno).
- Writes icons/og-image.png (1200x630, no text) for Open Graph / Twitter previews,
  scaled up from icons/game-512.png (needs Pillow).
Run python3 build.py afterwards."""
import re
from pathlib import Path
import segno
from PIL import Image

ROOT = Path(__file__).resolve().parent
URL = "https://stanleywoosweeleong.github.io/Gameofmicrobes/"
BORDER = 2

q = segno.make(URL, error="m")
rows = [list(r) for r in q.matrix]
n = len(rows) + 2 * BORDER
path = []
for y, row in enumerate(rows):
    x = 0
    while x < len(row):
        if row[x]:
            start = x
            while x < len(row) and row[x]:
                x += 1
            path.append("M%d %dh%dv1h-%dz" % (start + BORDER, y + BORDER, x - start, x - start))
        else:
            x += 1
svg = ('<svg class="qr" viewBox="0 0 %d %d" role="img" aria-label="QR code: %s" shape-rendering="crispEdges">'
       '<rect width="%d" height="%d" fill="#fff"/><path d="%s" fill="#000"/></svg>') % (n, n, URL, n, n, "".join(path))
page = ROOT / "src" / "index-template.html"
s = page.read_text()
if "<!--QR-->" not in s:
    raise SystemExit("make-share: <!--QR--> marker not found")
page.write_text(re.sub(r"<!--QR-->.*?<!--/QR-->", lambda m: "<!--QR-->" + svg + "<!--/QR-->", s, count=1, flags=re.S))
print("QR version", q.version, "for", URL)

icon = Image.open(ROOT / "icons" / "game-512.png").convert("RGB")
bg = icon.getpixel((4, 4))
og = Image.new("RGB", (1200, 630), bg)
big = icon.resize((576, 576), Image.NEAREST)
og.paste(big, ((1200 - 576) // 2, (630 - 576) // 2))
og.save(ROOT / "icons" / "og-image.png", optimize=True)
print("og-image.png", (ROOT / "icons" / "og-image.png").stat().st_size, "bytes, background", bg)
