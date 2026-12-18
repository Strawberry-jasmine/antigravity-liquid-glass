  // Minimal passive coexistence guard if Obsidian Prism is ever present alongside stock Antigravity.
  function isPrismActive() {
    return Boolean(document.documentElement?.hasAttribute('data-ag-prism'));
  }

  function shouldYieldContextMenuToPrism() {
    return isPrismActive();
  }
