# Rebuilding the slides

Edit the wording in `data.js` (or the look in `style.css`), then run:

    node render.js        # all 10 carousels
    node render.js 03     # only carousel 03

The script writes the PNG slides into each numbered folder, plus `captions.md` and `index.html` one level up.
