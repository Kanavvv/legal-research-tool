"""Round 2: 'Receipt + Index' merged concept, after the 13-person panel review."""
import os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "gen_mockups.py")).read()
src = src.split("for f in (concept_a")[0]
exec(src)
TINK = "#0A7F72"  # teal for text on light (>=4.5:1)
MINK = "#8C88A3"

def mic(s, cx, cy, r=22, fill=VIO_T, ink=VIO):
    s.circle(cx, cy, r, fill)
    s.rect(cx - 4.5, cy - 11, 9, 14, "none", rx=4.5, stroke=ink, sw=2)
    s.path(f"M{cx-8} {cy-1}a8 8 0 0 0 16 0M{cx} {cy+7}v5", stroke=ink, sw=2)

def ask2(s, x, y, w, h=68):
    # mode toggle
    s.rect(x, y - 54, 330, 40, WHITE, rx=20, stroke=LINE)
    s.rect(x + 4, y - 50, 168, 32, INK, rx=16)
    s.text(x + 88, y - 29, "Something happened", 13.5, WHITE, B, 700, anchor="middle")
    s.text(x + 250, y - 29, "Ask a question", 13.5, INK, B, 600, anchor="middle")
    s.rect(x, y + 6, w, h, VIO, rx=h / 2, op=.12)
    s.rect(x, y, w, h, WHITE, rx=h / 2, stroke=VIO, sw=1.5)
    s.text(x + 30, y + h / 2 + 6, "My landlord kept my deposit…", 17, MUTED, B, 400)
    mic(s, x + w - 150, y + h / 2)
    s.rect(x + w - 118, y + 8, 110, h - 16, VIO, rx=(h - 16) / 2)
    s.text(x + w - 63, y + h / 2 + 6, "Ask  →", 16, WHITE, B, 700, anchor="middle")

def pill(s, x, y, t, fill=WHITE, ink=INK, stroke=LINE, w=None, h=44, size=14.5, weight=600):
    w = w or len(t) * 8 + 36
    s.rect(x, y, w, h, fill, rx=h / 2, stroke=stroke)
    s.text(x + w / 2, y + h / 2 + 5, t, size, ink, B, weight, anchor="middle")
    return w

def src_card(s, x, y, w, n, tag, title, holding):
    s.rect(x, y, w, 92, WHITE, rx=14, stroke=LINE)
    s.circle(x + 26, y + 30, 13, TEAL_T)
    s.text(x + 26, y + 35, str(n), 13, TINK, B, 800, anchor="middle")
    s.text(x + 50, y + 35, tag.upper(), 11, TINK, B, 700, 1)
    s.text(x + 20, y + 62, title, 15.5, INK, B, 700)
    s.text(x + 20, y + 81, holding, 13, MUTED, B, 400)

def sup(s, x, y, n):
    s.circle(x, y - 6, 10, TEAL_T)
    s.text(x, y - 2, str(n), 11.5, TINK, B, 800, anchor="middle")

SIT2 = [("Home & rent", "My landlord won't return my deposit."), ("Cheque bounced", "A cheque someone gave me bounced."),
        ("Online fraud", "Money was taken from my account by a scam."), ("Police & FIR", "The police won't register my complaint."),
        ("Faulty product", "The shop won't replace a faulty phone."), ("Salary not paid", "My employer hasn't paid me for two months."),
        ("Marriage & family", "I want to know my rights in a divorce."), ("Got a legal notice", "Photograph it and see what it means.")]
TOOLS_A = [("Notice decoder", "Read a legal notice"), ("Free lawyer check", "See if you qualify · 15100"), ("Your rights", "Arrest, work, home, consumer"),
           ("Templates", "RTI, consumer complaint, rent"), ("Deadlines", "Estimate your last day to file"), ("IPC → BNS", "Old section to new")]
TOOLS_B = [("Moot practice", "Argue before a bench that pushes back"), ("Compare cases", "Two judgments side by side"), ("Acts", "Read section by section"),
           ("Argument builder", "Build both sides of a case"), ("My cases", "Hearing dates and reminders"), ("Legal games", "Daily quiz and streaks")]

