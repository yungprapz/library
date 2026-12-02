# Library

A bookshelf for every book read in 2026 and 2027. Each book is a spine on a shelf, coloured by genre. Each year has a reading goal with a pace tracker and a tap-through year in review that ranks the genres.

## Running it

The site is plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. To put it online, turn on GitHub Pages for this repository (Settings, Pages, deploy from the main branch root).

## Adding books

Use "Add a book" on the page. "Look up" fills in the author, page count and cover from Open Library. Click the goal number to change the goal for the selected year.

Changes are saved in the browser. To keep them permanently and see them on other devices, choose "Export books.json" from the menu and commit the file to `data/books.json`. The page loads whichever copy is newer, the committed file or the browser copy.

"Load sample books" in the menu adds a demonstration set, which is useful for previewing the shelves and the year in review.

## Files

- `index.html`, `styles.css`, `app.js`: the site.
- `data/books.json`: the owner name, the yearly goals and the books.
