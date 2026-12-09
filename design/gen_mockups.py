"""Builds the round-1 home page mockups as SVG for FigCraft (concepts A, B, C; desktop + phone)."""
import os, html

OUT = os.path.join(os.path.dirname(__file__), "svg")
os.makedirs(OUT, exist_ok=True)

INK, PAPER, WHITE = "#140F2B", "#F7F6FB", "#FFFFFF"
VIO, VIO_D, VIO_T = "#6D3BF5", "#4B22C9", "#EFEAFF"
TEAL, AQUA, TEAL_T = "#0FB5A3", "#5EEAD4", "#E3FAF6"
MUTED, LINE = "#5E5A76", "#E4E1EE"
D, B, S = "Bricolage Grotesque", "Inter", "Instrument Serif"

def esc(t): return html.escape(t, quote=True)

class Svg:
    def __init__(s, w, h, bg=PAPER):
        s.w, s.h, s.parts, s.defs = w, h, [], []
        s.rect(0, 0, w, h, bg)
    def add(s, x): s.parts.append(x)
    def rect(s, x, y, w, h, fill, rx=0, stroke=None, sw=1, op=1, dash=None):
        st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
        da = f' stroke-dasharray="{dash}"' if dash else ""
        s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"{st}{da} opacity="{op}"/>')
    def text(s, x, y, t, size=16, fill=INK, font=B, weight=400, ls=0, anchor="start", italic=False, op=1, lh=None):
        lines = t if isinstance(t, list) else [t]
        lh = lh or size * 1.15
        fs = ' font-style="italic"' if italic else ""
        sp = "".join(f'<tspan x="{x}" dy="{0 if i == 0 else lh}">{esc(l)}</tspan>' for i, l in enumerate(lines))
        s.add(f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}"{fs} '
              f'letter-spacing="{ls}" fill="{fill}" text-anchor="{anchor}" opacity="{op}">{sp}</text>')
    def line(s, x1, y1, x2, y2, stroke=LINE, sw=1, dash=None):
        da = f' stroke-dasharray="{dash}"' if dash else ""
        s.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"{da}/>')
    def path(s, d, fill="none", stroke=None, sw=1.5, op=1):
        st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round"' if stroke else ""
        s.add(f'<path d="{d}" fill="{fill}"{st} opacity="{op}"/>')
    def circle(s, cx, cy, r, fill, op=1, stroke=None, sw=1):
        st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
        s.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" opacity="{op}"{st}/>')
    def grad(s, gid, stops, x2=1, y2=1, radial=False, cx=.5, cy=.5, r=.6):
        st = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
        if radial:
            s.defs.append(f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{r}">{st}</radialGradient>')
        else:
            s.defs.append(f'<linearGradient id="{gid}" x1="0" y1="0" x2="{x2}" y2="{y2}">{st}</linearGradient>')
        return f"url(#{gid})"
    def save(s, name):
        body = "\n".join(s.parts)
        out = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.w}" height="{s.h}" viewBox="0 0 {s.w} {s.h}">'
               f'<defs>{"".join(s.defs)}</defs>{body}</svg>')
        open(os.path.join(OUT, name), "w").write(out)

# ---------- shared pieces ----------
def mark(s, x, y, size=34, fill=VIO, glyph=WHITE):
    s.rect(x, y, size, size, fill, rx=size * .3)
    k = size / 24
    s.path(f"M{x+12*k} {y+5*k}V{y+19*k}M{x+7.5*k} {y+19.5*k}h{9*k}M{x+5*k} {y+8*k}h{14*k}", stroke=glyph, sw=2 * k)
    s.path(f"M{x+5*k} {y+8*k} {x+2.8*k} {y+13*k}a{2.3*k} {2.3*k} 0 0 0 {4.4*k} 0zM{x+19*k} {y+8*k} {x+16.8*k} {y+13*k}a{2.3*k} {2.3*k} 0 0 0 {4.4*k} 0z", fill=glyph, op=.35, stroke=glyph, sw=1.6 * k)
    s.circle(x + 12 * k, y + 5 * k, 1.3 * k, AQUA)

