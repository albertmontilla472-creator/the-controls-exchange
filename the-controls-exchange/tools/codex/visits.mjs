// The visit counter (edition 6.58, Albert, December 28, 2026: "can we add something on our end only to know how many users the page has live
// and how many uses have used it"). Every page tells his Umami and GoatCounter accounts that it was opened. Only he can see the numbers.
// Own code, no script from another site, no cookie, nothing kept in the browser. It runs on the public address only, never in a local copy or a test.
// Umami makes an anonymous number out of the visitor's address and browser and starts new ones every month. The Privacy page describes it.
// GoatCounter (edition 6.59) feeds his own page visits.html and the morning report, because Umami's free plan lets no program read the numbers.
// GoatCounter counts a name once per visitor and visit, so three names give everything:
//   visit         once for each visit, whatever is opened: this is the number of visits, with the website before
//   /folder/...   the page or folder that was opened
//   now-<number>  five minutes of a twelve hour clock: how many people are on the site at this moment
export const VISITS_TO='https://gateway.umami.is/api/send';
export const VISITS_ID='1a31091c-970e-4bfc-b4d0-a134aefefabc';   // the name of the website in Umami, not a secret
export const GOAT='https://controls-exchange.goatcounter.com/',GOAT_COUNT=GOAT+'count',GOAT_API=GOAT+'api/v0/';
export const NOW_MINUTES=5,NOW_SLOTS=144;
export const VISITS_CONNECT=VISITS_TO+' '+GOAT_COUNT;
const count=function(to,website,also,minutes,slots){
 const place=location,home='/the-controls-exchange/';
 try{if(place.hostname!=='albertmontilla472-creator.github.io'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl||localStorage.getItem('umami.disabled'))return;}catch(error){}
 // Only the name of the page, and on the main page the name of the folder or trainer. Words that a visitor types never leave the browser.
 const page=()=>{const file=place.pathname.replace(home,'/').replace(/index\.html$/,'').slice(0,60);if(file!=='/')return file;
  const [first,second]=place.hash.slice(1).split('/');return /^(library|docs)$/.test(first)&&/^[a-z0-9-]{2,70}$/.test(second||'')&&second!=='home'?'/folder/'+second:/^[a-z][a-z-]{2,30}$/.test(first)&&!/^(library|docs|home|search|building)$/.test(first)?'/'+first:'/';};
 let from='',last='',timer=0,name='',slot=-1,touched=Date.now();try{const u=new URL(document.referrer);if(u.host!==place.host)from=u.origin+'/';}catch(error){}
 const quiet={keepalive:true,credentials:'omit'},goat=(path,more)=>fetch(also+'?'+new URLSearchParams({p:path,...more,rnd:Math.random().toString(36).slice(2,8)}),quiet).catch(()=>{});
 // "Somebody is here", once in five minutes, and only while the page is in front and was used in the last ten.
 const here=()=>{const now=Math.floor(Date.now()/60000/minutes)%slots;if(now===slot||document.visibilityState==='hidden'||Date.now()-touched>600000)return;slot=now;goat('now-'+now,{e:'true'});};
 const send=()=>{const url=page();if(document.visibilityState==='hidden')return;here();if(url===last)return;last=url;
  fetch(to,{...quiet,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'event',payload:{website,hostname:place.hostname,url,referrer:from,language:navigator.language}})}).catch(()=>{});
  goat('visit',{e:'true',r:from});goat(url,{t:url==='/'?'Home':url.startsWith('/folder/')?name:url.endsWith('.html')?document.title.split(' | ')[0]:''});from='';};
 // A visitor who only passes through a folder is not counted there.
 const soon=()=>{clearTimeout(timer);timer=setTimeout(send,1500);};
 soon();addEventListener('hashchange',soon);addEventListener('cx-place',event=>{name=event.detail||'';soon();});document.addEventListener('visibilitychange',soon);
 for(const type of ['pointerdown','keydown','scroll'])addEventListener(type,()=>{touched=Date.now();},{passive:true,capture:true});setInterval(here,20000);
};
export const VISITS_JS='('+count+')('+[VISITS_TO,VISITS_ID,GOAT_COUNT,NOW_MINUTES,NOW_SLOTS].map(value=>JSON.stringify(value)).join(',')+');';
