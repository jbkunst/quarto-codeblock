# quarto-codeblock

[Open the R and Python presentation](https://jkunst.com/quarto-codeblock/)

A prototype for walking through a source file one range at a time. A single copy of the source stays visible, with a numbered-line range and an accompanying note for each step.

[How a Shiny app works](https://jkunst.com/quarto-codeblock/#/app-01-repaso) uses the defaults. Click a numbered marker or advance with the arrow keys to keep its range in syntax colour, mute the other lines and show a light tooltip. The extension includes the frame, fonts and annotation styles.

Run `quarto render example.qmd` from the repository root. In the presentation, the arrow keys advance and reverse the annotations. The Lua filter reads the source relative to the render directory, checks each range against its length and emits the viewer. Use a single line number or an inclusive range.

For plain HTML, open `examples/standalone.html` directly. It loads the same JavaScript and CSS, with native buttons for navigation. This path requires neither Quarto nor Reveal.js.

## Viewer options

Set these attributes on each `.codeblock` div in the QMD. The examples in `example.qmd` use the silver Reveal.js template from quarto-flipbook. Source files are read as text, so an R or Python runtime is unnecessary.

| Attribute | Default | Purpose |
|---|---|---|
| `file` | File or chunk required | Source file to annotate |
| `language` | File extension | Override syntax highlighting, e.g. `python` for a script without a suffix |
| `code_size` | 18 in a framed viewer | Positive code font size in pixels |
| `codewindow` | `true` | Show a framed viewer and filename |
| `code_title` | Filename when framed | Customize the heading, including on a plain viewer |
| `animation` | `true` | Smoothly scroll to the active range and fade in its light tooltip. Use `false` for an instant change. Respects reduced motion. |
| `annotation` | `tooltip` | Use `tooltip` for a note beside the active range, or `below` for a caption under the source. Both follow forward and backward navigation. |
| `marker` | `none` | Active range style: `highlight` (background), `highlighter` (hand-drawn fill), `sketch` (pen underline), or `none` |
| `coverage` | `block` | One continuous full-width range (including blank lines), or `text` for each line’s content |
| `marker_color` | Theme | Six-digit hex, e.g. `#FFE58A`, or set `--cb-marker-color` in CSS |
| `muted` | `true` | Fade inactive code while preserving syntax colors |
| `muted_opacity` | `0.35` | Opacity of inactive code from 0 to 1 when muting is enabled |
| `number_lines` | `true` | Display source line numbers. Annotation ranges always start at 1 |

### How marker and coverage work together

| Marker | `coverage="text"` | `coverage="block"` |
|---|---|---|
| `highlight` | Fill behind each selected line’s text | One filled band across the panel, including blank lines |
| `highlighter` | Translucent yellow marker stroke behind the text | One hand-drawn fill across the range |
| `sketch` | Tapered pen stroke beneath the text | One underline beneath the whole range |
| `none` (default) | No mark | No mark |

`muted="true"` independently fades inactive lines. With the default `marker="none"`, the selected lines keep their syntax colors and coverage has no visible effect.

Use `chunk="sales"` instead of `file` to display a fenced source block declared in the same document, e.g. `{.python #sales .codeblock-source}`. The source block is displayed only in the viewer. The framed viewer uses the single-file Codewindow tab and language icons from [Codewindow](https://github.com/EmilHvitfeldt/quarto-revealjs-codewindow), as in Flipbook.

The example deck uses a 1440 × 810 (16:9) canvas. Use `code_size="16"` on a codeblock for 16 CSS pixels before Reveal scales the slide to the screen. Break long calls across source lines to keep their indentation readable.
