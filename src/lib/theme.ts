export const THEME_STORAGE_KEY = "ticked-theme";

/** Runs in <head> before first paint: saved choice first, otherwise the device setting. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
