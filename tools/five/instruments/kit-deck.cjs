// Preserve the original deck for the older recovery releases. The paired
// edition uses the same kit format in sandboxed and standalone browsers.
module.exports = function adaptDeck(source) {
  function patch(before, after) {
    if (source.split(before).length !== 2) throw Error("Review Spin kit hook " + before);
    source = source.replace(before, () => after);
  }
  patch("  loadCustomKits,", "  editKit, tabOnly, loadCustomKits,");
  patch("'./spin-custom-store.mjs'", "'../../../../instruments/kit-store.mjs'");
  patch("'./spin-files.mjs'", "'../../../../instruments/drop.mjs'");
  patch("    const url = URL.createObjectURL(blob);", `    if (window.saveToHost) {
      const name = kitName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.spinkit.json';
      showKitMessage('Preparing kit file…');
      try {
        await window.saveToHost(name, blob);
        showKitMessage('Check Downloads for ' + name + '.');
      } catch (error) {
        showKitMessage(error?.message === 'Export declined' ? 'Save cancelled. Your kit is still here.' : 'Could not confirm the save. Keep Spin open and try again.');
      }
      return;
    }
    const url = URL.createObjectURL(blob);`);
  patch("  void refreshCustomKits();", "  const kitsReady = refreshCustomKits();");
  patch("      const records = await loadCustomKits();", `      const records = await loadCustomKits();
      if (tabOnly) {
        const note = deck.querySelector('.kit-note');
        note.textContent = 'Kits stay in this tab. Choose Export kit file before reloading or closing Spin. Use Open kit file to bring one back. ' + note.textContent;
      }`);
  patch("    } catch {}\n  }\n  // Fire on contact", `    } catch {
      showKitMessage('Could not read My kits. Reopen Spin to try again.');
    }
  }
  // Fire on contact`);
  for (const fn of ["handleImportedFiles", "importKitFile", "saveCurrentKit", "deleteCurrentKit"]) {
    patch("  async function " + fn + "(", `  async function ${fn}(...args) {
    await kitsReady;
    return editKit(() => run_${fn}(...args));
  }
  async function run_${fn}(`);
  }
  patch(`        activeCustom.pads[targetPad] = pad;
        activeCustom.updatedAt = Date.now();
        await saveCustomKit(persistableKit(activeCustom));`, `        const replacement = [...activeCustom.pads];
        replacement[targetPad] = pad;
        await saveCustomKit(persistableKit({ ...activeCustom, pads: replacement }));
        activeCustom.pads = replacement;
        activeCustom.updatedAt = Date.now();
        syncCustomBanks();`);
  patch("custom ? 'Save kit' : 'Save as kit'", "tabOnly ? 'Keep in tab' : custom ? 'Save kit' : 'Save as kit'");
  patch("showKitMessage('Saved “' + nextName + '” on this device.');",
        "showKitMessage(tabOnly ? 'Kept “' + nextName + '” in this tab.' : 'Saved “' + nextName + '” on this device.');");
  patch("showKitMessage('Saved “' + name + '” to My kits.');",
        "showKitMessage(tabOnly ? 'Kept “' + name + '” in this tab.' : 'Saved “' + name + '” to My kits.');");
  return "import {preferences} from '../../../../instruments/preferences.mjs';\n" + source.replaceAll("localStorage.", "preferences.");
};