def nav(s, x0, x1, y=34, dark=False):
    c = WHITE if dark else INK
    mark(s, x0, y - 17, 34, VIO if not dark else WHITE, WHITE if not dark else VIO)
    if dark:  # redraw glyph in violet on white mark
        pass
    s.text(x0 + 46, y + 7, "Nyaya", 22, c, D, 800, -0.5)
    links = ["Ask", "IPC → BNS", "Your rights", "Students", "All tools"]
    xx = x0 + 300
    for l in links:
        s.text(xx, y + 6, l, 15, c, B, 500, op=.82)
        xx += len(l) * 8.6 + 34
    s.rect(x1 - 210, y - 20, 104, 40, "none", rx=20, stroke=(WHITE if dark else LINE), sw=1)
    s.text(x1 - 158, y + 5, "हिन्दी", 14, c, B, 600, anchor="middle")
    s.rect(x1 - 94, y - 20, 94, 40, WHITE if dark else INK, rx=20)
    s.text(x1 - 47, y + 5, "Sign in", 14, INK if dark else WHITE, B, 700, anchor="middle")

def ask_box(s, x, y, w, h=68, label="Describe what happened, or ask a question…", dark=False):
    s.rect(x, y + 6, w, h, VIO, rx=h / 2, op=.12)
    s.rect(x, y, w, h, WHITE, rx=h / 2, stroke=(VIO if not dark else WHITE), sw=1.5)
    s.text(x + 30, y + h / 2 + 6, label, 17, MUTED, B, 400)
    # mic
    s.circle(x + w - 150, y + h / 2, 20, VIO_T)
    s.path(f"M{x+w-150} {y+h/2-9}v10M{x+w-157} {y+h/2+1}a7 7 0 0 0 14 0M{x+w-150} {y+h/2+8}v4", stroke=VIO, sw=2)
    s.rect(x + w - 118, y + 8, 110, h - 16, VIO, rx=(h - 16) / 2)
    s.text(x + w - 63, y + h / 2 + 6, "Ask  →", 16, WHITE, B, 700, anchor="middle")

def cite(s, x, y, t, fill=TEAL_T, ink="#0B7F73"):
    w = len(t) * 7.4 + 22
    s.rect(x, y - 15, w, 24, fill, rx=7)
    s.text(x + 11, y + 2, t, 12.5, ink, B, 700)
    return w

def source_card(s, x, y, w, tag, title, sub):
    s.rect(x, y, w, 84, WHITE, rx=16, stroke=LINE)
    s.rect(x, y, 5, 84, TEAL, rx=2)
    s.text(x + 22, y + 26, tag.upper(), 11, TEAL, B, 700, 1)
    s.text(x + 22, y + 50, title, 16, INK, B, 700)
    s.text(x + 22, y + 70, sub, 13, MUTED, B, 400)

ANSWER = [
    "No. A landlord cannot put you out by",
    "force; they must go through the legal",
    "process.",
]
ANSWER2 = [
    "For a month-to-month tenancy, 15 days'",
    "written notice is the default, unless your",
    "agreement or state rent law says otherwise.",
]
SITUATIONS = ["Home & rent", "Cheque bounced", "Online fraud", "Police & FIR", "Faulty product", "Salary not paid", "Marriage & family"]

