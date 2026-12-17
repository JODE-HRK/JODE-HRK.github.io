# Academic homepage

A single-page researcher website for GitHub Pages: About, News, Publications, Activities, Short CV, Photos.
Plain HTML/CSS/JS, with no build step.

## Editing: the admin page (recommended)
Open **https://jode-hrk.github.io/admin.html**, connect with a GitHub token, edit, press **Publish**.
The site updates about a minute later.

- Live preview of your unsaved edits beside the form.
- Upload photos (resized automatically), your portrait, paper PDFs and your CV straight from the page.
- Reorder, delete (with undo) and add news, publications, activities, CV entries and photos.
- Unpublished edits are kept as a draft in your browser, so a closed tab loses nothing.
- Ctrl/Cmd+S opens Publish.

**Token, once:** GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
Repository access: only `JODE-HRK.github.io`. Permissions: **Contents: Read and write** (and optionally **Pages: Read**,
which lets the admin tell you when the site is live). The token stays in your browser and is sent only to GitHub.
Tick “Remember on this device” only on your own computer.

## Editing by hand
All content is in **`home/content.json`**. Uploaded images go in `home/img/`, files in `files/`.

Preview locally:
```bash
python3 -m http.server 8000
# open http://localhost:8000  (and http://localhost:8000/admin.html)
```

## Files
- `index.html`, `home/main.js`, `home/style.css`: the public page
- `admin.html`, `home/admin.js`: the editor
- `home/content.json`: everything the page shows

The old Jekyll blog (2020–2023 posts) is in git history at commit `62b8196`.
