import json, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
F = "/Users/kanavkedia/.local/bin/figcraft-cli"
svg = os.path.join(here, "svg"); out = os.path.join(here, "renders"); os.makedirs(out, exist_ok=True)
names = ["A-receipt", "B-aurora", "C-index"]
steps = []
for i, n in enumerate(names):
    steps.append({"command": "file.import", "params": {"path": f"{svg}/{n}-desktop.svg", "x": i * 2000, "y": 0}})
    steps.append({"command": "file.import", "params": {"path": f"{svg}/{n}-phone.svg", "x": i * 2000 + 1520, "y": 0}})
json.dump(steps, open(os.path.join(here, "import.json"), "w"))
r = subprocess.run([F, "run", os.path.join(here, "import.json"), "--out", os.path.join(here, "nyaya-redesign-r1.figcraft"),
                    "--automation-read-root", here, "--automation-write-root", here], capture_output=True, text=True)
print(r.stdout[-400:], r.stderr[-400:])
# per-concept renders
for n in names:
    for v in ("desktop", "phone"):
        tmp = os.path.join(here, f"_{n}-{v}.figcraft")
        json.dump([{"command": "file.import", "params": {"path": f"{svg}/{n}-{v}.svg"}}], open(tmp + ".json", "w"))
        subprocess.run([F, "run", tmp + ".json", "--out", tmp, "--automation-read-root", here, "--automation-write-root", here], capture_output=True)
        r = subprocess.run([F, "render", tmp, "--out", os.path.join(out, f"{n}-{v}.png"), "--scale", "1",
                            "--automation-read-root", here, "--automation-write-root", here], capture_output=True, text=True)
        print(r.stdout.strip() or r.stderr.strip()[-200:])
        os.remove(tmp); os.remove(tmp + ".json")
