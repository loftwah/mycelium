module.exports = (source) => {
  const once = (a, b) => {
    if (source.split(a).length !== 2) throw Error("Check editor hook " + a);
    source = source.replace(a, () => b);
  };
  once("function wheelCollection(change)", "function deviceCollection(change)");
  const anchor = "const message = find('editor-message');";
  once(
    anchor,
    anchor +
      "\n" +
      require("node:fs").readFileSync(__dirname + "/editor.js", "utf8"),
  );
  once(
    "const channel = typeof BroadcastChannel",
    "const channel = !portable && typeof BroadcastChannel",
  );
  once(
    "message.textContent = 'Changes only apply in this tab. Check your browser storage and try again.';",
    "message.textContent = portable ? 'Changes last until you leave. Save the wheel and download it to keep it.' : 'Changes only apply in this tab. Check your browser storage and try again.';",
  );
  once(
    "duplicate ? 'Copy saved on this device.'",
    "portable ? (duplicate ? 'Copy saved in this window.' : 'Wheel saved in this window.') : duplicate ? 'Copy saved on this device.'",
  );
  return source;
};
