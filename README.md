# Academic homepage

A single-page researcher website for GitHub Pages: About, News, Publications, Activities, Short CV, Photos.
Plain HTML/CSS/JS — no build step, no Jekyll.

## Edit your content
Almost everything lives in **`home/content.js`**: profile, bio, news, publications, activities, CV, photos.

- **Profile photo:** replace `home/img/profile.svg` (or put `me.jpg` in `home/img/` and update `photo:`).
- **Photos:** drop images in `home/img/gallery/` and list them under `photos`.
- **CV PDF:** put your CV at `files/cv.pdf`.
- **Your name in author lists** is bolded automatically: list every spelling in `nameVariants`.
- Also change the `<title>` in `index.html` (it is set again by script, but search engines read the HTML).

## Preview locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Publish
Push to `master`; GitHub Pages serves the site at https://jode-hrk.github.io within a minute or two.

The old Jekyll blog (2020–2023 posts) was removed from the working tree; it is still in git history
(commit `62b8196`) if you ever need it: `git checkout 62b8196 -- _posts`.
