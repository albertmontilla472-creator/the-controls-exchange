// Shows the notice each time a visitor opens the page. A reload, or coming back with the Back button, doesn't show it again.
// The dark mode switch tells screen readers whether it is on.
(()=>{const b=document.getElementById('theme'),root=document.documentElement,say=()=>b.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));if(!b)return;say();new MutationObserver(say).observe(root,{attributes:true,attributeFilter:['data-theme']});})();
(()=>{
 const box=document.getElementById('unofficial'),way=performance.getEntriesByType('navigation')[0]?.type;if(!box)return;
 if(way==='reload'||way==='back_forward'||!box.showModal){box.remove();return;}
 // Keys belong to the notice while it is open, not to the simulator behind it.
 box.addEventListener('keydown',e=>e.stopPropagation());box.querySelector('button').addEventListener('click',()=>box.close());box.addEventListener('close',()=>box.remove());box.showModal();
})();
