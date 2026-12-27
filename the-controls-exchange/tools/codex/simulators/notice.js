// Shows the notice each time a visitor opens the page. A reload, or coming back with the Back button, doesn't show it again.
(()=>{
 const box=document.getElementById('unofficial'),way=performance.getEntriesByType('navigation')[0]?.type;if(!box)return;
 if(way==='reload'||way==='back_forward'||!box.showModal){box.remove();return;}
 // Keys belong to the notice while it is open, not to the simulator behind it.
 box.addEventListener('keydown',e=>e.stopPropagation());box.querySelector('button').addEventListener('click',()=>box.close());box.addEventListener('close',()=>box.remove());box.showModal();
})();
