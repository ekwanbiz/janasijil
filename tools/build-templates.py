#!/usr/bin/env python3
"""Jana 10 template sijil (SVG), versi melintang dan menegak, serta katalog js/designs.js.

Jalankan semula selepas mengubah reka bentuk:  python3 tools/build-templates.py
Melintang: viewBox 2970 x 2100; menegak: 2100 x 2970 (1 unit = 0.1 mm, A4).
Teks program guna {{medan}}; js/designFill.js mengisinya.
"""
import json, math, random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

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

# Kedudukan teks (y) untuk setiap orientasi.
LAYOUT = {
    'landscape': dict(W=2970, H=2100, sekolah=330, tajuk=520, div=600, ayat1=735, nama=800, ic=975, ayat2=1185,
                      program=1300, tarikh=1395, line=1700, tname=1755, tjaw=1808, dual=640, half=300,
                      title=124, prog=78, width=2100, ribbon_y=420),
    'portrait': dict(W=2100, H=2970, sekolah=620, tajuk=880, div=960, ayat1=1160, nama=1235, ic=1420, ayat2=1680,
                     program=1810, tarikh=1915, line=2330, tname=2385, tjaw=2438, dual=430, half=250,
                     title=104, prog=70, width=1640, ribbon_y=780),
}


class Page:
    def __init__(self, orient):
        self.o = orient
        self.L = LAYOUT[orient]
        self.W, self.H = self.L['W'], self.L['H']


def text(field, y, size, fill, family, x, weight=400, italic=False, spacing=0, maxw=2000):
    st = ' font-style="italic"' if italic else ''
    ls = f' letter-spacing="{spacing}"' if spacing else ''
    return (f'<text x="{x:.0f}" y="{y}" text-anchor="middle" font-family="{family}" font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}"{st}{ls} data-maxw="{maxw:.0f}">{{{{{field}}}}}</text>')


def signatures(p, c, cx):
    L = p.L
    ink, sub, line, fam = c['ink'], c['sub'], c['line'], c['body']
    half = L['half']

    def block(x, n):
        return (f'<line x1="{x-half:.0f}" y1="{L["line"]}" x2="{x+half:.0f}" y2="{L["line"]}" stroke="{line}" stroke-width="3"/>'
                + text(f'ttd{n}_nama', L['tname'], 40, ink, fam, x, weight=700, maxw=half * 2 + 140)
                + text(f'ttd{n}_jawatan', L['tjaw'], 34, sub, fam, x, maxw=half * 2 + 140))

    return (f'<g display="{{{{single_display}}}}">{block(cx, 1)}</g>'
            f'<g display="{{{{dual_display}}}}">{block(cx - L["dual"], 1)}{block(cx + L["dual"], 2)}</g>')


def body(p, c, cx, width, title_y=None, title_maxw=None):
    L = p.L
    sub = c['sub']
    title_size = round(c.get('title_size', 124) * L['title'] / 124)
    return '\n'.join([
        text('sekolah', L['sekolah'], 46, sub, c['body'], cx, weight=600, spacing=6, maxw=width),
        text('tajuk', title_y or L['tajuk'], title_size, c['title_color'], c['title'], cx, weight=c.get('title_weight', 600),
             spacing=c.get('title_spacing', 8), maxw=title_maxw or width),
        text('ayat1', L['ayat1'], 52, sub, c['serif'], cx, italic=True, maxw=width),
        text('ayat2', L['ayat2'], 50, sub, c['serif'], cx, italic=True, maxw=width),
        text('program', L['program'], L['prog'], c['ink'], c['body'], cx, weight=700, maxw=width),
        text('tarikh', L['tarikh'], 44, sub, c['body'], cx, maxw=width),
        signatures(p, c, cx),
    ])


