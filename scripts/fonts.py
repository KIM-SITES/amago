"""Optional asset preparation from Fontsource. Requires fonttools and brotli."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

base = Path(__file__).resolve().parents[1]
source = base / "node_modules/@fontsource-variable/newsreader/files"
target = base / "src/fonts"
target.mkdir(exist_ok=True)

for style, weight in [("normal", (370, 400, 430)), ("italic", 350)]:
    font = TTFont(source / f"newsreader-latin-standard-{style}.woff2")
    # Preserve the optical-size axis and only include weights used by the site.
    instantiateVariableFont(font, {"wght": weight}, inplace=True)
    options = subset.Options()
    options.layout_features = ["kern", "liga", "clig", "calt", "locl", "mark", "mkmk"]
    options.name_IDs += [13, 14]
    selection = subset.Subsetter(options=options)
    selection.populate(unicodes=[*range(0x20, 0x100), *range(0x2000, 0x2070), 0x20ac])
    selection.subset(font)
    path = target / f"newsreader-{style}.woff2"
    font.save(path)
    print(path.name, path.stat().st_size)
