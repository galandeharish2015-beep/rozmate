# Android launcher icons banvto (Capacitor project madhe). Usage: python make_icons.py <android_res_dir> <icon-512.png>
import sys, os, glob, shutil
from PIL import Image
res, src = sys.argv[1], sys.argv[2]
sizes = {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}
img = Image.open(src).convert("RGBA")
for d in glob.glob(os.path.join(res,"mipmap-anydpi*")): shutil.rmtree(d)
for f in glob.glob(os.path.join(res,"mipmap-*","ic_launcher*")): os.remove(f)
for k,s in sizes.items():
    d = os.path.join(res,"mipmap-"+k); os.makedirs(d, exist_ok=True)
    im = img.resize((s,s), Image.LANCZOS)
    for n in ("ic_launcher.png","ic_launcher_round.png","ic_launcher_foreground.png"):
        im.save(os.path.join(d,n))
print("icons done")
