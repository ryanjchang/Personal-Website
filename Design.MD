Design Requirements
![alt text](image.png)



### Components
Components can show text, images, and have interaction on click. Some require a connecting component to simulate existing on the page
#### Interactive components
- Sticky Note
    - No connector (sticks on its own)
    - Text
    - Enlarge on click
- Paper
    - thumb tack or paper clip
        - Animation open: remove thumb tack, remove paper, unfold paper
        - Animation close: fold paper, place paper in original spot, place thumb tack
    - Text or image
    - Unfold on click (original preview is top left corner)
- Photo
    - tape or paperclip
    - Image
    - Flip over on click
#### Visual components (No on click, no connector needed)
- Flag
- Banner
- Scroll
- Arrow
![alt text](image-1.png)

### Effects
Visual effects
#### Images
Filters
- Polaroid filter
Borders
- Photograph border (any color)


### Fonts
Every font role is set once in `FONT_FAMILIES` and `FONT_WEIGHTS` (src/notebook/constants.js) and reaches CSS as `--font-title`, `--font-text`, `--font-scribble`, `--font-sans` and `--font-weight-*`. Never write a font name straight into a stylesheet.

| Role | Font | Weight | Used for |
|---|---|---|---|
| Heading (titles, names) | Rustyne | Regular (400) | Banners, flags, the cover title, the nameplate name, text-box headings, sticky-note titles, flip-card headers, "Send" |
| Main text | Corethan | Regular (400) | Text-box body and tables, flip-card subtitles, bullets, links and tech tags, sticky-note descriptions, the letter, checklists, nameplate links, page numbers |
| Bold text | Corethan | Bold (700) | The letter's greeting, stacked table labels, the current mobile-menu item |
| Easy-read text | Corethan | Extra Bold (800) | Text that must be read at a glance: the work intro, both timelines' captions (pages 4 and 6), the education paper strips (degree, graduation, honors college, GPA), the arrow notes, the "Work Experience" bunting letters, "Northeastern University" on the Education name card, the CS and Math tabs on the coursework boxes |
| Scribbled captions | Runethia | Regular (400) | Collage captions, the "if found" note, photo placeholders, "Working on more!" |
| Section tabs | Inter | Regular (400), black | Tab labels |
| School name | School Serif | Regular (400) | Not used at the moment (the Education name card uses Corethan Extra Bold). Traced from the school's wordmark (scripts/school-font, `npm run fonts:school`), so it only has the letters in those two words. Don't use it for anything else, and don't offer it as a download |

Font files:
- Sources live in scripts/scrapbook-assets/fonts. `npm run fonts:web` (scripts/web-fonts/build.mjs) converts them to `.woff2` in public/fonts, keeping only the characters listed in scripts/web-fonts/constants.mjs. src/notebook/fonts.css loads them. Inter comes from Google Fonts (src/index.css).
- Text drawn into generated SVGs (the closed notebook's cover title) uses Rustyne, through `TITLE_FONT_FILE` in scripts/scrapbook-assets/constants.mjs.
- Before choosing a font for any text with numbers or punctuation, check that the font has those characters. Demo fonts often have letters only, and the browser fills in missing characters from another font.
- Corethan is a personal-use demo (no commercial use; see its readme). Rustyne and Runethia came without a licence file, so check their terms before reusing them elsewhere.

![alt text](image-2.png)



Other inspiration
![alt text](image-3.png)