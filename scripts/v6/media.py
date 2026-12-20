"""Encode the V6 media allowlist into sized AVIF + WebP files and a manifest.

Run from the repo root:  python3 scripts/v6/media.py
Writes public-v6/media/* and src/v6/content/media.json (dimensions and real byte sizes).
Only the files listed in ALLOW cross into the new site. See docs/v6/HANDOFF.md.
"""
import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public-v6", "media")
MANIFEST = os.path.join(ROOT, "src", "v6", "content", "media.json")

SHOT = [480, 800, 1200]
# name: (source path relative to repo root, widths, kind)
ALLOW = {
    # Authentic screenshots of shipped work (existing portfolio records)
    "hillsbrook": ("public/images/hillsbrook.jpg", SHOT, "screenshot"),
    "zung": ("public/images/zung.jpg", SHOT, "screenshot"),
    "postmeridiem": ("public/images/postmeridiem.jpg", SHOT, "screenshot"),
    "siargao": ("public/images/siargao.jpg", SHOT, "screenshot"),
    "alaga-dashboard": ("public/images/alaga-dashboard.jpg", SHOT, "screenshot"),
    "alaga-ai-companion": ("public/images/alaga-ai-companion.jpg", SHOT, "screenshot"),
    "alaga-smart-journal": ("public/images/alaga-smart-journal.jpg", SHOT, "screenshot"),
    "alaga-exercises": ("public/images/alaga-exercises.jpg", SHOT, "screenshot"),
    "alaga-insights": ("public/images/alaga-insights.jpg", SHOT, "screenshot"),
    "alaga-reframinglab": ("public/images/alaga-reframinglab.jpg", SHOT, "screenshot"),
    "avalon": ("public/images/clients/avalon.jpg", SHOT, "screenshot"),
    "bankforward": ("public/images/clients/bankforward.jpg", SHOT, "screenshot"),
    "bhhs": ("public/images/clients/bhhs.jpg", SHOT, "screenshot"),
    "christensen": ("public/images/clients/christensen.jpg", SHOT, "screenshot"),
    "eyeson45th": ("public/images/clients/eyeson45th.jpg", SHOT, "screenshot"),
    "lunaxpress": ("public/images/clients/lunaxpress.jpg", SHOT, "screenshot"),
    "northernplains": ("public/images/clients/northernplains.jpg", SHOT, "screenshot"),
    "renue": ("public/images/clients/renue.jpg", SHOT, "screenshot"),
    "stylesafe": ("public/images/clients/stylesafe.jpg", SHOT, "screenshot"),
    "vannavans": ("public/images/clients/vannavans.jpg", SHOT, "screenshot"),
    # Original portrait, unchanged apart from resizing
    "portrait": ("public/images/edrian.jpg", [400, 640], "photo"),
    # The cut-out portrait used on the live edrian.dev (transparent background kept), for the hero
    "portrait-cutout": ("public/images/edrian-charcoal-overshirt-hd.webp", [540, 1086], "cutout"),
    # Hillsbrook Farm project media, from the edrianqt/hillsbrook-farm repository
    "hb-feed": ("media-src/hillsbrook/planting-napier.jpg", [360, 800], "photo"),
    "hb-milking": ("media-src/hillsbrook/herd-in-cow-shed.jpg", [360, 800, 1200], "photo"),
    "hb-processing": ("media-src/hillsbrook/journey-3.jpg", [360, 800, 1200], "render"),
    "hb-bottling": ("media-src/hillsbrook/journey-4.jpg", [360, 800, 1200], "render"),
    "hb-table": ("media-src/hillsbrook/journey-5.jpg", [360, 800, 1200], "render"),
    # Reference capture of this site's own booking study in its wide layout (scripts/v6/assets.mjs)
    "ref-booking-wide": ("media-src/ref/booking-wide.png", [760], "screenshot"),
    # Still of the hero's live WebGL scene (scripts/v6/assets.mjs)
    "hero-poster": ("media-src/ref/hero-poster.png", [800, 1600], "render"),
    # Fresh 1440×900 captures of the in-progress sites (scripts/v6/capture-ongoing.mjs, 21 Dec 2026)
    "ongoing-aura": ("media-src/ongoing/aura.png", [480, 800, 1200], "screenshot"),
    "ongoing-discover-siargao": ("media-src/ongoing/discover-siargao.png", [480, 800, 1200], "screenshot"),
    "ongoing-terra": ("media-src/ongoing/terra.png", [480, 800, 1200], "screenshot"),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    for name, (src, widths, kind) in ALLOW.items():
        im = Image.open(os.path.join(ROOT, src))
        im = im.convert("RGBA" if kind == "cutout" else "RGB")
        entry = {"w": im.width, "h": im.height, "kind": kind, "files": []}
        for w in widths:
            if w > im.width + 8:
                continue
            h = round(im.height * w / im.width)
            r = im.resize((w, h), Image.LANCZOS)
            for fmt, ext, opts in (("AVIF", "avif", {"quality": 52, "speed": 4}), ("WEBP", "webp", {"quality": 74, "method": 6})):
                fn = f"{name}-{w}.{ext}"
                path = os.path.join(OUT, fn)
                r.save(path, fmt, **opts)
                entry["files"].append({"w": w, "h": h, "type": ext, "src": "media/" + fn, "bytes": os.path.getsize(path)})
        manifest[name] = entry
        print(name, [(f["w"], f["type"], f["bytes"]) for f in entry["files"]])
    with open(MANIFEST, "w") as f:
        json.dump(manifest, f, indent=1)


if __name__ == "__main__":
    main()