def r2_desktop():
    s = Svg(1440, 2700)
    L, R = 96, 1344
    nav(s, L, R); s.line(L, 78, R, 78)
    # left column
    s.text(L, 262, ["Ask Indian law.", "Get the"], 92, INK, D, 800, -3.5, lh=96)
    s.text(L + 344, 358, "receipts.", 104, VIO, S, 400, -1, italic=True)
    s.text(L, 424, "Plain answers in 8 languages, with the source behind each one.", 19, MUTED, B, 400)
    ask2(s, L, 526, 640)
    x = L
    for t in ["English", "हिन्दी", "Explain simply", "Filters"]:
        x += pill(s, x, 612, t, h=38, size=13.5) + 8
    x = L
    x += pill(s, x, 676, "Got a notice?  →", INK, WHITE, None, size=15, weight=700) + 12
    x += pill(s, x, 676, "Free lawyer · 15100", TEAL_T, TINK, None, size=15, weight=700) + 12
    pill(s, x, 676, "Ask on WhatsApp", WHITE, INK, LINE, size=15)
    s.text(L, 770, "Supreme Court · selected High Courts · central Acts.  Information, not legal advice.", 14, MUTED, B, 500)
    # receipt
    rx, ry, rw, rh = 860, 118, 484, 690
    s.rect(rx + 10, ry + 16, rw, rh, VIO, rx=6, op=.08)
    s.rect(rx, ry, rw, rh, WHITE, rx=4, stroke=LINE)
    for i in range(0, rw, 18):
        s.circle(rx + 9 + i, ry, 5, PAPER); s.circle(rx + 9 + i, ry + rh, 5, PAPER)
    s.rect(rx + 32, ry + 30, 76, 24, VIO_T, rx=6)
    s.text(rx + 70, ry + 47, "SAMPLE", 11.5, VIO_D, B, 800, 1.2, anchor="middle")
    s.text(rx + rw - 32, ry + 47, "2 sources", 12, TINK, B, 700, anchor="end")
    s.line(rx + 32, ry + 70, rx + rw - 32, ry + 70, LINE, 1, "4 4")
    s.text(rx + 32, ry + 108, ["“Can my landlord throw me out", "without notice?”"], 19, INK, B, 600, lh=26)
    s.text(rx + 32, ry + 180, ["Generally, no. A landlord has to go through", "the legal process, not use force."], 16.5, INK, B, 400, lh=26)
    sup(s, rx + 300, ry + 206, 1)
    s.text(rx + 32, ry + 250, ["For a monthly tenancy the default is 15 days'", "written notice, and only a court or rent", "authority can order you out."], 16.5, INK, B, 400, lh=26)
    sup(s, rx + 260, ry + 302, 2)
    s.text(rx + 32, ry + 350, "State rent laws can change this.", 14, MUTED, B, 500)
    s.line(rx + 32, ry + 378, rx + rw - 32, ry + 378, LINE, 1, "4 4")
    s.text(rx + 32, ry + 410, "SOURCES", 11.5, MUTED, B, 700, 1.4)
    src_card(s, rx + 32, ry + 426, rw - 64, 1, "Supreme Court", "Rame Gowda v. M. Varadappa Naidu", "(2004) 1 SCC 769 · no forcible eviction")
    src_card(s, rx + 32, ry + 530, rw - 64, 2, "Central Act", "Transfer of Property Act, 1882 · s. 106", "Notice to end a lease")
    s.text(rx + 32, ry + 660, "Not legal advice · free lawyer: 15100", 13, MUTED, B, 500)

    # screen 2: situations
    y0 = 900
    s.rect(0, y0, 1440, 900, WHITE)
    s.text(L, y0 + 116, "Start from what happened.", 54, INK, D, 800, -2)
    s.text(R, y0 + 110, "Tap one. We write the question, you press Ask.", 16, MUTED, B, 400, anchor="end")
    y = y0 + 168
    for i, (t, q) in enumerate(SIT2):
        s.line(L, y, R, y, LINE)
        hot = i == 1
        if hot: s.rect(L, y + 1, R - L, 82, VIO_T)
        s.text(L + 4, y + 52, f"0{i+1}", 14, VIO if hot else MINK, B, 700, 1)
        s.text(L + 80, y + 56, t, 36, VIO if hot else INK, D, 800 if hot else 700, -1.1)
        s.text(L + 560, y + 50, q, 16.5, VIO_D if hot else MUTED, B, 400)
        if hot:
            s.circle(R - 30, y + 41, 22, VIO); s.text(R - 30, y + 47, "→", 18, WHITE, B, 700, anchor="middle")
        else:
            s.text(R - 30, y + 48, "→", 22, MUTED, B, 500, anchor="middle")
        y += 84
    s.line(L, y, R, y, LINE)

    # screen 3: tools index (dark)
    y0 = 1800
    s.rect(0, y0, 1440, 900, INK)
    s.text(L, y0 + 116, "More tools.", 54, WHITE, D, 800, -2)
    for c, (head, items) in enumerate([("For everyone", TOOLS_A), ("For students and lawyers", TOOLS_B)]):
        x = L + c * 640
        s.text(x, y0 + 196, head.upper(), 12, AQUA, B, 700, 1.6)
        for i, (t, sub) in enumerate(items):
            y = y0 + 224 + i * 104
            s.line(x, y, x + 600, y, "#2E2850")
            s.text(x, y + 52, t, 32, WHITE, D, 700, -1)
            s.text(x, y + 82, sub, 15, "#B4AFCF", B, 400)
            s.text(x + 600, y + 52, "→", 22, AQUA, B, 600, anchor="end")
    s.save("R2-desktop.svg")