# =====================================================================
# CONCEPT A — The Receipt (desktop)
# =====================================================================
def concept_a():
    s = Svg(1440, 1820)
    L, R = 96, 1344
    nav(s, L, R)
    s.line(L, 78, R, 78)
    # left column
    s.rect(L, 150, 214, 32, TEAL_T, rx=16)
    s.circle(L + 18, 166, 5, TEAL)
    s.text(L + 32, 171, "Supreme Court · 6 High Courts · Acts", 12.5, "#0B7F73", B, 600)
    s.text(L, 278, ["Ask Indian law.", "Get the"], 92, INK, D, 800, -3.5, lh=96)
    s.text(L + 344, 374, "receipts.", 104, VIO, S, 400, -1, italic=True)
    s.text(L, 438, ["Plain answers in English, Hindi and six more languages.", "Every line points to the judgment or Act."], 19, MUTED, B, 400, lh=29)
    ask_box(s, L, 506, 600)
    xx = L + 4
    for t in ["Got a notice?", "Free lawyer · 15100", "Ask on WhatsApp"]:
        s.text(xx, 612, t, 15, INK, B, 600)
        s.line(xx, 619, xx + len(t) * 7.9, 619, VIO, 1.5)
        xx += len(t) * 7.9 + 34
    s.text(L, 668, "Free · No sign-up · Information, not legal advice", 13, MUTED, B, 500)

    # right: the receipt
    rx, ry, rw, rh = 874, 132, 470, 600
    s.rect(rx + 10, ry + 16, rw, rh, VIO, rx=6, op=.08)
    s.rect(rx, ry, rw, rh, WHITE, rx=4, stroke=LINE)
    for i in range(0, rw, 18):  # perforation
        s.circle(rx + 9 + i, ry, 5, PAPER)
        s.circle(rx + 9 + i, ry + rh, 5, PAPER)
    s.text(rx + 32, ry + 46, "EXAMPLE ANSWER", 11.5, MUTED, B, 700, 1.4)
    s.text(rx + rw - 32, ry + 46, "2 sources", 11.5, TEAL, B, 700, 1, anchor="end")
    s.line(rx + 32, ry + 62, rx + rw - 32, ry + 62, LINE, 1, "4 4")
    s.text(rx + 32, ry + 100, "“Can my landlord throw me out", 22, INK, S, 400, italic=True)
    s.text(rx + 32, ry + 128, "without notice?”", 22, INK, S, 400, italic=True)
    s.text(rx + 32, ry + 176, ANSWER, 16.5, INK, B, 400, lh=26)
    cite(s, rx + 102, ry + 228, "SC · Rame Gowda, 2004")
    s.text(rx + 32, ry + 272, ANSWER2, 16.5, INK, B, 400, lh=26)
    cite(s, rx + 32, ry + 356, "TPA § 106")
    s.line(rx + 32, ry + 392, rx + rw - 32, ry + 392, LINE, 1, "4 4")
    source_card(s, rx + 32, ry + 412, rw - 64, "Supreme Court · binding", "Rame Gowda v. M. Varadappa Naidu", "(2004) 1 SCC 769 · settled possession")
    source_card(s, rx + 32, ry + 506, rw - 64, "Central Act", "Transfer of Property Act, 1882 · s. 106", "Notice to end a lease")
    # thread lines from chips to cards
    s.path(f"M{rx+290} {ry+228} C {rx+rw+40} {ry+228}, {rx+rw+40} {ry+454}, {rx+rw-32} {ry+454}", stroke=TEAL, sw=1.4, op=.7)
    s.path(f"M{rx+120} {ry+356} C {rx+rw+70} {ry+356}, {rx+rw+70} {ry+548}, {rx+rw-32} {ry+548}", stroke=TEAL, sw=1.4, op=.7)

    # screen 2: typographic index of situations
    y0 = 900
    s.rect(0, y0, 1440, 920, WHITE)
    s.text(L, y0 + 110, "Start from what happened.", 54, INK, D, 800, -2)
    s.text(R, y0 + 106, "Tap one and we'll write the question for you.", 16, MUTED, B, 400, anchor="end")
    y = y0 + 170
    for i, t in enumerate(SITUATIONS):
        s.line(L, y, R, y, LINE)
        s.text(L, y + 62, f"0{i+1}", 15, TEAL, B, 700, 1)
        s.text(L + 90, y + 66, t, 40, INK, D, 700, -1.2)
        if i == 1:
            s.rect(L, y + 1, R - L, 92, VIO_T)
            s.text(L, y + 62, f"0{i+1}", 15, VIO, B, 700, 1)
            s.text(L + 90, y + 66, t, 40, VIO, D, 800, -1.2)
            s.text(L + 470, y + 58, "“A cheque someone gave me bounced. What can I do?”", 17, VIO_D, S, 400, italic=True)
            s.circle(R - 30, y + 46, 22, VIO)
            s.text(R - 30, y + 52, "→", 18, WHITE, B, 700, anchor="middle")
        else:
            s.text(R - 30, y + 54, "→", 22, MUTED, B, 500, anchor="middle")
        y += 92
    s.line(L, y, R, y, LINE)
    s.save("A-receipt-desktop.svg")

