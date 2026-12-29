How the chibi pictures in hera-chibi/art/chibi and the stand-ins were made (Dec 29). The sources are Kelly's PNGs in Figma
"Greece" (read only), saved at full size with get_screenshot (contentsOnly).
1. cutout.py: white background to clear for the pictures that came without one (Hera, peacock).
2. build.py <out>: cut each strip into frames, one scale and one foot line per character, feet in the middle (env FAN=1.0).
3. standins.py <out> <apples folder>: the gold goats and the apple-eating goats.
