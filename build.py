from pathlib import Path
from base64 import b64encode
root=Path(__file__).resolve().parent
src=root/'src'
css=(src/'style.css').read_text()+'\n'+(src/'stains.css').read_text()
js='\n'.join((src/x).read_text() for x in ['i18n.js','i18n-text.js','art.js','art2.js','specimens.js','case-data.js','soundtrack.js','play.js','navigation.js','share.js','lang.js'])
html=(src/'index-template.html').read_text().replace('/* STYLE */',css).replace('/* CODE */',js).replace('/* GAME ICON */',b64encode((root/'icons'/'favicon-32.png').read_bytes()).decode())
(root/'index.html').write_text(html)
