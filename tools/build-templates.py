#!/usr/bin/env python3
"""Jana 10 template sijil (SVG) dan katalog js/designs.js.

Jalankan semula selepas mengubah reka bentuk:  python3 tools/build-templates.py
Semua template A4 melintang, viewBox 2970 x 2100 (1 unit = 0.1 mm).
Teks program guna {{medan}}; js/designFill.js mengisinya.
"""
import json, math, random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W, H = 2970, 2100

COMMON_DEFAULTS = {
    'sekolah': 'NAMA SEKOLAH ANDA',
    'ayat1': 'Dengan ini disahkan bahawa',
    'ayat2': 'telah menyertai',
    'program': 'Nama Program 2026',
    'tarikh': 'Tarikh Program',
    'ttd1_nama': 'Nama Pengetua',
    'ttd1_jawatan': 'Pengetua',
    'ttd2_nama': 'Nama Penyelaras',
    'ttd2_jawatan': 'Penyelaras Program',
}


def text(field, y, size, fill, family, x=None, weight=400, italic=False, spacing=0, maxw=2000):
    x = W / 2 if x is None else x
    st = ' font-style="italic"' if italic else ''
    ls = f' letter-spacing="{spacing}"' if spacing else ''
    return (f'<text x="{x:.0f}" y="{y}" text-anchor="middle" font-family="{family}" font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}"{st}{ls} data-maxw="{maxw}">{{{{{field}}}}}</text>')


def signatures(c, cx):
    ink, sub, line = c['ink'], c['sub'], c['line']
    fam = c['body']

    def block(x, n):
        return (f'<line x1="{x-300}" y1="1700" x2="{x+300}" y2="1700" stroke="{line}" stroke-width="3"/>'
                + text(f'ttd{n}_nama', 1755, 40, ink, fam, x=x, weight=700, maxw=760)
                + text(f'ttd{n}_jawatan', 1808, 34, sub, fam, x=x, maxw=760))

    return (f'<g display="{{{{single_display}}}}">{block(cx, 1)}</g>'
            f'<g display="{{{{dual_display}}}}">{block(cx - 640, 1)}{block(cx + 640, 2)}</g>')


def body(c, cx=W / 2, width=2100):
    ink, sub = c['ink'], c['sub']
    t = c['title']
    parts = [
        text('sekolah', 330, 46, sub, c['body'], x=cx, weight=600, spacing=6, maxw=width),
        text('tajuk', 520, c.get('title_size', 124), c['title_color'], t, x=cx, weight=c.get('title_weight', 600),
             spacing=c.get('title_spacing', 8), maxw=width),
        text('ayat1', 735, 52, sub, c['serif'], x=cx, italic=True, maxw=width),
        text('ayat2', 1185, 50, sub, c['serif'], x=cx, italic=True, maxw=width),
        text('program', 1300, 78, ink, c['body'], x=cx, weight=700, maxw=width),
        text('tarikh', 1395, 44, sub, c['body'], x=cx, maxw=width),
        signatures(c, cx),
    ]
    return '\n'.join(parts)


