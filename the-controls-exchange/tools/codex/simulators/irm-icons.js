// Icons of the IRM simulator, drawn for The Controls Exchange. Each entry is a list of paths on a 16 x 16 grid: "f" fills, "s" strokes.
const SimIcons=(()=>{
 const NS='http://www.w3.org/2000/svg';
 const art={
  back:[['f','M11 3v10L4.5 8z']],forward:[['f','M5 3v10l6.5-5z']],
  up:[['f','M1.5 4.5h4l1.3 1.6h7.7v7.4h-13z'],['w','M8 8v4M6.2 9.6 8 7.8l1.8 1.8']],
  panes:[['s','M2 3.2h12v9.6H2z'],['f','M2 3.2h4.6v9.6H2z']],
  home:[['f','M8 2 1.6 7.8h1.7v6h3.5V10h2.4v3.8h3.5v-6h1.7z']],
  fresh:[['s','M3 1.8h6.2L13 5.4v8.8H3z'],['s','M9 2v3.6h3.8']],
  open:[['f','M1.4 3.2h4.4l1.3 1.6h5.5v1.6H4.2l-1.6 5.2h-1.2zM4.9 7.4h10L12.8 13H3.2z']],
  save:[['f','M2 2h10l2 2v10H2z'],['w','M5 2.6h5.4v3.6H5zM4.6 13.4V9h6.8v4.4']],
  cut:[['s','M4.2 2 10 10.4M11.8 2 6 10.4'],['s','M4.6 14a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8zM11.4 14a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8z']],
  copy:[['s','M2.4 2.4h7.2v8H2.4z'],['fs','M6.4 5.6h7.2v8H6.4z']],
  paste:[['s','M3 3h10v11H3z'],['f','M5.4 1.4h5.2V4.6H5.4z']],
  duplicate:[['s','M2.4 2.4h7.2v8H2.4z'],['fs','M6.4 5.6h7.2v8H6.4z'],['s','M10 7.6v4M8 9.6h4']],
  delete:[['s2','M3.4 3.4l9.2 9.2M12.6 3.4l-9.2 9.2']],
  undo:[['s2','M3 6.4h6.4a3.6 3.6 0 0 1 0 7.2H7'],['f','M6.4 2.4v8L1.4 6.4z']],
  redo:[['s2','M13 6.4H6.6a3.6 3.6 0 0 0 0 7.2H9'],['f','M9.6 2.4v8l5-4z']],
  zoomin:[['s','M6.8 11.6a4.8 4.8 0 1 1 0-9.6 4.8 4.8 0 0 1 0 9.6z'],['s2','M10.4 10.4 14.2 14.2'],['s','M6.8 4.6v4.4M4.6 6.8H9']],
  zoomout:[['s','M6.8 11.6a4.8 4.8 0 1 1 0-9.6 4.8 4.8 0 0 1 0 9.6z'],['s2','M10.4 10.4 14.2 14.2'],['s','M4.6 6.8H9']],
  zoom:[['s','M6.8 11.6a4.8 4.8 0 1 1 0-9.6 4.8 4.8 0 0 1 0 9.6z'],['s2','M10.4 10.4 14.2 14.2']],
  unlink:[['s','M1.6 11h3.2V5h2.6M14.4 5h-3.2v6H8.6'],['s2','M5.6 2.2l4.8 11.6']],
  overview:[['s','M1.8 2.6h12.4v10.8H1.8z'],['f','M8.4 3.8H13v4.4H8.4z']],
  teach:[['s','M3 9.4h10v4.2H3z'],['f','M8 9 4.4 5h2.4V1.6h2.4V5h2.4z'],['s','M5 11.6h.1M7.2 11.6h3.8']],
  learn:[['s','M3 9.4h10v4.2H3z'],['f','M8 1 4.4 5h2.4v3.2h2.4V5h2.4z'],['s','M5 11.6h.1M7.2 11.6h3.8']],
  run:[['f','M4.4 2.6v10.8L13 8z']],pause:[['f','M4 2.8h3v10.4H4zM9 2.8h3v10.4H9z']],
  help:[['s','M8 14.2A6.2 6.2 0 1 1 8 1.8a6.2 6.2 0 0 1 0 12.4z'],['s','M6 6.4C6 5 6.8 4.4 8 4.4s2.1.7 2.1 1.8C10.1 7.6 8 7.7 8 9.4M8 11.4v.2']],
  close:[['s','M2.4 2.4h11.2v11.2H2.4z'],['s2','M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2']],
  pencil:[['f','M2 14l.8-3.4L10.6 2.8l2.6 2.6L5.4 13.2z']],
  search:[['s2','M6.8 11.2a4.4 4.4 0 1 1 0-8.8 4.4 4.4 0 0 1 0 8.8zM10.2 10.2 14 14']],
  jar:[['f','M5.4 1.4h5.2v2H5.4zM4 4.4h8v8.2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z']],
  station:[['f','M2 3h12v8H2zM6 12h4v2H6z'],['w','M4 5h8v4H4z']],
  network:[['s','M8 5v3M3.6 11V8h8.8v3'],['f','M6 1.6h4v3.6H6zM1.6 10.8h4v3.6h-4zM10.4 10.8h4v3.6h-4z']],
  device:[['f','M1 5h14v6H1z'],['w','M3.4 8h.1M6 8h6.4']],
  program:[['s','M5.6 2h4.8v4H5.6zM1.8 9.4h4.8v4.2H1.8zM9.4 9.4h4.8v4.2H9.4zM8 6v1.8M4.2 9.4V7.8h7.6v1.6']],
  folder:[['s','M2.4 1.8h7.2v3.6M2.4 1.8v12h4'],['s','M7 7h3.6v3.4H7zM10.6 9.6h3.2V13h-3.2zM8.8 10.4v3h1.8']],
  check:[['s2','M2.4 8.6 6 12.4 13.6 3.4']],
  category:[['s2','M8 13.6A5.6 5.6 0 1 1 8 2.4a5.6 5.6 0 0 1 0 11.2z'],['f','M4.8 5.8h2.6l.8 1h3v3.6H4.8z']],
  text:[['f','M7 2h2.2L13 14h-2.4l-.8-2.6H5.6L4.4 14H2zM6.2 9.4h3.2L8.2 4.8z']],
  sun:[['s','M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM8 1v1.8M8 13.2V15M1 8h1.8M13.2 8H15M3 3l1.3 1.3M11.7 11.7 13 13M13 3l-1.3 1.3M4.3 11.7 3 13']],
  moon:[['f','M13.4 9.8A6 6 0 0 1 6.2 2.6 6 6 0 1 0 13.4 9.8z']]
 };
 // Glyphs inside the dark square of a function block.
 const glyph={
  select:'M2 4h4l4 4h4M2 12h4M6 12l4-4',compare:'M7 3 2.6 8 7 13M9 3l4.4 5L9 13',timer:'M8 14A5.6 5.6 0 1 1 8 2.8 5.6 5.6 0 0 1 8 14zM8 5v3.6l2.4 1.4',loop:'M2 12h2.4C7 12 6 4.6 9 4.6S11.4 8 14 8',
  graph:'M2.4 2v11.6H14M4.6 11 8 7l2.4 1.6L13.6 4',list:'M3 4h10M3 8h10M3 12h10',flip:'M3 3h10v10H3zM5.6 6h.1M5.6 10h.1M10.4 6h.1',limit:'M2 12h3.4L10.6 4H14M2 4h3M11 12h3',reset:'M2 5h5l6 7M2 12h2',
  pass:'M2 8h11M9.4 4.4 13 8l-3.6 3.6',err:'M8 3v6M8 12v.2',gear:'M8 10.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2zM8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M12.2 3.8l-1.4 1.4M5.2 10.8l-1.4 1.4',
  drop:'M8 2.4c2.6 3.4 3.8 5.2 3.8 7.2a3.8 3.8 0 0 1-7.6 0c0-2 1.2-3.8 3.8-7.2z',edge:'M2 12h5V4h7',wave:'M2 10c2-6 4-6 6-2s4 4 6-2',folder:'M3 3h6v3M3 3v10h3.4M7 7.4h3v3H7zM10 9.6h3V13h-3z',text:'M4 4h8M8 4v9'};
 const letters={N:'N',B:'B',E:'E','+':'+','-':'−','/':'÷','=':'=','!':'!','>':'>','>=':'≥','<':'<','<=':'≤','x':'×','&':'&','or':'≥1',fx:'f',pow:'xⁿ',neg:'±'};
 const make=(tag,attrs)=>{const e=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
 function icon(name,extra=''){
  const svg=make('svg',{viewBox:'0 0 16 16',class:('ic '+extra).trim(),'aria-hidden':'true',focusable:'false'});
  for(const [mode,d]of art[name]||[])svg.append(make('path',{d,class:'p-'+mode}));
  return svg;
 }
 function badge(kind,extra=''){
  const svg=make('svg',{viewBox:'0 0 18 18',class:('bd '+extra+' bd-'+(/^[NBE]$/.test(kind)?kind:'f')).trim(),'aria-hidden':'true',focusable:'false'});
  svg.append(make('rect',{width:18,height:18,rx:1.5}));
  if(glyph[kind])svg.append(make('path',{d:glyph[kind],transform:'translate(1 1)'}));
  else{const t=make('text',{x:9,y:13.4,'text-anchor':'middle'});t.textContent=letters[kind]||kind;if(t.textContent.length>1)t.setAttribute('class','two');svg.append(t);}
  return svg;
 }
 function warn(kind,extra=''){
  const svg=make('svg',{viewBox:'0 0 18 18',class:('bd bd-'+kind+' '+extra).trim(),'aria-hidden':'true',focusable:'false'});
  svg.append(make('path',{d:'M9 1.6 17 16H1z',class:'tri'}),make('path',{d:'M9 6.4v4.4M9 13.2v.4',class:'bang'}));return svg;
 }
 return {make,icon,badge,warn,NS};
})();
