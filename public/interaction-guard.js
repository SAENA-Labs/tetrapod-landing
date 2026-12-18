// A small deterrent on the published site. Keep editing and accessibility shortcuts available.
(() => {
  const editing = (target) => target instanceof Element &&
    target.closest("textarea, input, [contenteditable]:not([contenteditable=false])");

  document.addEventListener("contextmenu", (event) => {
    if (!editing(event.target)) event.preventDefault();
  }, true);

  document.addEventListener("dragstart", (event) => {
    if (event.target instanceof Element && event.target.closest("img, canvas, svg") &&
        !editing(event.target)) event.preventDefault();
  }, true);

  window.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    const key = event.key.toLowerCase();
    const inspect = (event.ctrlKey && event.shiftKey || event.metaKey && event.altKey)
      && ["i", "j", "c", "k"].includes(key);
    const source = key === "u" && (event.ctrlKey || event.metaKey && event.altKey);
    if (key === "f12" || inspect || source) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
})();
