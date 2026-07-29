/**
 * download.js
 * Triggers a browser download of a text prompt as a .txt file.
 * Used both for a freshly-generated prompt (client-side blob) and
 * for downloading a saved history item (server endpoint).
 */

const DownloadUtil = (() => {
  function downloadAsTextFile(text, filename) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "ai-prompt.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function downloadHistoryItem(id) {
    window.location.href = `/api/history/${id}/download`;
  }

  return { downloadAsTextFile, downloadHistoryItem };
})();
