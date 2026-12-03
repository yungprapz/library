# Library

A bookshelf for every book read in 2026 and 2027. Each book is a hardcover spine on a shelf, in the colours of its real cover. Each year has a reading goal with a pace tracker and a tap-through year in review that ranks the genres.

## Running it

The site is plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. To put it online, turn on GitHub Pages for this repository (Settings, Pages, deploy from the main branch root).

## Adding books

Use "Add a book" on the page. "Look up" fills in the author, page count and cover from Open Library. Click the goal number to change the goal for the selected year. Each book can hold quotes that stood out, one per line. They show when the book is opened, and one appears in the year in review.

Changes are saved in the browser. To keep them permanently and see them on other devices, choose "Export books.json" from the menu and commit the file to `data/books.json`. The page loads whichever copy is newer, the committed file or the browser copy.

"Load sample books" in the menu adds a demonstration set, which is useful for previewing the shelves and the year in review.

## Small touches

- Finishing a book drops its spine onto the shelf with a short burst of confetti, and a larger one when the goal is met.
- "Pick my next read" chooses an unstarted book from the to-be-read shelf at random.
- Removing a book can be undone from the message that follows.

Choose **Start reading** from a book's details to mark it in progress on the same to-be-read shelf. The random picker skips marked books. **Finish book** moves it to the Read shelf.

## Reading rewards

Set your own prize for finishing your next book. Each newly logged finish earns one star per book, and every five stars unlock a surprise from a pool of free reading treats. Scratch the seal or choose **Reveal prize**. You can mark prizes as claimed later. Stars carry across years, and sample books loaded from the menu do not award prizes. Reward progress and book markers are saved in the browser and included in books.json exports.

## Spines

No public source publishes images of real book spines. Open Library, Google Books and the Internet Archive all hold front covers only. The site therefore works in two steps.

When a book is added, its real front cover is found on Open Library and the spine is cut from the left edge of that artwork, which is where a jacket wraps round to the spine. The title is lettered on top in a colour taken from the cover. If no cover can be found, the spine falls back to a genre colour.

For the exact spine, photograph the book's spine and use "Upload" beside "Spine photo" on the book form. The photo is shrunk and saved with the book, and it replaces the drawn spine. A link to an image also works.

## Files

- `index.html`, `styles.css`, `app.js`: the site.
- `data/books.json`: the owner name, the yearly goals and the books.