def r2_phone():
    s = Svg(390, 2950)
    phone_nav(s)
    s.text(20, 140, ["Ask Indian", "law. Get the"], 50, INK, D, 800, -2, lh=52)
    s.text(20, 244, "receipts.", 58, VIO, S, 400, italic=True)
    s.text(20, 290, ["Plain answers in 8 languages,", "with the source behind each one."], 16, MUTED, B, 400, lh=24)
    # toggle
    s.rect(20, 330, 350, 44, WHITE, rx=22, stroke=LINE)
    s.rect(24, 334, 180, 36, INK, rx=18)
    s.text(114, 357, "Something happened", 13, WHITE, B, 700, anchor="middle")
    s.text(287, 357, "Ask a question", 13, INK, B, 600, anchor="middle")
    s.rect(20, 388, 350, 128, WHITE, rx=22, stroke=VIO, sw=1.5)
    s.text(40, 424, "My landlord kept my deposit…", 16, MUTED, B, 400)
    mic(s, 46, 488, 22)
    s.rect(80, 466, 274, 44, VIO, rx=22)
    s.text(217, 494, "Ask  →", 15, WHITE, B, 700, anchor="middle")
    x = 20
    for t in ["हिन्दी", "Explain simply", "Filters"]:
        x += pill(s, x, 532, t, h=40, size=13) + 8
    pill(s, 20, 590, "Got a notice?  →", INK, WHITE, None, w=350, h=48, size=15, weight=700)
    pill(s, 20, 648, "Free lawyer · call 15100", TEAL_T, TINK, None, w=350, h=48, size=15, weight=700)
    s.text(20, 730, ["Supreme Court · selected High Courts ·", "central Acts. Information, not legal advice."], 13.5, MUTED, B, 500, lh=20)
    # receipt
    ry = 790
    s.rect(20, ry, 350, 600, WHITE, rx=4, stroke=LINE)
    for i in range(0, 350, 16): s.circle(28 + i, ry, 4.5, PAPER); s.circle(28 + i, ry + 600, 4.5, PAPER)
    s.rect(40, ry + 26, 70, 22, VIO_T, rx=6); s.text(75, ry + 42, "SAMPLE", 10.5, VIO_D, B, 800, 1.1, anchor="middle")
    s.text(40, ry + 88, ["“Can my landlord throw me", "out without notice?”"], 17, INK, B, 600, lh=24)
    s.text(40, ry + 156, ["Generally, no. They have to go", "through the legal process."], 15.5, INK, B, 400, lh=23)
    sup(s, 236, ry + 179, 1)
    s.text(40, ry + 224, ["The default is 15 days' written", "notice, and only a court can", "order you out."], 15.5, INK, B, 400, lh=23)
    sup(s, 150, ry + 270, 2)
    src_card(s, 40, ry + 310, 310, 1, "Supreme Court", "Rame Gowda v. M. Varadappa…", "(2004) 1 SCC 769")
    src_card(s, 40, ry + 414, 310, 2, "Central Act", "Transfer of Property Act s. 106", "Notice to end a lease")
    s.text(40, ry + 548, "State rent laws can change this.", 13, MUTED, B, 500)
    # situations
    y = 1470
    s.text(20, y, ["Start from", "what happened."], 34, INK, D, 800, -1.2, lh=38)
    y += 56
    short = ["Deposit not returned.", "A cheque bounced.", "Lost money to a scam.", "Police won't take my FIR.", "Shop won't replace it.", "Two months unpaid.", "My rights in a divorce.", "Photograph it, see what it means."]
    for i, (t, q) in enumerate(SIT2):
        s.line(20, y, 370, y, LINE)
        s.text(20, y + 38, f"0{i+1}", 12, MINK, B, 700)
        s.text(56, y + 40, t, 22, INK, D, 700, -.6)
        s.text(56, y + 64, short[i], 13.5, MUTED, B, 400)
        s.text(366, y + 40, "→", 18, MUTED, B, 500, anchor="end")
        y += 86
    s.line(20, y, 370, y, LINE)
    y += 60
    s.rect(0, y, 390, 2950 - y, INK)
    s.text(20, y + 70, "More tools.", 34, WHITE, D, 800, -1.2)
    for i, (t, sub) in enumerate(TOOLS_A[:4] + TOOLS_B[:2]):
        yy = y + 110 + i * 84
        s.line(20, yy, 370, yy, "#2E2850")
        s.text(20, yy + 42, t, 24, WHITE, D, 700, -.7)
        s.text(20, yy + 66, sub, 13.5, "#B4AFCF", B, 400)
        s.text(366, yy + 42, "→", 20, AQUA, B, 600, anchor="end")
    s.text(20, y + 640, "All 25 tools  →", 16, AQUA, B, 700)
    s.save("R2-phone.svg")

r2_desktop(); r2_phone(); print("ok")
