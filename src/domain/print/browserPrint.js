// src/domain/print/browserPrint.js

/**
 * Open browser print dialog.
 * Components should navigate to the print route first, then call this.
 * The print CSS (@media print) handles layout.
 */
export function triggerPrint() {
  window.print()
}

/**
 * Navigate to print URL in new tab, then auto-print after load.
 * Used from HistoryPage / sale actions that print without leaving the page.
 *
 * @param {string} url - route to navigate to, e.g. '/invoice/JLC-26-06-00001'
 */
export function printInNewTab(url) {
  const win = window.open(url, '_blank')
  if (win) {
    win.onload = () => win.print()
  }
}
