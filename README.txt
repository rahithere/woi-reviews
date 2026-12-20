WOI EVENTS review page: how to manage it

CHANGE THE REVIEW LINK / TEXT      -> edit config.js
ADD OR CHANGE REVIEW LINES         -> edit blocks.js (add a line inside any list)
CHANGE LOGO / BACKGROUND PHOTO     -> replace assets/logo.png or assets/bg.png (same file name)
COLOURS                            -> top of style.css (the :root section)

DEPLOY FREE (Cloudflare Pages)
1. Cloudflare dashboard > Workers & Pages > Create > Pages > Upload assets
2. Drag this whole folder in. Done. No build step.
Or push to GitHub and connect the repo (build command: none, output folder: /).

TEST ON YOUR PC: just double-click index.html.
