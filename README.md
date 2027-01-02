A website built with Jekyll and Henry for Karthik Perla - includes a blog and info.

karthikperla.me or fallinginenigma.github.io

## Writing in the garden

Short, unfinished notes live in `_notes/` and show up at `/notes/`. Finished pieces still go in `_posts/`.

- One note per Markdown file. The file name becomes the address: `_notes/lily58-keyboard.md` is `/notes/lily58-keyboard/`.
- Front matter: `title`, `stage` (`seedling`, `budding` or `evergreen`), `planted` and `tended` dates. Copy `_templates/note.md` to start.
- Link notes with `[[file-name]]` or `[[Note title]]`; the link shows the note's title. Skip the `[[file-name|label]]` form, because Markdown reads the `|` as a table. A link to a note that doesn't exist yet shows as grey dashed text.
- Every note lists the notes and posts that link to it, and `/notes/` draws a graph of all the links.

### With Obsidian

Open this repository folder as an Obsidian vault. In Settings > Files and links, set new notes to go in `_notes`,. In Settings > Templates, set the template folder to `_templates`. Commit and push (for example with the Obsidian Git plugin) and GitHub Pages publishes the notes.