# =====================================================================
# CONCEPT B — Aurora (desktop)
# =====================================================================
def concept_b():
    s = Svg(1440, 1820, WHITE)
    g1 = s.grad("bg", [(0, "#1B0B4A", 1), (.55, "#3A1C9C", 1), (1, "#0C6E6A", 1)], 1, .9)
    s.rect(0, 0, 1440, 900, g1)
    s.grad("glowV", [(0, "#8B5CF6", .85), (1, "#8B5CF6", 0)], radial=True)
    s.grad("glowT", [(0, "#2DD4BF", .8), (1, "#2DD4BF", 0)], radial=True)
    s.circle(1100, 260, 420, "url(#glowV)", .55)
    s.circle(1250, 720, 380, "url(#glowT)", .55)
    s.circle(180, 820, 300, "url(#glowT)", .25)
    # fine ribbons
    for i in range(14):
        yy = 140 + i * 34
        s.path(f"M 560 {yy+300} C 900 {yy+120}, 1100 {yy+420}, 1440 {yy+160}", stroke=WHITE, sw=1, op=.06 + i * .006)
    L, R = 96, 1344
    nav(s, L, R, dark=True)
    s.text(L, 420, ["Indian law,", "in plain words."], 112, WHITE, D, 800, -4.5, lh=112)
    s.text(L, 600, "With the judgment behind every line.", 22, "#CFC7F2", B, 400)
    ask_box(s, L, 650, R - L, 76, "My landlord kept my deposit and stopped answering calls…", dark=True)
    xx = L + 4
    for t in ["English", "हिन्दी", "+6 languages", "Explain simply", "Filters"]:
        w = len(t) * 8.2 + 30
        s.rect(xx, 752, w, 36, WHITE, rx=18, op=.12)
        s.text(xx + w / 2, 775, t, 13.5, WHITE, B, 600, anchor="middle")
        xx += w + 10
    s.text(R, 775, "Free · not legal advice · free lawyer: 15100", 13, "#BFF5EC", B, 600, anchor="end")
    # floating questions (right, top)
    qs = ["Can police arrest without a warrant?", "What is BNS 318?", "How do I file a consumer complaint?"]
    for i, q in enumerate(qs):
        x = 900 + (i % 2) * 60
        y = 190 + i * 62
        w = len(q) * 8.3 + 44
        s.rect(x, y, w, 44, WHITE, rx=22, op=.1)
        s.rect(x, y, w, 44, "none", rx=22, stroke=WHITE, sw=1, op=.25)
        s.circle(x + 20, y + 22, 4, AQUA)
        s.text(x + 34, y + 27, q, 14.5, WHITE, B, 500)

    # screen 2: three ways in, as type
    y0 = 900
    s.rect(0, y0, 1440, 920, WHITE)
    s.text(L, y0 + 120, "Three ways in.", 54, INK, D, 800, -2)
    cols = [("Ask", "Type or speak your question.", "Ask a question", VIO, VIO_T),
            ("Decode", "Photograph a notice or FIR.", "Decode a notice", TEAL, TEAL_T),
            ("Check", "See if you get a free lawyer.", "Check eligibility", VIO_D, "#F3EFFF")]
    cw = (R - L - 64) / 3
    for i, (big, sub, cta, col, tint) in enumerate(cols):
        x = L + i * (cw + 32)
        s.text(x, y0 + 350, big, 96, col, D, 800, -4)
        s.line(x, y0 + 400, x + cw, y0 + 400, LINE)
        s.text(x, y0 + 446, sub, 20, INK, B, 500)
        s.text(x, y0 + 494, cta + "  →", 16, col, B, 700)
        s.line(x, y0 + 502, x + len(cta) * 8.2 + 26, y0 + 502, col, 2)
    s.rect(L, y0 + 600, R - L, 150, TEAL_T, rx=28)
    s.text(L + 48, y0 + 668, "Every answer shows its sources first.", 30, INK, D, 800, -1)
    s.text(L + 48, y0 + 708, "Supreme Court, six High Courts and central Acts. Information, not legal advice.", 16, MUTED, B, 400)
    for i, c in enumerate(["SC · 2004", "TPA § 106", "Act § 12"]):
        cite(s, R - 370 + i * 118, y0 + 682, c, WHITE)
    s.save("B-aurora-desktop.svg")

