-- A codeblock reads source as text. Range labels are relative to that file.
function Div(div)
  if not div.classes:includes("codeblock") then return end
  local path = assert(div.attributes.file, "codeblock requires file=")
  local file = assert(io.open(path, "r"))
  local source = file:read("*a"):gsub("\r\n", "\n"):gsub("\n$", "")
  file:close()
  local count = select(2, source:gsub("\n", "")) + 1
  local steps = {}
  for _, block in ipairs(div.content) do
    assert(block.t == "BulletList", "Use a bullet per range and note")
    for _, item in ipairs(block.content) do
      local range, note = pandoc.utils.stringify(item):match("^(%d+%-?%d*)%s+(.+)$")
      assert(range and note, "Expected a line range followed by a note")
      local first, last = range:match("^(%d+)%-(%d+)$")
      if not first then
        assert(range:match("^%d+$"), "Invalid range: " .. range)
        first, last = range, range
      end
      first, last = tonumber(first), tonumber(last)
      assert(first >= 1 and first <= last and last <= count, "Invalid range: " .. range)
      table.insert(steps, pandoc.Div({pandoc.Plain(note)}, pandoc.Attr("", {"cb-note"}, {["data-first"]=tostring(first), ["data-last"]=tostring(last)})))
    end
  end
  assert(#steps > 0, "At least one annotated range is required")
  quarto.doc.add_html_dependency({
    name = "codeblock", scripts = {"codeblock.js"}, stylesheets = {"codeblock.css"}
  })
  local content = {pandoc.CodeBlock(source, pandoc.Attr("", {div.attributes.language or "r", "numberLines"}))}
  for _, step in ipairs(steps) do table.insert(content, step) end
  return pandoc.Div(content, pandoc.Attr(div.identifier, {"cb-viewer"}))
end
