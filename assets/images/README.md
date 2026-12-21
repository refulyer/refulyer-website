# Images

`slides/` (home slider), `project-*.jpg` (activity cards) and the page photos
marked "generated" below are made by
`tools/crop_photos.sh` from the originals in `/_photos/`; don't edit them by
hand. For everything else the `<ref-image>` component renders a labelled
placeholder naming the file it expects, and swaps in the real photo as soon as
that file exists — no HTML change needed.

| File | Used on | Suggested ratio |
|---|---|---|
| `logo.png` | Header (uploaded) | 1400×687, transparent |
| `slides/*.jpg` | Home hero slider (generated) | 5:4 · 1200×960 |
| `project-capoeira.jpg`, `project-muay-thai.jpg`, `project-ballet.jpg`, `project-drawing.jpg` | Activity cards (generated) | 16:10 · 1200×750 |
| `projects-enrolment.jpg` | Projects page, enrolment block (generated) | 4:3 |
| `support-donations.jpg` | Support page (generated) | 4:3 |

File names come from `_data/*.yml` and page front matter — change them there,
not in the HTML.

All images, icons, and blog photos live in the `refulyer-website-attachments`
Cloud Storage bucket (`gs://refulyer-website-attachments/`) and are gitignored
here. Upload updates with `gcloud storage cp --cache-control="public, max-age=31536000, immutable"`.

Notes:

- Export JPG, max width ~1600px, quality 75–80%.
- Photos of identifiable people need a signed image release, especially for
  children and teenagers.
- Keep the `alt` text accurate: it is what screen-reader users get.