def svg(defs, deco, content, bg):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>{defs}</defs>
<rect width="{W}" height="{H}" fill="{bg}"/>
{deco}
{content}
</svg>
'''


def corner_flourish(x, y, sx, sy, color, size=1.0):
    return (f'<g transform="translate({x} {y}) scale({sx * size} {sy * size})" fill="none" stroke="{color}" stroke-linecap="round">'
            '<path d="M0 260V70Q0 0 70 0h190" stroke-width="6"/>'
            '<path d="M40 260V95Q40 40 95 40h165" stroke-width="2.5"/>'
            '<path d="M70 52 88 70 70 88 52 70Z" fill="' + color + '" stroke="none"/>'
            '<path d="M120 0q30 40 0 80M0 120q40 30 80 0" stroke-width="3"/></g>')


def four_corners(inset, color, size=1.0):
    return ''.join([corner_flourish(inset, inset, 1, 1, color, size), corner_flourish(W - inset, inset, -1, 1, color, size),
                    corner_flourish(inset, H - inset, 1, -1, color, size), corner_flourish(W - inset, H - inset, -1, -1, color, size)])


def divider(cx, y, color, w=260):
    return (f'<line x1="{cx-w}" y1="{y}" x2="{cx-30}" y2="{y}" stroke="{color}" stroke-width="3"/>'
            f'<path d="M{cx} {y-16} {cx+16} {y} {cx} {y+16} {cx-16} {y}Z" fill="{color}"/>'
            f'<line x1="{cx+30}" y1="{y}" x2="{cx+w}" y2="{y}" stroke="{color}" stroke-width="3"/>')


def leaf_branch(x, y_bottom, y_top, color, flip=1, n=9):
    """Cabang daun laurel menegak: batang melengkung, daun berselang kiri-kanan menghala ke atas."""
    bend = 70 * flip
    out = [f'<path d="M{x} {y_bottom} Q{x + bend} {(y_bottom + y_top) / 2} {x} {y_top}" fill="none" '
           f'stroke="{color}" stroke-width="7" stroke-linecap="round"/>']
    for i in range(n):
        t = (i + 0.5) / n
        py = y_bottom + (y_top - y_bottom) * t
        px = x + bend * 2 * t * (1 - t)  # titik pada lengkung
        for side in (-1, 1):
            ang = side * 38
            cx_, cy_ = px + side * 34, py - 26
            out.append(f'<ellipse cx="{cx_:.0f}" cy="{cy_:.0f}" rx="17" ry="46" fill="{color}" '
                       f'transform="rotate({ang} {cx_:.0f} {cy_:.0f})"/>')
    tip = f'<ellipse cx="{x}" cy="{y_top - 40}" rx="16" ry="42" fill="{color}"/>'
    return ''.join(out) + tip


def flower(x, y, r, c1, c2, petals=8, op=0.85):
    out = []
    for i in range(petals):
        a = 360 / petals * i
        out.append(f'<ellipse cx="{x}" cy="{y - r*0.55:.0f}" rx="{r*0.26:.0f}" ry="{r*0.55:.0f}" fill="{c1}" opacity="{op}" transform="rotate({a:.0f} {x} {y})"/>')
    out.append(f'<circle cx="{x}" cy="{y}" r="{r*0.22:.0f}" fill="{c2}"/>')
    return ''.join(out)


DESIGNS = []


def add(id_, label, tajuk, bg, defs, deco, colors, name, ic, cx=W / 2, width=2100, ic_y=975):
    nama_w, ic_w = (min(width, 2000), 1000)
    DESIGNS.append({
        'id': id_, 'label': label, 'file': f'templates/{id_}.svg',
        'defaults': {'tajuk': tajuk},
        'fields': {
            'nama': {'x': round((cx - nama_w / 2) / W, 4), 'y': round(800 / H, 4), 'w': round(nama_w / W, 4), 'h': round(160 / H, 4), **name},
            'ic': {'x': round((cx - ic_w / 2) / W, 4), 'y': round(ic_y / H, 4), 'w': round(ic_w / W, 4), 'h': round(90 / H, 4), **ic},
        },
    })
    (ROOT / 'templates').mkdir(exist_ok=True)
    (ROOT / f'templates/{id_}.svg').write_text(svg(defs, deco, body(colors, cx, width), bg), encoding='utf-8')


SERIF = "Lora, serif"
SANS = "Montserrat, sans-serif"
CINZEL = "Cinzel, serif"
JAKARTA = "'Plus Jakarta Sans', sans-serif"

# 1. Klasik Emas
gold = '#B08D3C'
add('klasik-emas', 'Klasik Emas', 'SIJIL PENGHARGAAN', '#FFFDF7', '',
    f'<rect x="70" y="70" width="{W-140}" height="{H-140}" fill="none" stroke="{gold}" stroke-width="16"/>'
    f'<rect x="92" y="92" width="{W-184}" height="{H-184}" fill="none" stroke="{gold}" stroke-width="4"/>'
    f'<rect x="130" y="130" width="{W-260}" height="{H-260}" fill="none" stroke="#DCC9A0" stroke-width="2"/>'
    + four_corners(150, gold) + divider(W / 2, 600, gold),
    {'ink': '#3A2E14', 'sub': '#6B5A35', 'line': '#6B5A35', 'title': CINZEL, 'title_color': '#7A5C1E', 'body': SERIF, 'serif': SERIF},
    {'font': 'greatvibes', 'size': 46, 'color': '#3A2E14', 'bold': False, 'upper': False},
    {'font': 'lora', 'size': 16, 'color': '#3A2E14', 'bold': False, 'upper': False}, ic_y=1025)

# 2. Diraja Biru
navy, gold2 = '#14305C', '#C9A24A'
seal = (f'<g transform="translate(390 1730)"><circle r="125" fill="{gold2}"/><circle r="102" fill="none" stroke="#FFF8E5" stroke-width="4"/>'
        + ''.join(f'<path d="M0 -95 L8 -80 L-8 -80Z" fill="#FFF8E5" transform="rotate({i*30})"/>' for i in range(12))
        + '<path d="M0 -48 14 -15 50 -15 21 6 32 42 0 20 -32 42 -21 6 -50 -15 -14 -15Z" fill="#FFF8E5"/></g>')
add('diraja-biru', 'Diraja Biru', 'SIJIL PENGHARGAAN', '#FFFFFF', '',
    f'<rect width="{W}" height="{H}" fill="{navy}"/><rect x="70" y="70" width="{W-140}" height="{H-140}" fill="#FFFFFF"/>'
    f'<rect x="100" y="100" width="{W-200}" height="{H-200}" fill="none" stroke="{gold2}" stroke-width="6"/>'
    f'<rect x="118" y="118" width="{W-236}" height="{H-236}" fill="none" stroke="{gold2}" stroke-width="2"/>'
    + divider(W / 2, 600, gold2) + seal,
    {'ink': '#14213D', 'sub': '#3D4E6B', 'line': navy, 'title': CINZEL, 'title_color': navy, 'body': SERIF, 'serif': SERIF},
    {'font': 'lora', 'size': 34, 'color': '#14213D', 'bold': True, 'upper': True},
    {'font': 'lora', 'size': 16, 'color': '#14213D', 'bold': False, 'upper': False})

# 3. Hijau Sekolah (jalur kiri)
teal = '#0F766E'
stripes = ''.join(f'<line x1="{-200 + i*60}" y1="{H}" x2="{220 + i*60}" y2="0" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="14"/>' for i in range(14))
add('hijau-sekolah', 'Hijau Sekolah', 'SIJIL PENYERTAAN', '#FFFFFF',
    '<clipPath id="band"><rect width="430" height="2100"/></clipPath>',
    f'<rect width="430" height="{H}" fill="{teal}"/><g clip-path="url(#band)">{stripes}</g>'
    f'<rect x="430" width="22" height="{H}" fill="#F2B544"/>'
    f'<rect x="560" y="110" width="{W-670}" height="{H-220}" fill="none" stroke="#CFE3DD" stroke-width="4"/>'
    f'<rect x="{(452+W)/2-110:.0f}" y="590" width="220" height="10" rx="5" fill="#F2B544"/>',
    {'ink': '#14302B', 'sub': '#3F5A55', 'line': teal, 'title': SANS, 'title_color': teal, 'title_weight': 700,
     'title_size': 116, 'title_spacing': 10, 'body': SANS, 'serif': SERIF},
    {'font': 'montserrat', 'size': 32, 'color': '#14302B', 'bold': True, 'upper': True},
    {'font': 'montserrat', 'size': 15, 'color': '#14302B', 'bold': False, 'upper': False},
    cx=(452 + W) / 2, width=2000)

# 4. Moden Minimal
coral = '#D9480F'
add('moden-minimal', 'Moden Minimal', 'SIJIL PENYERTAAN', '#FFFFFF', '',
    f'<rect x="90" y="90" width="{W-180}" height="{H-180}" fill="none" stroke="#1F2A28" stroke-width="3"/>'
    f'<rect x="90" y="90" width="240" height="14" fill="{coral}"/><rect x="{W-330}" y="{H-104}" width="240" height="14" fill="{coral}"/>'
    f'<rect x="{W/2-70:.0f}" y="590" width="140" height="8" fill="{coral}"/>',
    {'ink': '#1F2A28', 'sub': '#55615E', 'line': '#1F2A28', 'title': SANS, 'title_color': '#1F2A28', 'title_weight': 700,
     'title_size': 112, 'title_spacing': 14, 'body': SANS, 'serif': SERIF},
    {'font': 'montserrat', 'size': 32, 'color': '#1F2A28', 'bold': True, 'upper': True},
    {'font': 'montserrat', 'size': 15, 'color': '#1F2A28', 'bold': False, 'upper': False})

# 5. Ceria (sekolah rendah)
rnd = random.Random(7)
palette = ['#E4572E', '#F2B544', '#2A9D8F', '#2F80ED', '#E76F9A', '#76B041']
shapes = []
while len(shapes) < 70:
    x, y = rnd.uniform(120, W - 120), rnd.uniform(120, H - 120)
    if 260 < x < W - 260 and 230 < y < H - 230:
        continue  # jangan ganggu kawasan teks
    c = rnd.choice(palette)
    k = rnd.random()
    r = rnd.uniform(12, 30)
    if k < 0.4:
        shapes.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}" fill="{c}"/>')
    elif k < 0.7:
        pts = ' '.join(f'{x + r*1.6*math.cos(math.radians(a)):.0f},{y + r*1.6*math.sin(math.radians(a)):.0f}' if i % 2 == 0 else
                       f'{x + r*0.7*math.cos(math.radians(a)):.0f},{y + r*0.7*math.sin(math.radians(a)):.0f}'
                       for i, a in enumerate(range(-90, 270, 36)))
        shapes.append(f'<polygon points="{pts}" fill="{c}"/>')
    else:
        a = rnd.uniform(0, 180)
        shapes.append(f'<rect x="{x-r:.0f}" y="{y-r/3:.0f}" width="{r*2:.0f}" height="{r*0.7:.0f}" rx="4" fill="{c}" transform="rotate({a:.0f} {x:.0f} {y:.0f})"/>')
add('ceria', 'Ceria Berwarna', 'SIJIL PENCAPAIAN', '#FFFBF0', '',
    f'<rect x="80" y="80" width="{W-160}" height="{H-160}" rx="70" fill="none" stroke="#2F80ED" stroke-width="14"/>'
    f'<rect x="112" y="112" width="{W-224}" height="{H-224}" rx="52" fill="none" stroke="#F2B544" stroke-width="5" stroke-dasharray="26 18"/>'
    + ''.join(shapes),
    {'ink': '#1D3557', 'sub': '#44546A', 'line': '#1D3557', 'title': JAKARTA, 'title_color': '#E4572E', 'title_weight': 800,
     'title_size': 120, 'title_spacing': 4, 'body': JAKARTA, 'serif': JAKARTA},
    {'font': 'montserrat', 'size': 34, 'color': '#1D4E89', 'bold': True, 'upper': True},
    {'font': 'montserrat', 'size': 15, 'color': '#1D3557', 'bold': False, 'upper': False})

# 6. Songket
maroon, gold3 = '#6E1423', '#D4A74A'
def songket_band(y0, h):
    out = [f'<rect y="{y0}" width="{W}" height="{h}" fill="{maroon}"/>',
           f'<line x1="0" y1="{y0+14}" x2="{W}" y2="{y0+14}" stroke="{gold3}" stroke-width="4"/>',
           f'<line x1="0" y1="{y0+h-14}" x2="{W}" y2="{y0+h-14}" stroke="{gold3}" stroke-width="4"/>']
    cy, s = y0 + h / 2, (h - 50) / 2
    for i, x in enumerate(range(0, W + 120, 110)):
        out.append(f'<path d="M{x} {cy-s} {x+s} {cy} {x} {cy+s} {x-s} {cy}Z" fill="none" stroke="{gold3}" stroke-width="4"/>')
        out.append(f'<path d="M{x} {cy-s*0.42} {x+s*0.42} {cy} {x} {cy+s*0.42} {x-s*0.42} {cy}Z" fill="{gold3}"/>')
        out.append(f'<circle cx="{x+55}" cy="{cy}" r="6" fill="{gold3}"/>')
    return ''.join(out)
add('songket', 'Songket Diraja', 'SIJIL PENGHARGAAN', '#FFFDF5', '',
    songket_band(0, 170) + songket_band(H - 170, 170)
    + f'<rect x="80" y="230" width="{W-160}" height="{H-460}" fill="none" stroke="{gold3}" stroke-width="3"/>'
    + divider(W / 2, 600, maroon),
    {'ink': '#3B0A12', 'sub': '#6B3A42', 'line': maroon, 'title': CINZEL, 'title_color': maroon, 'body': SERIF, 'serif': SERIF},
    {'font': 'lora', 'size': 34, 'color': '#3B0A12', 'bold': True, 'upper': True},
    {'font': 'lora', 'size': 16, 'color': '#3B0A12', 'bold': False, 'upper': False})

# 7. Marun Reben
mar = '#7B1E2B'
ribbon = (f'<path d="M640 420h1690l-70 90 70 90H640l70-90z" fill="{mar}"/>'
          f'<path d="M760 420h1450v180H760z" fill="#9B2C3B"/>'
          f'<path d="M760 420v180l-50-30V450z" fill="#5A121D"/><path d="M2210 420v180l50-30V450z" fill="#5A121D"/>')
add('marun-reben', 'Marun Reben', 'SIJIL KECEMERLANGAN', '#FFFCF7', '',
    f'<rect x="60" y="60" width="{W-120}" height="{H-120}" fill="none" stroke="{mar}" stroke-width="26"/>'
    f'<rect x="104" y="104" width="{W-208}" height="{H-208}" fill="none" stroke="#C9A24A" stroke-width="4"/>'
    + four_corners(124, '#C9A24A', 0.8) + ribbon,
    {'ink': '#2E0D12', 'sub': '#5E3A3F', 'line': mar, 'title': CINZEL, 'title_color': '#FFF7EA', 'title_size': 96,
     'title_spacing': 6, 'body': SERIF, 'serif': SERIF},
    {'font': 'lora', 'size': 34, 'color': '#2E0D12', 'bold': True, 'upper': True},
    {'font': 'lora', 'size': 16, 'color': '#2E0D12', 'bold': False, 'upper': False})
# tajuk di atas reben: anjak ke tengah reben (y 545)
p = ROOT / 'templates/marun-reben.svg'
p.write_text(p.read_text().replace('y="520" text-anchor="middle" font-family="Cinzel, serif" font-size="96"',
                                   'y="545" text-anchor="middle" font-family="Cinzel, serif" font-size="96"').replace(
    'data-maxw="2100">{{tajuk}}', 'data-maxw="1400">{{tajuk}}'))

# 8. Sukan
orange, blue = '#F28C28', '#1D4E89'
add('sukan', 'Semangat Sukan', 'SIJIL PENYERTAAN', '#FFFFFF', '',
    f'<path d="M{W} 0V520L{W-900} 0Z" fill="{blue}"/><path d="M{W} 0V330L{W-560} 0Z" fill="{orange}"/>'
    f'<path d="M{W-1050} 0h90L{W} 610v90Z" fill="{orange}" opacity="0.35"/>'
    f'<path d="M0 {H}V{H-520}L900 {H}Z" fill="{blue}"/><path d="M0 {H}V{H-330}L560 {H}Z" fill="{orange}"/>'
    f'<path d="M1050 {H}h-90L0 {H-610}v-90Z" fill="{orange}" opacity="0.35"/>'
    f'<rect x="{W/2-120:.0f}" y="588" width="240" height="12" fill="{orange}"/>',
    {'ink': '#13233F', 'sub': '#44546A', 'line': blue, 'title': SANS, 'title_color': blue, 'title_weight': 800,
     'title_size': 118, 'title_spacing': 6, 'body': SANS, 'serif': SERIF},
    {'font': 'montserrat', 'size': 34, 'color': '#13233F', 'bold': True, 'upper': True},
    {'font': 'montserrat', 'size': 15, 'color': '#13233F', 'bold': False, 'upper': False})

# 9. Anugerah (daun laurel)
dg, lg = '#14532D', '#B8963E'
add('anugerah-laurel', 'Anugerah Laurel', 'SIJIL ANUGERAH', '#FDFCF6', '',
    f'<rect x="70" y="70" width="{W-140}" height="{H-140}" fill="none" stroke="{dg}" stroke-width="10"/>'
    f'<rect x="96" y="96" width="{W-192}" height="{H-192}" fill="none" stroke="{lg}" stroke-width="3"/>'
    + leaf_branch(330, 1600, 430, lg, flip=-1, n=11) + leaf_branch(W - 330, 1600, 430, lg, flip=1, n=11)
    + divider(W / 2, 600, lg),
    {'ink': '#0F2A1A', 'sub': '#3E5A47', 'line': dg, 'title': CINZEL, 'title_color': dg, 'body': SERIF, 'serif': SERIF},
    {'font': 'lora', 'size': 34, 'color': '#0F2A1A', 'bold': True, 'upper': True},
    {'font': 'lora', 'size': 16, 'color': '#0F2A1A', 'bold': False, 'upper': False},
    width=1900)

# 10. Batik Lembut
t2, cr = '#2A9D8F', '#E76F51'
batik = ''.join([
    flower(150, 150, 300, t2, cr, 10, 0.25), flower(150, 150, 170, cr, t2, 8, 0.35),
    flower(W - 150, 150, 300, cr, t2, 10, 0.25), flower(W - 150, 150, 170, t2, cr, 8, 0.35),
    flower(150, H - 150, 300, cr, t2, 10, 0.25), flower(150, H - 150, 170, t2, cr, 8, 0.35),
    flower(W - 150, H - 150, 300, t2, cr, 10, 0.25), flower(W - 150, H - 150, 170, cr, t2, 8, 0.35),
])
add('batik-lembut', 'Batik Lembut', 'SIJIL PENGHARGAAN', '#FBF7F2', '',
    batik + f'<rect x="120" y="120" width="{W-240}" height="{H-240}" fill="none" stroke="{t2}" stroke-width="3" stroke-opacity="0.6"/>'
    + divider(W / 2, 600, cr),
    {'ink': '#1E3A40', 'sub': '#4A6268', 'line': '#264653', 'title': SERIF, 'title_color': '#264653', 'title_weight': 700,
     'title_size': 112, 'title_spacing': 6, 'body': SERIF, 'serif': SERIF},
    {'font': 'greatvibes', 'size': 46, 'color': '#1E3A40', 'bold': False, 'upper': False},
    {'font': 'lora', 'size': 16, 'color': '#1E3A40', 'bold': False, 'upper': False}, ic_y=1025)

js = ('// Dijana oleh tools/build-templates.py. Jangan ubah dengan tangan: ubah skrip itu dan jalankan semula.\n'
      f'export const COMMON_DEFAULTS = {json.dumps(COMMON_DEFAULTS, ensure_ascii=False, indent=2)};\n\n'
      f'export const DESIGNS = {json.dumps(DESIGNS, ensure_ascii=False, indent=2)};\n')
(ROOT / 'js/designs.js').write_text(js, encoding='utf-8')
print(f'{len(DESIGNS)} template dijana')
