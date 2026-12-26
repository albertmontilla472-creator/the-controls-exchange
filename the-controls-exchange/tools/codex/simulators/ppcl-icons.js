// Small colored pictures of the PPCL simulator. Our own drawings, 16 by 16.
const PpclIcons=(()=>{
 const A={
  panel:'<path fill="#6f9dbd" d="M2 7.4 9 3l5.4 2.6v4.6L7.6 14 2 11.4z"/><path fill="#a9c9de" d="M2 7.4 9 3l5.4 2.6-6.8 4z"/><path fill="#48728f" d="M7.6 9.6l6.8-4v4.6L7.6 14z"/><path fill="none" stroke="#2f5268" stroke-width=".9" stroke-linejoin="round" d="M2 7.4 9 3l5.4 2.6v4.6L7.6 14 2 11.4zM2 7.4l5.6 2.2L14.4 5.6M7.6 9.6V14"/>',
  ptec:'<path fill="#e3e6e9" d="M1.8 8.2 9.4 5l5 2.2-7.4 3.4z"/><path fill="#b8bec4" d="M7 10.6l7.4-3.4v2L7 12.6z"/><path fill="none" stroke="#7a828a" stroke-width=".9" stroke-linejoin="round" d="M1.8 8.2 9.4 5l5 2.2v2L7 12.6l-5.2-2.4zM1.8 8.2 7 10.6l7.4-3.4M7 10.6v2"/>',
  local:'<path fill="#8c949b" d="M1.6 7.6 11 4l3.4 1.2v3L5.4 12l-3.8-1.6z"/><path fill="#b9c0c6" d="M1.6 7.6 11 4l3.4 1.2-9 3.8z"/>',
  fln:'<path fill="none" stroke="#7a828a" stroke-width="1.4" d="M8 7.4V14"/><circle cx="8" cy="6" r="1.7" fill="#d8522c"/><path fill="none" stroke="#2f9440" stroke-width="1.4" stroke-linecap="round" d="M4.6 9.2a4.6 4.6 0 0 1 0-6.4M11.4 9.2a4.6 4.6 0 0 0 0-6.4"/><path fill="none" stroke="#2b74c4" stroke-width="1.4" stroke-linecap="round" d="M2.4 11a7.6 7.6 0 0 1 0-10M13.6 11a7.6 7.6 0 0 0 0-10"/>',
  fresh:'<path fill="none" stroke="#3f8f45" stroke-width="2.2" d="M3 7V5.4Q3 4 4.4 4H10M13 9v1.6q0 1.4-1.4 1.4H6"/><path fill="#3f8f45" d="M9.2 1 13.4 4 9.2 7zM6.8 9 2.6 12l4.2 3z"/>',
  ana:'<path fill="none" stroke="#c8321f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" d="M1.4 9.4q1.4-6.6 2.8-6 1.2.6 1.8 5t2 4.4 2-4.4 1.6-4.2T14.6 8"/>',
  dig:'<rect x="1.2" y="2.8" width="13.6" height="10.4" rx="1" fill="#f3f5f7" stroke="#5e666e"/><path fill="none" stroke="#26303a" stroke-width="1.3" d="M5 5.4c1.4 0 1.5 1.3 1.5 2.6S6.4 10.6 5 10.6 3.5 9.3 3.5 8 3.6 5.4 5 5.4zM9.8 6.2l1.6-.9v5.4"/>',
  multi:'<rect x="1.2" y="2.8" width="13.6" height="10.4" rx="1" fill="#f3f5f7" stroke="#5e666e"/><path fill="#d08a00" d="M3.2 9.4h2.4v2H3.2z"/><path fill="#2f9440" d="M6.8 7h2.4v4.4H6.8z"/><path fill="#2b74c4" d="M10.4 4.6h2.4v6.8h-2.4z"/>',
  time:'<rect x="1.6" y="2.6" width="12.8" height="11.4" rx="1" fill="#fff" stroke="#6a7884"/><path fill="#c8463a" d="M1.6 3.6q0-1 1-1h10.8q1 0 1 1v2.2H1.6z"/><path stroke="#8fa3b2" d="M4.4 8h1.4M7.3 8h1.4M10.2 8h1.4M4.4 11h1.4M7.3 11h1.4" stroke-width="1.5"/>',
  tec:'<rect x="2" y="2.6" width="12" height="10.8" rx="1.4" fill="#eef1f3" stroke="#6a7884"/><path fill="#2b74c4" d="M4 4.6h8v3.6H4z"/><path stroke="#6a7884" stroke-width="1.3" d="M4.4 10.8h2M9.6 10.8h2"/>',
  program:'<rect x="1.4" y="2.2" width="13.2" height="11.6" rx="1" fill="#fff" stroke="#6b8aa3"/><path fill="#a9c9de" d="M1.4 3.2q0-1 1-1h11.2q1 0 1 1v1.6H1.4z"/><path fill="none" stroke="#5c7f99" stroke-width="1.3" d="M3.6 7.2h1.4M6.2 7.2h5.6M3.6 9.2h1.4M6.2 9.2h4M3.6 11.2h1.4M6.2 11.2h5"/>',
  graphics:'<rect x="1.4" y="3" width="13.2" height="10" fill="#d8ecf7" stroke="#5e7d92"/><path fill="#4f9a3a" d="M2 12.5 6 7.8l2.6 2.8L10.4 9l3.7 3.5z"/><circle cx="11" cy="6" r="1.4" fill="#f0b429"/>',
  reporting:'<path fill="#fff" stroke="#6a7884" d="M3 1.6h7.4l2.8 2.8v10H3z"/><path fill="#2f9440" d="M7.6 11.8V7.4a4.4 4.4 0 0 1 3.8 6.6z"/><path fill="#e0a81a" d="M7 12.4a4.4 4.4 0 0 1 0-4.8z"/><path stroke="#9fb0bd" d="M4.8 4h4M4.8 5.8h3"/>',
  trending:'<circle cx="5.6" cy="6.6" r="3.8" fill="#2b5fb0"/><circle cx="10.8" cy="7" r="3.4" fill="#2f9440"/><circle cx="8" cy="10.6" r="3.6" fill="#d2342a"/>',
  scheduling:'<rect x="1.6" y="2.6" width="12.8" height="11.4" rx="1" fill="#fff" stroke="#6a7884"/><path fill="#7fa9c6" d="M1.6 3.6q0-1 1-1h10.8q1 0 1 1v1.8H1.6z"/><path stroke="#b9c6d0" d="M2 8.4h12M2 11.2h12M5.8 5.6v8M10.2 5.6v8"/>',
  create:'<path fill="#f7c948" stroke="#b98700" stroke-width=".9" d="M8 1.4a4.4 4.4 0 0 1 2.4 8.1v1.7H5.6V9.5A4.4 4.4 0 0 1 8 1.4z"/><path stroke="#7a828a" stroke-width="1.3" d="M5.8 12.7h4.4M6.6 14.5h2.8"/>',
  config:'<path fill="#8a949c" stroke="#4c565e" stroke-width=".8" d="M13.9 3.4a3.5 3.5 0 0 1-4.5 4.4l-5.2 6-2-2 5.9-5.2a3.5 3.5 0 0 1 4.5-4.5l-2 2 .5 1.5 1.4.4z"/>',
  devices:'<path fill="currentColor" d="M8 5.4 5.6 14h4.8z"/><path fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" d="M4.4 6.8a4 4 0 0 1 0-5M11.6 6.8a4 4 0 0 0 0-5"/><circle cx="8" cy="4" r="1.5" fill="#d8452f"/>',
  gear:'<path fill="#e8edf0" d="M7 1.6h2l.4 1.7 1.5.6 1.5-.9 1.4 1.4-.9 1.5.6 1.5 1.7.4v2l-1.7.4-.6 1.5.9 1.5-1.4 1.4-1.5-.9-1.5.6L9 15.8H7l-.4-1.5-1.5-.6-1.5.9-1.4-1.4.9-1.5-.6-1.5L.8 9.8v-2l1.7-.4.6-1.5-.9-1.5 1.4-1.4 1.5.9 1.5-.6z" transform="translate(0 -.8)"/><circle cx="8" cy="8" r="2.2" fill="#d2342a"/>',
  command:'<path fill="#6d7a84" d="M7 1.6h2l.4 1.7 1.5.6 1.5-.9 1.4 1.4-.9 1.5.6 1.5 1.7.4v2l-1.7.4-.6 1.5.9 1.5-1.4 1.4-1.5-.9-1.5.6L9 15.8H7l-.4-1.5-1.5-.6-1.5.9-1.4-1.4.9-1.5-.6-1.5L.8 9.8v-2l1.7-.4.6-1.5-.9-1.5 1.4-1.4 1.5.9 1.5-.6z" transform="translate(0 -.8)"/><circle cx="8" cy="8" r="2.2" fill="#d2342a"/>',
  bubble:'<path fill="#fff" stroke="#5e666e" stroke-linejoin="round" d="M2 3.4q0-1.2 1.2-1.2h9.6Q14 2.2 14 3.4v5.8q0 1.2-1.2 1.2H8.4l-2.6 3v-3H3.2Q2 10.4 2 9.2z"/>',
  warn:'<path fill="#ffc62b" stroke="#9a6a00" stroke-width=".9" stroke-linejoin="round" d="M8 1.8 15 14H1z"/><path stroke="#3d2c00" stroke-width="1.7" d="M8 5.8v4.2M8 11.2v1.6"/>',
  ok:'<path fill="#2f9440" stroke="#1c6a2c" stroke-width=".8" d="M8 1.2 14 3v4.6q0 4.6-6 7.2-6-2.6-6-7.2V3z"/><path fill="none" stroke="#fff" stroke-width="1.7" d="m5 7.6 2.2 2.4L11.2 5"/>',
  bad:'<path fill="#d2342a" stroke="#8c1a12" stroke-width=".8" d="M8 1.2 14 3v4.6q0 4.6-6 7.2-6-2.6-6-7.2V3z"/><path stroke="#fff" stroke-width="1.8" d="M8 4.2v4.6M8 10.2v1.8"/>',
  terminal:'<rect x="1.2" y="2.4" width="13.6" height="11.2" rx="1" fill="#1d2a24" stroke="#5e6b64"/><path fill="none" stroke="#7fe08c" stroke-width="1.3" d="m3.6 5.4 2.2 2-2.2 2M7.4 10.2h4"/>',
  io:'<rect x="5.6" y="2.8" width="4.8" height="10.4" rx=".8" fill="#dfe7ec" stroke="#5e7d92"/><path fill="none" stroke="#2f9440" stroke-width="1.5" d="M.8 6h4M3.2 4.2 5 6 3.2 7.8"/><path fill="none" stroke="#d8522c" stroke-width="1.5" d="M10.8 10h3.8M13 8.2l1.8 1.8L13 11.8"/>',
  examples:'<path fill="#f3d27a" stroke="#a97b12" stroke-width=".9" stroke-linejoin="round" d="M1.6 4h4.6l1.4 1.6h6.8v7.6H1.6z"/><path stroke="#a97b12" d="M4 8.4h1.4M6.6 8.4h5M4 10.6h1.4M6.6 10.6h4"/>',
  help:'<circle cx="8" cy="8" r="6.6" fill="#3f5563"/><path fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" d="M5.9 6.2C5.9 4.8 6.8 4.2 8 4.2s2.1.7 2.1 1.9C10.1 7.5 8 7.6 8 9.3M8 11.6v.1"/>'
 };
 const svg=(n,cls='')=>`<svg viewBox="0 0 16 16" class="pic${cls?' '+cls:''}" aria-hidden="true" focusable="false">${A[n]}</svg>`;
 const pic=(n,cls)=>{const t=document.createElement('template');t.innerHTML=svg(n,cls);return t.content.firstChild;};
 return {A,svg,pic};
})();
