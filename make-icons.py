"""Original pixel-art console icon. Requires Pillow only when regenerating."""
from pathlib import Path
from PIL import Image, ImageDraw
out=Path(__file__).resolve().parent/'icons'
out.mkdir(exist_ok=True)
im=Image.new('RGB',(64,64),'#14271e')
d=ImageDraw.Draw(im)
# Dark jade pixel vignette and subtle grid
d.rectangle((3,3,60,60),fill='#1b3528')
d.rectangle((7,7,56,56),fill='#234434')
for y in range(8,57,8):
    d.line((8,y,55,y),fill='#294b38')
for x in range(8,57,8):
    d.line((x,8,x,55),fill='#294b38')
# Original handheld-shaped scientific instrument, pixel bevel and shadow.
def poly(points,color):d.polygon(points,fill=color)
poly([(15,9),(48,9),(53,14),(53,50),(47,56),(15,56),(10,51),(10,14)],'#0e1e18')
poly([(15,6),(47,6),(51,10),(51,47),(45,53),(15,53),(10,48),(10,11)],'#71877a')
poly([(15,6),(46,6),(49,9),(49,47),(44,50),(14,50),(11,47),(11,10)],'#d1d7b8')
d.line((15,7,45,7),fill='#f4f4d7',width=2)
d.line((11,12,11,45),fill='#eef0d1')
d.line((48,12,48,44),fill='#9cae90',width=2)
# Screen bezel and luminous LCD, with clean border and shadows.
poly([(15,12),(45,12),(47,14),(47,34),(45,36),(15,36),(13,34),(13,14)],'#162a23')
d.rectangle((15,14,45,33),fill='#42634b')
d.rectangle((16,15,44,32),fill='#a9c77c')
d.rectangle((16,15,44,16),fill='#d9e6a2')
for x in range(19,45,5):
    d.line((x,17,x,31),fill='#98b872')
for y in range(19,33,5):
    d.line((17,y,43,y),fill='#98b872')
# Stylised rod-shaped bacterium (schematic, flagellum is decorative and plausible).
poly([(24,19),(34,19),(39,22),(39,26),(35,29),(24,29),(20,26),(20,22)],'#325e43')
poly([(24,20),(34,20),(37,22),(37,25),(34,27),(24,27),(22,25),(22,22)],'#669c57')
d.line((25,21,33,21),fill='#d6eaa0',width=1)
d.line((25,25,28,23,31,25,34,23),fill='#d6eaa0',width=1)
d.point((24,23),fill='#2d5741');d.point((34,26),fill='#315640')
d.line((39,24,41,24,43,26,41,29,43,31),fill='#325e43',width=1)
d.rectangle((17,17,18,18),fill='#deedaa')
d.rectangle((41,18,42,19),fill='#e4f3b2')
# Analog-style D pad and distinct action buttons.
poly([(19,38),(24,38),(24,42),(28,42),(28,47),(24,47),(24,51),(19,51),(19,47),(15,47),(15,42),(19,42)],'#3a5046')
d.rectangle((20,39,23,49),fill='#1d322b')
d.rectangle((16,43,27,46),fill='#1d322b')
d.line((20,39,23,39),fill='#779386');d.line((16,43,19,43),fill='#779386')
d.ellipse((32,43,39,50),fill='#375d56');d.ellipse((32,42,39,49),fill='#75b5a0');d.line((34,43,37,43),fill='#bce2cd')
d.ellipse((41,38,48,45),fill='#79443b');d.ellipse((41,37,48,44),fill='#cb8064');d.line((43,38,46,38),fill='#f5bf9e')
# Status light
d.rectangle((16,9,18,10),fill='#689457')
# Exact integer pixel scaling for the main icon; Apple and favicon sizes use high-quality downsampling.
master=im.resize((512,512),Image.Resampling.NEAREST)
master.save(out/'game-512.png',optimize=True)
master.resize((192,192),Image.Resampling.NEAREST).save(out/'game-192.png',optimize=True)
master.resize((180,180),Image.Resampling.LANCZOS).save(out/'apple-touch-icon.png',optimize=True)
master.resize((32,32),Image.Resampling.LANCZOS).save(out/'favicon-32.png',optimize=True)
mask=Image.new('RGB',(512,512),'#14271e')
small=im.resize((416,416),Image.Resampling.NEAREST)
mask.paste(small,(48,48))
mask.save(out/'game-maskable-512.png',optimize=True)
