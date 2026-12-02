-- A codeblock reads source as text. Range labels are relative to that file.
local function enabled(attrs, name, default)
  local value = attrs[name]
  if value == nil then return default end
  assert(value == "true" or value == "false", name .. " must be true or false")
  return value == "true"
end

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
  local attrs = div.attributes
  local suffix = path:lower():match("%.([%w]+)$")
  local language = attrs.language or (suffix == "py" and "python" or suffix) or "r"
  local classes = {language}
  local numbered = enabled(attrs, "number_lines", true)
  if numbered then table.insert(classes, "numberLines") end
  local code = pandoc.CodeBlock(source, pandoc.Attr("", classes, {["code-line-numbers"]=tostring(numbered), ["code-copy"]="false"}))
  local panel = {}
  local frame = enabled(attrs, "codewindow", false)
  if frame or attrs.code_title then
    local title = attrs.code_title or path:match("[^/\\]+$")
    table.insert(panel, pandoc.Div({pandoc.Plain(title)}, pandoc.Attr("", {"cb-title"})))
  end
  table.insert(panel, code)
  local content = {pandoc.Div(panel, pandoc.Attr("", {frame and "cb-window" or "cb-plain"}))}
  for _, step in ipairs(steps) do table.insert(content, step) end
  local viewer = pandoc.Attr(div.identifier, {"cb-viewer"})
  local annotation = attrs.annotation or "below"
  assert(annotation == "below" or annotation == "tooltip", "annotation must be below or tooltip")
  viewer.attributes["data-annotation"] = annotation
  if attrs.code_size then
    local size = tonumber(attrs.code_size)
    assert(size and size > 0 and size < math.huge, "code_size must be positive pixels")
    viewer.attributes.style = string.format("--cb-code-size:%gpx", size)
  end
  return pandoc.Div(content, viewer)
end
