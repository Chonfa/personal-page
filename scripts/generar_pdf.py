"""Genera assets/Christian-Murga-CV.pdf a partir de index.html, para que página y PDF digan lo mismo.

Uso, desde cv-web:  python3 scripts/generar_pdf.py
"""
import re
import subprocess
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
html = (RAIZ / "index.html").read_text()


def seccion(id_):
    s = re.search(rf'<section class="wrap section" id="{id_}">(.*?)</section>', html, re.S)[1]
    return re.sub(r'<p class="card__links">.*?</p>', "", s, flags=re.S)


CSS = """
@page { size: A4; margin: 9mm 15mm; }
* { box-sizing: border-box; margin: 0; }
body { font: 400 9pt/1.28 Overpass, sans-serif; color: #22282f; }
ul, ol { list-style: none; padding: 0; }
a { color: inherit; }
h1 { font-size: 23pt; font-weight: 800; letter-spacing: -.02em; line-height: 1.1; }
.contacto { margin-top: 1mm; }
h2 { font-size: 12.5pt; font-weight: 800; border-bottom: 1.5pt solid #ffc62e; margin: 3mm 0 1.6mm; break-after: avoid; }
h3 { font-size: 10pt; font-weight: 800; }
.stop h3 span { font-weight: 600; }
.stop h3 span::before { content: "·"; margin: 0 .35em 0 .1em; }
.stop, .edu li, .skills div { display: grid; grid-template-columns: 36mm 1fr; margin-bottom: 1.8mm; break-inside: avoid; }
.skills div { margin-bottom: .5mm; }
.skills dt { font-weight: 600; }
.stop ul { list-style: disc; padding-left: 4mm; }
.stop__when, .tech { color: #55606c; }
.projects { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 7mm; }
.card { break-inside: avoid; }
.card--wide { grid-column: 1 / -1; }
"""
doc = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Christian Murga — CV</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;800&display=swap">
<style>{CSS}</style></head><body>
<h1>Christian Murga</h1>
<p class="contacto">Software and data engineer, Buenos Aires &nbsp;|&nbsp;
<a href="mailto:christianmmurga@gmail.com">christianmmurga@gmail.com</a> &nbsp;|&nbsp;
<a href="https://www.linkedin.com/in/christian-murga-114092b1/">LinkedIn</a> &nbsp;|&nbsp;
<a href="https://github.com/Chonfa">github.com/Chonfa</a></p>
{"".join(seccion(s) for s in ("experience", "education", "skills", "projects"))}
</body></html>"""

with tempfile.TemporaryDirectory() as tmp:
    f = Path(tmp) / "cv.html"
    f.write_text(doc)
    subprocess.run(["google-chrome", "--headless", f"--user-data-dir={tmp}/perfil", "--no-pdf-header-footer",
                    "--virtual-time-budget=10000",
                    f"--print-to-pdf={RAIZ}/assets/Christian-Murga-CV.pdf", f.as_uri()],
                   check=True, capture_output=True)
