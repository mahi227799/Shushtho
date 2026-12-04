/* Before the rename, the app saved its demo data in the browser under an older name.
   These helpers move anything saved under that old prefix to the new "sustho-" names once,
   so people who opened the app before keep their settings, medicines and vault documents. */
export const OLD_PREFIX = "shushtho-";
export const NEW_PREFIX = "sustho-";

/** Runs in <head> before the app starts: copies old localStorage keys to the new names, then removes the old ones. */
export const MOVE_SAVED_DATA = `try{var o=${JSON.stringify(OLD_PREFIX)},n=${JSON.stringify(NEW_PREFIX)},ks=[];for(var i=0;i<localStorage.length;i++)ks.push(localStorage.key(i));ks.forEach(function(k){if(k&&k.indexOf(o)===0){var t=n+k.slice(o.length);if(localStorage.getItem(t)===null)localStorage.setItem(t,localStorage.getItem(k));localStorage.removeItem(k);}});}catch(e){}`;