# =====================================================================
# CONCEPT C — The Index (desktop)
# =====================================================================
def concept_c():
    s = Svg(1440, 1820)
    L, R = 96, 1344
    nav(s, L, R)
    s.line(L, 78, R, 78)
    # left index
    ix = L
    s.text(ix, 150, "INDEX", 12, MUTED, B, 700, 2)
    areas = [("Home", "rent, deposit, eviction"), ("Money", "cheques, loans, fraud"), ("Police", "FIR, arrest, bail"),
             ("Work", "salary, dismissal"), ("Family", "marriage, divorce, custody"), ("Shopping", "refunds, defects")]
    y = 196
    for i, (a, sub) in enumerate(areas):
        on = i == 0
        if on:
            s.rect(ix - 16, y - 40, 330, 76, VIO_T, rx=14)
            s.rect(ix - 16, y - 40, 5, 76, VIO, rx=2)
        s.text(ix, y, a, 34, VIO if on else INK, D, 800 if on else 700, -1)
        s.text(ix, y + 24, sub, 13.5, VIO_D if on else MUTED, B, 500)
        s.text(ix + 296, y - 2, "→" if on else "", 20, VIO, B, 700, anchor="end")
        y += 92
    s.line(470, 110, 470, 860, LINE)
    # main column
    mx = 540
    s.text(mx, 200, ["Home & rent."], 76, INK, D, 800, -3)
    s.text(mx, 252, "Ask anything about renting. Answers cite the judgment or Act.", 18, MUTED, B, 400)
    ask_box(s, mx, 290, R - mx, 68, "Can my landlord throw me out without notice?")
    # answer
    s.text(mx, 420, "EXAMPLE ANSWER", 11.5, MUTED, B, 700, 1.4)
    s.text(mx, 462, ["No. A landlord cannot put you out by force; they must go through the legal", "process.¹ For a month-to-month tenancy, 15 days' written notice is the default,²", "unless your agreement or state rent law says otherwise."], 20, INK, B, 400, lh=34)
    # footnote sources
    s.line(mx, 600, R, 600, LINE)
    source_card(s, mx, 626, 380, "¹ Supreme Court", "Rame Gowda v. Varadappa Naidu", "(2004) 1 SCC 769")
    source_card(s, mx + 404, 626, 380, "² Central Act", "Transfer of Property Act · s. 106", "Notice to end a lease")
    s.text(mx, 760, "Information, not legal advice.  Need a free lawyer?", 14, MUTED, B, 500)
    s.text(mx + 352, 760, "Call 15100", 14, TEAL, B, 700)
    # screen 2: tools as a big table of contents
    y0 = 900
    s.rect(0, y0, 1440, 920, INK)
    s.text(L, y0 + 116, "Everything else, in one index.", 54, WHITE, D, 800, -2)
    tools = [("Notice decoder", "Photo of a notice → plain words"), ("IPC → BNS", "Old section to new"), ("Legal aid check", "Free lawyer? 15100"),
             ("Templates", "RTI, consumer, rent"), ("Deadlines", "Last day to file"), ("Moot practice", "A bench that pushes back"),
             ("Compare cases", "Two judgments side by side"), ("Acts", "Read section by section")]
    for i, (t, sub) in enumerate(tools):
        col, row = i % 2, i // 2
        x = L + col * 640
        y = y0 + 200 + row * 150
        s.line(x, y, x + 600, y, "#2E2850")
        s.text(x, y + 66, t, 38, WHITE if i % 3 else AQUA, D, 700, -1.2)
        s.text(x, y + 100, sub, 16, "#A9A3C7", B, 400)
        s.text(x + 600, y + 64, "→", 24, AQUA, B, 600, anchor="end")
    s.save("C-index-desktop.svg")

