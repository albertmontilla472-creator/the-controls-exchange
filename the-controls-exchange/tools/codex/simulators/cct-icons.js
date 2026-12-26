// Small pictures of the CCT window, drawn for The Controls Exchange. The colors are fixed, except where a class of cct.css is named.
const CCTIcons=(()=>{
 const steel='fill="#b9cfe6" stroke="#2f4a6d" stroke-linejoin="round"',ink='fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
 const art={
  folder:`<path ${steel} d="M1.5 13.5v-10h5l1.3 1.8h6.7v8.2z"/><path fill="#eef5fc" d="M2.2 6.4h11.6v1H2.2z"/>`,
  page:'<path fill="#fff" stroke="#2f4a6d" stroke-linejoin="round" d="M3.5 1.5h6l3 3v10h-9z"/><path fill="none" stroke="#2f4a6d" d="M9.5 1.5v3h3"/>',
  window:'<path fill="#fff" stroke="#2f4a6d" d="M1.5 1.5h13v13h-13z"/><path fill="#8fb0d2" d="M2 2h12v2.6H2z"/>',
  shrink:`<path ${ink} d="M3 8h5v5H3zM13 3l-3 3M10 3.4V6h2.6"/>`,grow:`<path ${ink} d="M3 5h8v8H3zM7 9l6-6M9.6 3H13v3.4"/>`,
  net:'<path fill="#fff4a8" stroke="#8a7a1a" d="M1.5 1.5h13v13h-13z"/><path fill="#5a5010" d="M5 5a1.4 1.4 0 1 1-.1 0zM10.4 6.4a1.6 1.6 0 1 1-.1 0zM6 10.4a1.2 1.2 0 1 1-.1 0z"/>',
  flag:'<path fill="#ffd800" stroke="#6d5a00" stroke-linejoin="round" d="M8 2l6.4 12H1.6z"/><path stroke="#3d3200" stroke-width="1.6" stroke-linecap="round" d="M8 6.6v3.4M8 12v.2"/>',
  user:'<path fill="#35b04a" stroke="#0f5a1d" stroke-linejoin="round" d="M8 2l6.4 12H1.6z"/>',
  print:`<path ${ink} d="M4 6V2h8v4M4 11H2V6h12v5h-2M4 9h8v5H4z"/>`,preview:`<path ${ink} d="M8.5 14H3V2h8v4M10 12a2.6 2.6 0 1 1 0-5.2A2.6 2.6 0 0 1 10 12zM12 11.6l2.4 2.4"/>`,
  def:'<path fill="none" stroke="#d3271a" stroke-width="1.8" d="M1.6 13 6 3"/><path fill="none" stroke="#e8b800" stroke-width="1.8" d="M10 3l4.4 10"/><path fill="none" stroke="#1590b8" stroke-width="1.8" d="M5 13l3-7 3 7"/><path fill="#d3271a" d="M4.4 4.6 6.8 1.4 8 5z"/><path fill="#e8b800" d="M8.4 4.8 9.4 1.4l2.4 3z"/>',
  export:'<path fill="#2f9e3f" d="M1 7h4V4.4L9 8l-4 3.6V9H1z"/><path fill="#7fb2ea" stroke="#1f4e85" d="M9.5 3.5h4l1 1v7l-1 1h-4z"/>',
  trace:`<path ${ink} d="M2 4h4v8h4M10 8h4"/><path fill="#e000e0" d="M1 2.6h2.6v2.6H1zM12.6 6.6H15v2.8h-2.4z"/>`,
  select:'<path fill="currentColor" d="M4 1.4 12.6 9H8.6l2 4.6-2 .9-2-4.7L4 12.4z"/>',pan:'<path fill="currentColor" d="M8 .8 10.4 4H8.9v3.1H12V5.6L15.2 8 12 10.4V8.9H8.9V12h1.5L8 15.2 5.6 12h1.5V8.9H4v1.5L.8 8 4 5.6v1.5h3.1V4H5.6z"/>',
  connect:`<path ${ink} stroke-width="1.2" d="M1.5 6h4v4h-4zM10.5 2h4v4h-4zM10.5 10h4v4h-4zM5.5 8H8M10.5 4H8v8h2.5"/>`,
  plus:'<path fill="none" stroke="currentColor" stroke-width="2.4" d="M8 3v10M3 8h10"/>',minus:'<path fill="none" stroke="currentColor" stroke-width="2.4" d="M3 8h10"/>',fit:'<path fill="currentColor" d="M7 7H3l1.4-1.4L1.6 2.8l1.2-1.2 2.8 2.8L7 3zM9 7V3l1.4 1.4 2.8-2.8 1.2 1.2-2.8 2.8L13 7zM9 9h4l-1.4 1.4 2.8 2.8-1.2 1.2-2.8-2.8L9 13zM7 9v4l-1.4-1.4-2.8 2.8-1.2-1.2 2.8-2.8L3 9z"/>',
  help:'<path fill="#3f78c9" stroke="#1d4688" d="M8 1.2a6.8 6.8 0 1 1 0 13.6A6.8 6.8 0 0 1 8 1.2z"/><path fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" d="M5.9 6.2C6 4.9 6.9 4.2 8 4.2s2.1.7 2.1 1.8C10.1 7.4 8 7.5 8 9.2M8 11.6v.2"/>',
  up:'<path fill="#7d8187" stroke="#4d5157" d="M8 2.5 13 8h-3v5.5H6V8H3z"/>',down:'<path fill="#7d8187" stroke="#4d5157" d="M8 13.5 3 8h3V2.5h4V8h3z"/>',right:'<path fill="#7d8187" stroke="#4d5157" d="M13.5 8 8 13v-3H2.5V6H8V3z"/>',left:'<path fill="#7d8187" stroke="#4d5157" d="M2.5 8 8 3v3h5.5v4H8v3z"/>',
  play:'<path fill="currentColor" d="M4 2.4v11.2L13.4 8z"/>',pause:'<path fill="currentColor" d="M3.6 2.6h3v10.8h-3zM9.4 2.6h3v10.8h-3z"/>',one:'<path fill="currentColor" d="M3 2.6v10.8L10.6 8zM11.6 2.6h2v10.8h-2z"/>',second:`<path ${ink} d="M8 14A5.6 5.6 0 1 1 8 2.8 5.6 5.6 0 0 1 8 14zM8 5v3.4l2.2 1.4M6.4 1.4h3.2"/>`,
  add:`<path ${ink} d="M3 2.6h7v10.8H3zM12.6 9v5M10.1 11.5h5"/>`,list:`<path ${ink} d="M2.6 3.6h10.8M2.6 8h10.8M2.6 12.4h10.8"/>`,trash:`<path ${ink} d="M3 4.4h10M6 4V2.4h4V4M4.2 4.6l.7 9h6.2l.7-9M6.6 7v4.4M9.4 7v4.4"/>`,
  bang:'<path fill="#e03020" stroke="#7a1208" d="M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z"/><path stroke="#fff" stroke-width="2" stroke-linecap="round" d="M8 4.6v4.2M8 11.4v.1"/>',tree:`<path ${ink} d="M2 2.6h12v10.8H2zM6 2.8v10.4"/>`,
 };
 function ci(name,cls=''){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 16 16');s.setAttribute('class','ci '+cls);s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.innerHTML=art[name]||'';return s;}
 return {ci,art};
})();
