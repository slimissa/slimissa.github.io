// The few scripts that must run before first paint live here, as strings, so each page can
// hash them into its Content-Security-Policy. Astro hashes its own bundled scripts, but not
// `is:inline` ones: without these hashes the browser would block them.
import { createHash } from 'node:crypto';
import type { AstroGlobal } from 'astro';

/** Sets the saved theme (and audit mode) before the page paints. */
export const THEME_INIT = `try{var d=document.documentElement,t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t;if(sessionStorage.getItem('audit')==='on')d.dataset.audit='on'}catch(e){}`;

/** 404: theme, then the visitor's language first, judged from the URL they asked for. */
export const LOST_INIT = `try{var d=document.documentElement,t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t;if(location.pathname.indexOf('/fr/')===0)d.classList.add('fr-first')}catch(e){}`;

/** Root: a saved choice first, then the browser's languages, then English. */
export const ROOT_REDIRECT = `(function(){var p='en';try{var s=localStorage.getItem('lang');if(s==='en'||s==='fr')p=s;else{var l=navigator.languages||[navigator.language||'en'];for(var i=0;i<l.length;i++){var x=String(l[i]).toLowerCase();if(x.indexOf('fr')===0){p='fr';break}if(x.indexOf('en')===0)break}}}catch(e){}location.replace('/'+p+'/')})();`;

/** Adds the script's SHA-256 to this page's policy and returns the code to inline. */
export function allowInline(astro: AstroGlobal, code: string): string {
  const hash = `sha256-${createHash('sha256').update(code).digest('base64')}` as const;
  astro.csp?.insertScriptHash(hash);
  return code;
}