# =====================================================================
# Phone versions (390 wide)
# =====================================================================
def phone_nav(s, dark=False):
    c = WHITE if dark else INK
    mark(s, 20, 22, 30, VIO if not dark else WHITE, WHITE if not dark else VIO)
    s.text(60, 44, "Nyaya", 20, c, D, 800, -0.5)
    s.rect(254, 20, 62, 34, "none", rx=17, stroke=(WHITE if dark else LINE))
    s.text(285, 42, "हिन्दी", 12.5, c, B, 600, anchor="middle")
    for i in range(3):
        s.rect(332, 28 + i * 7, 34, 2.4, c, rx=1)

def phone_ask(s, y, label, dark=False):
    s.rect(20, y, 350, 128, WHITE, rx=22, stroke=(VIO if not dark else WHITE), sw=1.5)
    words, lines, cur = label.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > 34 and cur: lines.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    lines.append(cur)
    s.text(40, y + 36, lines[:2], 16, MUTED, B, 400, lh=23)
    s.circle(50, y + 100, 16, VIO_T)
    s.rect(80, y + 82, 274, 36, VIO, rx=18)
    s.text(217, y + 105, "Ask  →", 15, WHITE, B, 700, anchor="middle")

def phone_a():
    s = Svg(390, 1500)
    phone_nav(s)
    s.text(20, 150, ["Ask Indian", "law. Get the"], 50, INK, D, 800, -2, lh=52)
    s.text(20, 252, "receipts.", 58, VIO, S, 400, italic=True)
    s.text(20, 296, ["Plain answers in 8 languages.", "Every line points to its source."], 16, MUTED, B, 400, lh=24)
    phone_ask(s, 352, "Describe what happened, or ask a question…")
    s.text(20, 520, "Got a notice?   Free lawyer · 15100", 14, INK, B, 600)
    # receipt
    s.rect(20, 560, 350, 380, WHITE, rx=4, stroke=LINE)
    for i in range(0, 350, 16):
        s.circle(28 + i, 560, 4.5, PAPER)
    s.text(40, 598, "EXAMPLE ANSWER", 10.5, MUTED, B, 700, 1.3)
    s.text(40, 632, ["“Can my landlord throw me", "out without notice?”"], 19, INK, S, 400, italic=True, lh=24)
    s.text(40, 700, ["No. They must go through", "the legal process."], 15.5, INK, B, 400, lh=23)
    cite(s, 40, 760, "SC · Rame Gowda, 2004")
    s.text(40, 800, ["15 days' written notice is the", "default for monthly tenancies."], 15.5, INK, B, 400, lh=23)
    cite(s, 40, 862, "TPA § 106")
    s.text(40, 910, "Information, not legal advice", 12, MUTED, B, 500)
    s.text(20, 1010, "Start from", 34, INK, D, 800, -1.2)
    s.text(20, 1048, "what happened.", 34, INK, D, 800, -1.2)
    y = 1080
    for i, t in enumerate(SITUATIONS[:5]):
        s.line(20, y, 370, y, LINE)
        s.text(20, y + 44, f"0{i+1}", 12, TEAL, B, 700)
        s.text(56, y + 46, t, 24, INK, D, 700, -.6)
        s.text(366, y + 44, "→", 18, MUTED, B, 500, anchor="end")
        y += 70
    s.save("A-receipt-phone.svg")

