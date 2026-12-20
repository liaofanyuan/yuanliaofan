// Register the existing delegated annotation handlers even on a home-page start.
if (!document.querySelector('script[src$="/js/annotations.js"]')) {
  const annotations = document.createElement('script');
  annotations.src = new URL('../js/annotations.js', document.currentScript.src);
  document.head.appendChild(annotations);
}
