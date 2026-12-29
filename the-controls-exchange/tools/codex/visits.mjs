// The visit counter (edition 6.58, Albert, December 28, 2026: "can we add something on our end only to know how many users the page has live
// and how many uses have used it"). Every page tells his Umami account that it was opened. Only he can see the numbers.
// Own code, no script from another site, no cookie, nothing kept in the browser. It runs on the public address only, never in a local copy or a test.
// Umami makes an anonymous number out of the visitor's address and browser and starts new ones every month. The Privacy page describes it.
export const VISITS_TO='https://gateway.umami.is/api/send';
export const VISITS_ID='1a31091c-970e-4bfc-b4d0-a134aefefabc';   // the name of the website in Umami, not a secret
const count=function(to,website){
 const place=location,home='/the-controls-exchange/';
 try{if(place.hostname!=='albertmontilla472-creator.github.io'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl||localStorage.getItem('umami.disabled'))return;}catch(error){}
 // Only the name of the page, and on the main page the name of the folder or trainer. Words that a visitor types never leave the browser.
 const page=()=>{const file=place.pathname.replace(home,'/').replace(/index\.html$/,'').slice(0,60);if(file!=='/')return file;
  const [first,second]=place.hash.slice(1).split('/');return /^(library|docs)$/.test(first)&&/^[a-z0-9-]{2,70}$/.test(second||'')&&second!=='home'?'/folder/'+second:/^[a-z][a-z-]{2,30}$/.test(first)&&!/^(library|docs|home|search)$/.test(first)?'/'+first:'/';};
 let from='',last='',timer=0;try{const u=new URL(document.referrer);if(u.host!==place.host)from=u.origin+'/';}catch(error){}
 const send=()=>{const url=page();if(url===last||document.visibilityState==='hidden')return;last=url;
  fetch(to,{method:'POST',keepalive:true,credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'event',payload:{website,hostname:place.hostname,url,referrer:from,language:navigator.language}})}).catch(()=>{});from='';};
 // A visitor who only passes through a folder is not counted there.
 const soon=()=>{clearTimeout(timer);timer=setTimeout(send,1500);};
 soon();addEventListener('hashchange',soon);addEventListener('cx-place',soon);document.addEventListener('visibilitychange',soon);
};
export const VISITS_JS='('+count+')('+JSON.stringify(VISITS_TO)+','+JSON.stringify(VISITS_ID)+');';
