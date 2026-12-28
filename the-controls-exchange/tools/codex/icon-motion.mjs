// Edition 6.1: how the icons move. The workbench has the same rules in its stylesheet (generate-public checks that) and its own
// script; the collection pages use both exports. Every moving part carries an i-... class in icons.mjs.
export const ICON_MOTION_CSS=String.raw`
/* Edition 6.1: icons move like the thing they show, once, when you point at them, tap them or open their page.
   Moving parts carry an i-... class (tools/codex/icons.mjs); the page adds is-live. Units are icon units (16 x 16). */
/* Edition 6.26: an icon with the class i3 is a small 3D picture out of icons/nav-icons.webp. The script lays its twelve steps over it. */
.wb-icon>svg:where(.i3){width:18px;height:18px}
.wb-icon>svg.i3,.wb-icon.is-live>svg.i3{overflow:hidden}
.wb-icon:has(>.i3){overflow:visible}
:where(.wb-icon) :where(g,path,circle):where([class^=i-]){transform-box:view-box;transform-origin:8px 8px}
.wb-icon .i-hour{transform:rotate(var(--cx-hour,305deg))}
.wb-icon .i-minute{transform:rotate(var(--cx-minute,60deg))}
@media(prefers-reduced-motion:no-preference){
 .wb-icon.is-live,.wb-icon.is-live>svg{overflow:visible}
 .is-live :is(.i-led,.i-led1){animation:i-blink .5s steps(1)}
 .is-live .i-led2{animation:i-blink .5s .14s steps(1)}
 .is-live .i-leaf{transform-origin:8px 5.8px;animation:i-leaf .55s cubic-bezier(.4,0,.2,1)}
 .is-live .i-hour{animation:i-hour .9s cubic-bezier(.45,0,.2,1)}
 .is-live .i-minute{animation:i-minute .9s cubic-bezier(.45,0,.2,1)}
 .is-live .i-pulse{stroke-dasharray:12;animation:i-write .7s linear}
 .is-live .i-legs1{transform-origin:8px 9px;animation:i-legs .64s ease-in-out}
 .is-live .i-legs2{transform-origin:8px 9px;animation:i-legs .64s ease-in-out reverse}
 .event-date.is-live{animation:pad-lift .28s steps(1)}
}
@keyframes i-blink{0%,50%{opacity:.15}25%,75%{opacity:1}}
@keyframes i-write{from{stroke-dashoffset:12}to{stroke-dashoffset:0}}
@keyframes i-leaf{45%{transform:scaleY(0)}50%{transform:scaleY(0)}}
@keyframes pad-lift{0%{background-position-x:33.333%}18%{background-position-x:66.667%}36%{background-position-x:100%}64%{background-position-x:66.667%}82%{background-position-x:33.333%}}
@keyframes i-hour{to{transform:rotate(calc(var(--cx-hour,305deg) + 360deg))}}
@keyframes i-minute{to{transform:rotate(calc(var(--cx-minute,60deg) + 720deg))}}
@keyframes i-legs{20%,60%{transform:rotate(5deg)}40%,80%{transform:rotate(-5deg)}}
`;
export const ICON_MOTION_SCRIPT=`(()=>{'use strict';const calm=matchMedia('(prefers-reduced-motion: reduce)'),HOST='.collection-card,.resource,.collection-hero,article,h1';let over=null,wait=0;
function steps3d(part){const rest=part.querySelector('.i3>image');if(!rest||rest.nextElementSibling)return;const n=Math.floor(-rest.getAttribute('x')/17)+11*Math.floor(-rest.getAttribute('y')/17),move=rest.cloneNode();for(const [name,value] of Object.entries({href:'icons/nav-icons-'+(Math.floor(n/20)+1)+'.webp',x:-.5-17*(n%20),y:-.5,width:340,height:204}))move.setAttribute(name,value);move.addEventListener('load',()=>{rest.style.visibility='hidden';const run=move.animate([{transform:'none'},{transform:'translateY(-204px)'}],{duration:960,easing:'steps(12)',id:'i-steps'});run.onfinish=run.oncancel=()=>{rest.style.visibility='';move.remove();};},{once:true});move.addEventListener('error',()=>move.remove(),{once:true});rest.after(move);}
const play=part=>{if(!part||calm.matches||part.classList.contains('is-live')||/^(honeywell|optimizer|ciper-10|ciper-30|ciper-50|irm|spyder)$/.test(part.dataset.icon))return;steps3d(part);part.classList.add('is-live');setTimeout(()=>part.classList.remove('is-live'),1050);};
document.addEventListener('pointerover',event=>{if(event.pointerType==='touch')return;const host=event.target.closest(HOST);if(host===over)return;over=host;clearTimeout(wait);if(host)wait=setTimeout(()=>play(host.querySelector('.wb-icon')),70);},{passive:true});
document.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')play(event.target.closest(HOST)?.querySelector('.wb-icon'));},{passive:true});
})();`;
