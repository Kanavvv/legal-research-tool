import json, os, subprocess
here = os.path.dirname(os.path.abspath(__file__)); F="/Users/kanavkedia/.local/bin/figcraft-cli"
a = dict(cwd=here, capture_output=True, text=True); roots = ["--automation-read-root", here, "--automation-write-root", here]
json.dump([{"command":"file.import","params":{"path":f"{here}/svg/R2-desktop.svg","x":0,"y":0}},
           {"command":"file.import","params":{"path":f"{here}/svg/R2-phone.svg","x":1520,"y":0}}], open(f"{here}/r2.json","w"))
print(subprocess.run([F,"run",f"{here}/r2.json","--out",f"{here}/nyaya-redesign-r2.figcraft",*roots],**a).stdout[-200:])
for v in ("desktop","phone"):
    t=f"{here}/_r2{v}.figcraft"; json.dump([{"command":"file.import","params":{"path":f"{here}/svg/R2-{v}.svg"}}],open(t+".json","w"))
    subprocess.run([F,"run",t+".json","--out",t,*roots],**a)
    print(subprocess.run([F,"render",t,"--out",f"{here}/renders/R2-{v}.png","--scale","1",*roots],**a).stdout.strip())
    os.remove(t); os.remove(t+".json")
