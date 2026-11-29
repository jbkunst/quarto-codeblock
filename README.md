# quarto-codeblock

A prototype for walking through a source file one range at a time. A single copy of the source stays visible, with a numbered-line range and an accompanying note for each step.

Run `quarto render example.qmd` from the repository root. In the presentation, the arrow keys advance and reverse the annotations. The Lua filter reads the source relative to the render directory, checks each range against its length and emits the viewer. Use a single line number or an inclusive range.

For plain HTML, open `examples/standalone.html` directly. It loads the same JavaScript and CSS, with native buttons for navigation. This path requires neither Quarto nor Reveal.js.

The course implementation remains the visual reference. Before replacing it, compare the App 06 review at classroom viewport sizes, including syntax colors, file tab, soft line numbers, tooltip placement, five ranges and scroll on forward and backward navigation.
