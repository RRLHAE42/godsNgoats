#!/usr/bin/env python3
"""Makes this project release <n>: an app of its own beside the earlier ones, so versions can be compared on one phone.
   iphone/release.py <n> "<date>"      always the next whole number, bug fixes included, so every release stays on the phone beside the others. Its own bundle id, name, version and a number on the icon (needs Pillow)"""
import re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
full, date = sys.argv[1], sys.argv[2]; n = int(full); here = Path(__file__).resolve().parent
def edit(path, find, new, times):
    s = path.read_text(); s, k = re.subn(find, new, s); assert k == times, (path.name, find, k); path.write_text(s)
proj = here / "GodsNGoats.xcodeproj/project.pbxproj"
edit(proj, r'(PRODUCT_BUNDLE_IDENTIFIER = )"[^"]*"', rf'\1"app.godsngoats.tvtest.v{n}$(DEVELOPMENT_TEAM)"', 2)      # each person's own team goes on the end, so no two people ask Apple for the same name
edit(proj, r"MARKETING_VERSION = [\d.]+", f"MARKETING_VERSION = 0.{full}", 2)
edit(here / "Info.plist", r"(CFBundleDisplayName</key><string>)[^<]*", rf"\g<1>{n} Gods N Goats", 1)
(here / "version.txt").write_text(f"Version {full}, {date}\n")
icon = Image.open(here / "icon-plain.png").convert("RGB"); d = ImageDraw.Draw(icon)
d.ellipse((640, 60, 965, 385), fill="#0b0805"); d.ellipse((654, 74, 951, 371), fill="#f2c230")
names = ["/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/System/Library/Fonts/Helvetica.ttc"]
font = ImageFont.truetype(next(f for f in names if Path(f).exists()), 230 if n < 10 else 170)
d.text((802, 222), str(n), font=font, fill="#0b0805", anchor="mm")
icon.save(here / "Assets.xcassets/AppIcon.appiconset/icon.png")
print(f"release {full}")
