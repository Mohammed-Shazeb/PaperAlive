"""Small explicitly synthetic PDF fixtures for ingestion regression checks."""
from pathlib import Path
from reportlab.pdfgen import canvas
from pypdf import PdfWriter, PdfReader

root = Path(__file__).parent / 'fixtures'
root.mkdir(exist_ok=True)
c = canvas.Canvas(str(root / 'readable.pdf'))
c.drawString(40, 790, 'SYNTHETIC TEST FIXTURE - not a real scientific paper')
c.drawString(40, 765, 'The test model has an active state and an inactive state. It switches between both states.')
c.drawString(40, 740, 'The active state produces a test product. This content checks text extraction only.')
c.showPage()
c.drawString(40, 790, 'Second page of the synthetic extraction fixture. Page boundaries must be preserved.')
c.save()
w = PdfWriter()
w.append(PdfReader(root / 'readable.pdf'))
w.encrypt('fixture-password')
w.write(root / 'encrypted.pdf')
w = PdfWriter()
w.add_blank_page(width=600, height=800)
w.write(root / 'scanned.pdf')
w = PdfWriter()
for _ in range(41): w.add_blank_page(width=600, height=800)
w.write(root / 'too-many-pages.pdf')
(root / 'malformed.pdf').write_bytes(b'%PDF-1.7\ncorrupted synthetic test fixture')
(root / 'wrong.pdf').write_bytes(b'Not a PDF')