def phone_b():
    s = Svg(390, 1500, WHITE)
    g = s.grad("bgp", [(0, "#1B0B4A", 1), (.6, "#3A1C9C", 1), (1, "#0C6E6A", 1)], .6, 1)
    s.rect(0, 0, 390, 820, g)
    s.grad("gv", [(0, "#8B5CF6", .8), (1, "#8B5CF6", 0)], radial=True)
    s.grad("gt", [(0, "#2DD4BF", .8), (1, "#2DD4BF", 0)], radial=True)
    s.circle(330, 180, 220, "url(#gv)", .6)
    s.circle(60, 700, 220, "url(#gt)", .45)
    phone_nav(s, dark=True)
    s.text(20, 300, ["Indian law,", "in plain", "words."], 58, WHITE, D, 800, -2.4, lh=58)
    s.text(20, 470, "With the judgment behind every line.", 15.5, "#CFC7F2", B, 400)
    phone_ask(s, 500, "My landlord kept my deposit and stopped answering…", dark=True)
    xx = 20
    for t in ["English", "हिन्दी", "+6", "Simple"]:
        w = len(t) * 8 + 26
        s.rect(xx, 650, w, 34, WHITE, rx=17, op=.12)
        s.text(xx + w / 2, 672, t, 13, WHITE, B, 600, anchor="middle")
        xx += w + 8
    s.text(20, 730, "Free · not legal advice · free lawyer: 15100", 12.5, "#BFF5EC", B, 600)
    s.text(20, 900, "Three ways in.", 34, INK, D, 800, -1.2)
    for i, (big, sub, col) in enumerate([("Ask", "Type or speak your question.", VIO), ("Decode", "Photograph a notice or FIR.", TEAL), ("Check", "See if you get a free lawyer.", VIO_D)]):
        y = 980 + i * 160
        s.text(20, y + 60, big, 72, col, D, 800, -3)
        s.text(20, y + 100, sub, 16, INK, B, 500)
        s.line(20, y + 130, 370, y + 130, LINE)
    s.save("B-aurora-phone.svg")

def phone_c():
    s = Svg(390, 1500)
    phone_nav(s)
    s.text(20, 120, "INDEX", 11, MUTED, B, 700, 2)
    xx = 20
    for i, a in enumerate(["Home", "Money", "Police", "Work", "Family"]):
        w = len(a) * 10 + 30
        s.rect(xx, 136, w, 40, VIO if i == 0 else WHITE, rx=20, stroke=None if i == 0 else LINE)
        s.text(xx + w / 2, 162, a, 15, WHITE if i == 0 else INK, B, 700, anchor="middle")
        xx += w + 8
    s.text(20, 262, "Home & rent.", 50, INK, D, 800, -2)
    s.text(20, 300, "Answers cite the judgment or Act.", 16, MUTED, B, 400)
    phone_ask(s, 330, "Can my landlord throw me out without notice?")
    s.text(20, 520, "EXAMPLE ANSWER", 10.5, MUTED, B, 700, 1.3)
    s.text(20, 556, ["No. A landlord cannot put you out", "by force; they must go through the", "legal process.¹ For a monthly", "tenancy, 15 days' written notice is", "the default.²"], 17, INK, B, 400, lh=27)
    source_card(s, 20, 720, 350, "¹ Supreme Court", "Rame Gowda v. Varadappa Naidu", "(2004) 1 SCC 769")
    source_card(s, 20, 816, 350, "² Central Act", "Transfer of Property Act · s. 106", "Notice to end a lease")
    s.text(20, 940, "Not legal advice · free lawyer: 15100", 13, MUTED, B, 500)
    s.rect(0, 1000, 390, 500, INK)
    s.text(20, 1070, "Everything else.", 34, WHITE, D, 800, -1.2)
    for i, t in enumerate(["Notice decoder", "IPC → BNS", "Legal aid check", "Templates"]):
        y = 1110 + i * 86
        s.line(20, y, 370, y, "#2E2850")
        s.text(20, y + 52, t, 28, WHITE if i % 3 else AQUA, D, 700, -.8)
        s.text(366, y + 50, "→", 20, AQUA, B, 600, anchor="end")
    s.save("C-index-phone.svg")

for f in (concept_a, concept_b, concept_c, phone_a, phone_b, phone_c):
    f()
print("wrote", sorted(os.listdir(OUT)))