def svg(p, defs, deco, content, bg):
    W, H = p.W, p.H
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>{defs}</defs>
<rect width="{W}" height="{H}" fill="{bg}"/>
{deco}
{content}
</svg>
'''


# ---------- unsur hiasan ----------

def corner_flourish(x, y, sx, sy, color, size=1.0):
    return (f'<g transform="translate({x} {y}) scale({sx * size} {sy * size})" fill="none" stroke="{color}" stroke-linecap="round">'
            '<path d="M0 260V70Q0 0 70 0h190" stroke-width="6"/>'
            '<path d="M40 260V95Q40 40 95 40h165" stroke-width="2.5"/>'
            '<path d="M70 52 88 70 70 88 52 70Z" fill="' + color + '" stroke="none"/>'
            '<path d="M120 0q30 40 0 80M0 120q40 30 80 0" stroke-width="3"/></g>')


def four_corners(p, inset, color, size=1.0):
    W, H = p.W, p.H
    return ''.join([corner_flourish(inset, inset, 1, 1, color, size), corner_flourish(W - inset, inset, -1, 1, color, size),
                    corner_flourish(inset, H - inset, 1, -1, color, size), corner_flourish(W - inset, H - inset, -1, -1, color, size)])


def frame(p, inset, color, width):
    return f'<rect x="{inset}" y="{inset}" width="{p.W - 2*inset}" height="{p.H - 2*inset}" fill="none" stroke="{color}" stroke-width="{width}"/>'


def divider(cx, y, color, w=260):
    return (f'<line x1="{cx-w:.0f}" y1="{y}" x2="{cx-30:.0f}" y2="{y}" stroke="{color}" stroke-width="3"/>'
            f'<path d="M{cx:.0f} {y-16} {cx+16:.0f} {y} {cx:.0f} {y+16} {cx-16:.0f} {y}Z" fill="{color}"/>'
            f'<line x1="{cx+30:.0f}" y1="{y}" x2="{cx+w:.0f}" y2="{y}" stroke="{color}" stroke-width="3"/>')


def leaf_branch(x, y_bottom, y_top, color, flip=1, n=9):
    """Cabang daun laurel menegak: batang melengkung, daun berselang kiri-kanan menghala ke atas."""
    bend = 70 * flip
    out = [f'<path d="M{x} {y_bottom} Q{x + bend} {(y_bottom + y_top) / 2} {x} {y_top}" fill="none" '
           f'stroke="{color}" stroke-width="7" stroke-linecap="round"/>']
    for i in range(n):
        t = (i + 0.5) / n
        py = y_bottom + (y_top - y_bottom) * t
        px = x + bend * 2 * t * (1 - t)
        for side in (-1, 1):
            cx_, cy_ = px + side * 34, py - 26
            out.append(f'<ellipse cx="{cx_:.0f}" cy="{cy_:.0f}" rx="17" ry="46" fill="{color}" '
                       f'transform="rotate({side * 38} {cx_:.0f} {cy_:.0f})"/>')
    out.append(f'<ellipse cx="{x}" cy="{y_top - 40}" rx="16" ry="42" fill="{color}"/>')
    return ''.join(out)


def flower(x, y, r, c1, c2, petals=8, op=0.85):
    out = []
    for i in range(petals):
        a = 360 / petals * i
        out.append(f'<ellipse cx="{x}" cy="{y - r*0.55:.0f}" rx="{r*0.26:.0f}" ry="{r*0.55:.0f}" fill="{c1}" opacity="{op}" transform="rotate({a:.0f} {x} {y})"/>')
    out.append(f'<circle cx="{x}" cy="{y}" r="{r*0.22:.0f}" fill="{c2}"/>')
    return ''.join(out)


SERIF = "Lora, serif"
SANS = "Montserrat, sans-serif"
CINZEL = "Cinzel, serif"
JAKARTA = "'Plus Jakarta Sans', sans-serif"


# ---------- 10 reka bentuk: setiap satu fungsi(p) -> (bg, defs, deco, warna, pilihan) ----------

def klasik_emas(p):
    gold = '#B08D3C'
    deco = (frame(p, 70, gold, 16) + frame(p, 92, gold, 4) + frame(p, 130, '#DCC9A0', 2)
            + four_corners(p, 150, gold) + divider(p.W / 2, p.L['div'], gold))
    c = {'ink': '#3A2E14', 'sub': '#6B5A35', 'line': '#6B5A35', 'title': CINZEL, 'title_color': '#7A5C1E', 'body': SERIF, 'serif': SERIF}
    return '#FFFDF7', '', deco, c, {}


def diraja_biru(p):
    navy, gold = '#14305C', '#C9A24A'
    W, H = p.W, p.H
    if p.o == 'landscape':
        sx, sy = 390, 1730
    else:
        sx, sy = W / 2, 380
    seal = (f'<g transform="translate({sx:.0f} {sy})"><circle r="125" fill="{gold}"/><circle r="102" fill="none" stroke="#FFF8E5" stroke-width="4"/>'
            + ''.join(f'<path d="M0 -95 L8 -80 L-8 -80Z" fill="#FFF8E5" transform="rotate({i*30})"/>' for i in range(12))
            + '<path d="M0 -48 14 -15 50 -15 21 6 32 42 0 20 -32 42 -21 6 -50 -15 -14 -15Z" fill="#FFF8E5"/></g>')
    deco = (f'<rect width="{W}" height="{H}" fill="{navy}"/><rect x="70" y="70" width="{W-140}" height="{H-140}" fill="#FFFFFF"/>'
            + frame(p, 100, gold, 6) + frame(p, 118, gold, 2) + divider(W / 2, p.L['div'], gold) + seal)
    c = {'ink': '#14213D', 'sub': '#3D4E6B', 'line': navy, 'title': CINZEL, 'title_color': navy, 'body': SERIF, 'serif': SERIF}
    return '#FFFFFF', '', deco, c, {}


def hijau_sekolah(p):
    teal = '#0F766E'
    W, H = p.W, p.H
    band = 430 if p.o == 'landscape' else 300
    stripes = ''.join(f'<line x1="{-200 + i*60}" y1="{H}" x2="{220 + i*60}" y2="0" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="14"/>' for i in range(14))
    cx = (band + 22 + W) / 2
    deco = (f'<rect width="{band}" height="{H}" fill="{teal}"/><g clip-path="url(#band)">{stripes}</g>'
            f'<rect x="{band}" width="22" height="{H}" fill="#F2B544"/>'
            f'<rect x="{band + 130}" y="110" width="{W - band - 240}" height="{H-220}" fill="none" stroke="#CFE3DD" stroke-width="4"/>'
            f'<rect x="{cx-110:.0f}" y="{p.L["div"] - 10}" width="220" height="10" rx="5" fill="#F2B544"/>')
    c = {'ink': '#14302B', 'sub': '#3F5A55', 'line': teal, 'title': SANS, 'title_color': teal, 'title_weight': 700,
         'title_size': 116, 'title_spacing': 10, 'body': SANS, 'serif': SERIF}
    width = 2000 if p.o == 'landscape' else 1480
    return '#FFFFFF', f'<clipPath id="band"><rect width="{band}" height="{H}"/></clipPath>', deco, c, {'cx': cx, 'width': width}


def moden_minimal(p):
    coral = '#D9480F'
    W, H = p.W, p.H
    deco = (frame(p, 90, '#1F2A28', 3)
            + f'<rect x="90" y="90" width="240" height="14" fill="{coral}"/><rect x="{W-330}" y="{H-104}" width="240" height="14" fill="{coral}"/>'
            + f'<rect x="{W/2-70:.0f}" y="{p.L["div"] - 10}" width="140" height="8" fill="{coral}"/>')
    c = {'ink': '#1F2A28', 'sub': '#55615E', 'line': '#1F2A28', 'title': SANS, 'title_color': '#1F2A28', 'title_weight': 700,
         'title_size': 112, 'title_spacing': 14, 'body': SANS, 'serif': SERIF}
    return '#FFFFFF', '', deco, c, {}


def ceria(p):
    W, H = p.W, p.H
    rnd = random.Random(7 if p.o == 'landscape' else 11)
    palette = ['#E4572E', '#F2B544', '#2A9D8F', '#2F80ED', '#E76F9A', '#76B041']
    shapes = []
    while len(shapes) < 70:
        x, y = rnd.uniform(120, W - 120), rnd.uniform(120, H - 120)
        if 260 < x < W - 260 and 230 < y < H - 230:
            continue  # jangan ganggu kawasan teks
        col = rnd.choice(palette)
        k = rnd.random()
        r = rnd.uniform(12, 30)
        if k < 0.4:
            shapes.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}" fill="{col}"/>')
        elif k < 0.7:
            pts = ' '.join(
                f'{x + (r*1.6 if i % 2 == 0 else r*0.7)*math.cos(math.radians(a)):.0f},{y + (r*1.6 if i % 2 == 0 else r*0.7)*math.sin(math.radians(a)):.0f}'
                for i, a in enumerate(range(-90, 270, 36)))
            shapes.append(f'<polygon points="{pts}" fill="{col}"/>')
        else:
            a = rnd.uniform(0, 180)
            shapes.append(f'<rect x="{x-r:.0f}" y="{y-r/3:.0f}" width="{r*2:.0f}" height="{r*0.7:.0f}" rx="4" fill="{col}" transform="rotate({a:.0f} {x:.0f} {y:.0f})"/>')
    deco = (f'<rect x="80" y="80" width="{W-160}" height="{H-160}" rx="70" fill="none" stroke="#2F80ED" stroke-width="14"/>'
            f'<rect x="112" y="112" width="{W-224}" height="{H-224}" rx="52" fill="none" stroke="#F2B544" stroke-width="5" stroke-dasharray="26 18"/>'
            + ''.join(shapes))
    c = {'ink': '#1D3557', 'sub': '#44546A', 'line': '#1D3557', 'title': JAKARTA, 'title_color': '#E4572E', 'title_weight': 800,
         'title_size': 120, 'title_spacing': 4, 'body': JAKARTA, 'serif': JAKARTA}
    return '#FFFBF0', '', deco, c, {}


def songket(p):
    maroon, gold = '#6E1423', '#D4A74A'
    W, H = p.W, p.H

    def band(y0, h):
        out = [f'<rect y="{y0}" width="{W}" height="{h}" fill="{maroon}"/>',
               f'<line x1="0" y1="{y0+14}" x2="{W}" y2="{y0+14}" stroke="{gold}" stroke-width="4"/>',
               f'<line x1="0" y1="{y0+h-14}" x2="{W}" y2="{y0+h-14}" stroke="{gold}" stroke-width="4"/>']
        cy, s = y0 + h / 2, (h - 50) / 2
        for x in range(0, W + 120, 110):
            out.append(f'<path d="M{x} {cy-s} {x+s} {cy} {x} {cy+s} {x-s} {cy}Z" fill="none" stroke="{gold}" stroke-width="4"/>')
            out.append(f'<path d="M{x} {cy-s*0.42} {x+s*0.42} {cy} {x} {cy+s*0.42} {x-s*0.42} {cy}Z" fill="{gold}"/>')
            out.append(f'<circle cx="{x+55}" cy="{cy}" r="6" fill="{gold}"/>')
        return ''.join(out)

    deco = (band(0, 170) + band(H - 170, 170)
            + f'<rect x="80" y="230" width="{W-160}" height="{H-460}" fill="none" stroke="{gold}" stroke-width="3"/>'
            + divider(W / 2, p.L['div'], maroon))
    c = {'ink': '#3B0A12', 'sub': '#6B3A42', 'line': maroon, 'title': CINZEL, 'title_color': maroon, 'body': SERIF, 'serif': SERIF}
    return '#FFFDF5', '', deco, c, {}


def marun_reben(p):
    mar = '#7B1E2B'
    W = p.W
    cx, y = W / 2, p.L['ribbon_y']
    hw = 845 if p.o == 'landscape' else 760   # separuh lebar reben
    inner = hw - 120
    ribbon = (f'<path d="M{cx-hw:.0f} {y}h{2*hw}l-70 90 70 90H{cx-hw:.0f}l70-90z" fill="{mar}"/>'
              f'<path d="M{cx-inner:.0f} {y}h{2*inner}v180H{cx-inner:.0f}z" fill="#9B2C3B"/>'
              f'<path d="M{cx-inner:.0f} {y}v180l-50-30V{y+30}z" fill="#5A121D"/><path d="M{cx+inner:.0f} {y}v180l50-30V{y+30}z" fill="#5A121D"/>')
    deco = frame(p, 60, mar, 26) + frame(p, 104, '#C9A24A', 4) + four_corners(p, 124, '#C9A24A', 0.8) + ribbon
    c = {'ink': '#2E0D12', 'sub': '#5E3A3F', 'line': mar, 'title': CINZEL, 'title_color': '#FFF7EA', 'title_size': 96,
         'title_spacing': 6, 'body': SERIF, 'serif': SERIF}
    return '#FFFCF7', '', deco, c, {'title_y': y + 125, 'title_maxw': 2 * inner - 80}


def sukan(p):
    orange, blue = '#F28C28', '#1D4E89'
    W, H = p.W, p.H
    k = 1.0 if p.o == 'landscape' else 0.8
    a, b2, c3, d4 = 900 * k, 520 * k, 560 * k, 330 * k
    deco = (f'<path d="M{W} 0V{b2:.0f}L{W-a:.0f} 0Z" fill="{blue}"/><path d="M{W} 0V{d4:.0f}L{W-c3:.0f} 0Z" fill="{orange}"/>'
            f'<path d="M{W-1050*k:.0f} 0h{90*k:.0f}L{W} {610*k:.0f}v{90*k:.0f}Z" fill="{orange}" opacity="0.35"/>'
            f'<path d="M0 {H}V{H-b2:.0f}L{a:.0f} {H}Z" fill="{blue}"/><path d="M0 {H}V{H-d4:.0f}L{c3:.0f} {H}Z" fill="{orange}"/>'
            f'<path d="M{1050*k:.0f} {H}h-{90*k:.0f}L0 {H-610*k:.0f}v-{90*k:.0f}Z" fill="{orange}" opacity="0.35"/>'
            f'<rect x="{W/2-120:.0f}" y="{p.L["div"] - 12}" width="240" height="12" fill="{orange}"/>')
    c = {'ink': '#13233F', 'sub': '#44546A', 'line': blue, 'title': SANS, 'title_color': blue, 'title_weight': 800,
         'title_size': 118, 'title_spacing': 6, 'body': SANS, 'serif': SERIF}
    return '#FFFFFF', '', deco, c, {}


def anugerah_laurel(p):
    dg, lg = '#14532D', '#B8963E'
    W, H = p.W, p.H
    if p.o == 'landscape':
        x, yb, yt, n, width = 330, 1600, 430, 11, 1900
    else:
        x, yb, yt, n, width = 230, 2150, 800, 12, 1360
    deco = (frame(p, 70, dg, 10) + frame(p, 96, lg, 3)
            + leaf_branch(x, yb, yt, lg, flip=-1, n=n) + leaf_branch(W - x, yb, yt, lg, flip=1, n=n)
            + divider(W / 2, p.L['div'], lg))
    c = {'ink': '#0F2A1A', 'sub': '#3E5A47', 'line': dg, 'title': CINZEL, 'title_color': dg, 'body': SERIF, 'serif': SERIF}
    return '#FDFCF6', '', deco, c, {'width': width}


def batik_lembut(p):
    t2, cr = '#2A9D8F', '#E76F51'
    W, H = p.W, p.H
    fl = ''.join([
        flower(150, 150, 300, t2, cr, 10, 0.25), flower(150, 150, 170, cr, t2, 8, 0.35),
        flower(W - 150, 150, 300, cr, t2, 10, 0.25), flower(W - 150, 150, 170, t2, cr, 8, 0.35),
        flower(150, H - 150, 300, cr, t2, 10, 0.25), flower(150, H - 150, 170, t2, cr, 8, 0.35),
        flower(W - 150, H - 150, 300, t2, cr, 10, 0.25), flower(W - 150, H - 150, 170, cr, t2, 8, 0.35),
    ])
    deco = (fl + f'<rect x="120" y="120" width="{W-240}" height="{H-240}" fill="none" stroke="{t2}" stroke-width="3" stroke-opacity="0.6"/>'
            + divider(W / 2, p.L['div'], cr))
    c = {'ink': '#1E3A40', 'sub': '#4A6268', 'line': '#264653', 'title': SERIF, 'title_color': '#264653', 'title_weight': 700,
         'title_size': 112, 'title_spacing': 6, 'body': SERIF, 'serif': SERIF}
    return '#FBF7F2', '', deco, c, {}


SCRIPT_NAME = {'font': 'greatvibes', 'size': 46, 'bold': False, 'upper': False}

DESIGN_SPECS = [
    # id, label, tajuk, fungsi, font nama, font IC
    ('klasik-emas', 'Klasik Emas', 'SIJIL PENGHARGAAN', klasik_emas,
     {**SCRIPT_NAME, 'color': '#3A2E14'}, {'font': 'lora', 'size': 16, 'color': '#3A2E14', 'bold': False, 'upper': False}),
    ('diraja-biru', 'Diraja Biru', 'SIJIL PENGHARGAAN', diraja_biru,
     {'font': 'lora', 'size': 34, 'color': '#14213D', 'bold': True, 'upper': True}, {'font': 'lora', 'size': 16, 'color': '#14213D', 'bold': False, 'upper': False}),
    ('hijau-sekolah', 'Hijau Sekolah', 'SIJIL PENYERTAAN', hijau_sekolah,
     {'font': 'montserrat', 'size': 32, 'color': '#14302B', 'bold': True, 'upper': True}, {'font': 'montserrat', 'size': 15, 'color': '#14302B', 'bold': False, 'upper': False}),
    ('moden-minimal', 'Moden Minimal', 'SIJIL PENYERTAAN', moden_minimal,
     {'font': 'montserrat', 'size': 32, 'color': '#1F2A28', 'bold': True, 'upper': True}, {'font': 'montserrat', 'size': 15, 'color': '#1F2A28', 'bold': False, 'upper': False}),
    ('ceria', 'Ceria Berwarna', 'SIJIL PENCAPAIAN', ceria,
     {'font': 'montserrat', 'size': 34, 'color': '#1D4E89', 'bold': True, 'upper': True}, {'font': 'montserrat', 'size': 15, 'color': '#1D3557', 'bold': False, 'upper': False}),
    ('songket', 'Songket Diraja', 'SIJIL PENGHARGAAN', songket,
     {'font': 'lora', 'size': 34, 'color': '#3B0A12', 'bold': True, 'upper': True}, {'font': 'lora', 'size': 16, 'color': '#3B0A12', 'bold': False, 'upper': False}),
    ('marun-reben', 'Marun Reben', 'SIJIL KECEMERLANGAN', marun_reben,
     {'font': 'lora', 'size': 34, 'color': '#2E0D12', 'bold': True, 'upper': True}, {'font': 'lora', 'size': 16, 'color': '#2E0D12', 'bold': False, 'upper': False}),
    ('sukan', 'Semangat Sukan', 'SIJIL PENYERTAAN', sukan,
     {'font': 'montserrat', 'size': 34, 'color': '#13233F', 'bold': True, 'upper': True}, {'font': 'montserrat', 'size': 15, 'color': '#13233F', 'bold': False, 'upper': False}),
    ('anugerah-laurel', 'Anugerah Laurel', 'SIJIL ANUGERAH', anugerah_laurel,
     {'font': 'lora', 'size': 34, 'color': '#0F2A1A', 'bold': True, 'upper': True}, {'font': 'lora', 'size': 16, 'color': '#0F2A1A', 'bold': False, 'upper': False}),
    ('batik-lembut', 'Batik Lembut', 'SIJIL PENGHARGAAN', batik_lembut,
     {**SCRIPT_NAME, 'color': '#1E3A40'}, {'font': 'lora', 'size': 16, 'color': '#1E3A40', 'bold': False, 'upper': False}),
]


def build_layout(id_, fn, name, ic, orient):
    p = Page(orient)
    bg, defs, deco, colors, opt = fn(p)
    cx = opt.get('cx', p.W / 2)
    width = opt.get('width', p.L['width'])
    content = body(p, colors, cx, width, opt.get('title_y'), opt.get('title_maxw'))
    file = f'templates/{id_}.svg' if orient == 'landscape' else f'templates/{id_}-menegak.svg'
    (ROOT / file).write_text(svg(p, defs, deco, content, bg), encoding='utf-8')
    W, H, L = p.W, p.H, p.L
    nama_w = min(width, 2000)
    ic_w = 1000 if orient == 'landscape' else 900
    ic_y = L['ic'] + (50 if name['font'] == 'greatvibes' else 0)  # ekor huruf tulisan tangan perlukan ruang
    # Kertas menegak lebih sempit: nama sedikit kecil supaya nisbahnya sama
    k = 1.0 if orient == 'landscape' else 0.9
    return {
        'file': file,
        'fields': {
            'nama': {'x': round((cx - nama_w / 2) / W, 4), 'y': round(L['nama'] / H, 4), 'w': round(nama_w / W, 4),
                     'h': round(160 / H, 4), **name, 'size': round(name['size'] * k)},
            'ic': {'x': round((cx - ic_w / 2) / W, 4), 'y': round(ic_y / H, 4), 'w': round(ic_w / W, 4),
                   'h': round(90 / H, 4), **ic},
        },
    }


def main():
    (ROOT / 'templates').mkdir(exist_ok=True)
    designs = []
    for id_, label, tajuk, fn, name, ic in DESIGN_SPECS:
        designs.append({
            'id': id_, 'label': label, 'defaults': {'tajuk': tajuk},
            'landscape': build_layout(id_, fn, name, ic, 'landscape'),
            'portrait': build_layout(id_, fn, name, ic, 'portrait'),
        })
    js = ('// Dijana oleh tools/build-templates.py. Jangan ubah dengan tangan: ubah skrip itu dan jalankan semula.\n'
          f'export const COMMON_DEFAULTS = {json.dumps(COMMON_DEFAULTS, ensure_ascii=False, indent=2)};\n\n'
          f'export const DESIGNS = {json.dumps(designs, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'js/designs.js').write_text(js, encoding='utf-8')
    print(f'{len(designs)} template x 2 orientasi dijana')


if __name__ == '__main__':
    main()
