// A same-origin classic script runs in the document head before the first paint.
try {
  const savedTheme = localStorage.getItem("pde.preferences.theme.v1");
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
  }
} catch {
  // CSS resolves System automatically when storage is unavailable.
}
