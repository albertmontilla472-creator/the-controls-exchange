// Icons of the IRM simulator, drawn for The Controls Exchange. Each entry is a list of paths on a 16 x 16 grid: "f" fills, "s" strokes.
// The objects of the Nav tree name a color of irm-sim.css as well. Toolbar icons stay gray, like in the tool.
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
  jar:[['f','M5.4 1.4h5.2v2H5.4zM4 4.4h8v8.2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z','teal']],
  station:[['f','M2 3h12v8H2zM6 12h4v2H6z','blue'],['w','M4 5h8v4H4z']],
  network:[['s','M8 5v3M3.6 11V8h8.8v3','steel'],['f','M6 1.6h4v3.6H6zM1.6 10.8h4v3.6h-4zM10.4 10.8h4v3.6h-4z','blue']],
  device:[['f','M1 5h14v6H1z','steel'],['w','M3.4 8h.1M6 8h6.4']],
  program:[['s','M5.6 2h4.8v4H5.6zM1.8 9.4h4.8v4.2H1.8zM9.4 9.4h4.8v4.2H9.4zM8 6v1.8M4.2 9.4V7.8h7.6v1.6','blue']],
  folder:[['s','M2.4 1.8h7.2v3.6M2.4 1.8v12h4','blue'],['s','M7 7h3.6v3.4H7zM10.6 9.6h3.2V13h-3.2zM8.8 10.4v3h1.8','orange']],
  check:[['s2','M2.4 8.6 6 12.4 13.6 3.4']],
  category:[['s2','M8 13.6A5.6 5.6 0 1 1 8 2.4a5.6 5.6 0 0 1 0 11.2z','gold'],['f','M4.8 5.8h2.6l.8 1h3v3.6H4.8z','gold']],
  text:[['f','M7 2h2.2L13 14h-2.4l-.8-2.6H5.6L4.4 14H2zM6.2 9.4h3.2L8.2 4.8z','blue']],
  bell:[['f','M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1z','gold'],['h','M8 3.6c1.9 0 3 1.4 3 3.2v2.4l1 1.4H4l1-1.4V6.8c0-1.8 1.1-3.2 3-3.2zM7 11.6h2v1.2H7z']],
  points:[['f','M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1z','green'],['h','M5.6 4.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM10.4 4.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM5.6 9a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM10.4 9a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z']],
  virtual:[['f','M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1z','violet'],['h','M4.8 12V7.4a3.2 3.2 0 0 1 6.4 0V12l-1.6-1.2L8 12l-1.6-1.2z']],
  calendar:[['f','M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1z','red'],['h','M4 4.6h8v1.6H4zM4 7h2v1.8H4zM7 7h2v1.8H7zM10 7h2v1.8h-2zM4 9.8h2v1.8H4zM7 9.8h2v1.8H7zM10 9.8h2v1.8h-2z']],
  trend:[['f','M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1z','orange'],['h','M3.8 11.4 7 5l2 3 1.2-1.4 2 4.8z']],
  wheel:[['s2','M8 14A6 6 0 1 1 8 2a6 6 0 0 1 0 12z','blue'],['f','M7 2h2v12H7zM2 7h12v2H2z','blue']],
  cube:[['f','M5.6 5.2H14V14H5.6z','teal'],['s','M5.6 5.2 2 2.4h8.2L14 5.2M2 2.4v8.2L5.6 14','teal']],
  rules:[['f','M1.4 3h4l1.2 1.4h5.6v2H6v6.4H1.4z','gold'],['s','M7.6 7.6h3v2.6h-3zM10.6 11h3v2.6h-3zM9 10.2v2.2h1.6','blue']],
  config:[['f','M1.6 2.4h12.8v3H1.6zM1.6 6.6h12.8v3H1.6zM1.6 10.8h12.8v3H1.6z','steel']],
  drivers:[['s','M2 8h3M11 8h3M8 2v3M8 11v3','steel'],['f','M5 5h6v6H5z','green']],
  pfolder:[['f','M1.4 3h13.2v10.4H1.4z','green'],['h','M5 5h2v2H5zM9 5h2v2H9zM5 9h2v2H5zM9 9h2v2H9z']],
  manager:[['s2','M2.4 8.6 6 12.4 13.6 3.4','green']],
  gear:[['s2','M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z'],['s2','M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6 5 5M11 11l1.4 1.4M12.4 3.6 11 5M5 11l-1.4 1.4']],
  discover:[['f','M2.6 4.4 4 2.4h2l.8 2h2.4l.8-2h2l1.4 2 1 5.2a3.1 3.1 0 1 1-6.1 1.2H7.7A3.1 3.1 0 1 1 1.6 9.6z']],
  local:[['f','M2 6h12v7.4H2zM5.2 2.4h5.6v2.8H5.2z','steel'],['w','M4.2 9.6h7.6']],
  comm:[['f','M3 1.8h10v3.4H3zM3 6.2h10v3.4H3z','steel'],['s','M8 9.6v3M2.4 13.4h11.2','blue'],['w','M5 3.5h.1M5 7.9h.1']],
  monitor:[['s2','M2 2.8h12v8H2z','blue'],['f','M5 12.8h6v1.5H5z','blue']],
  wrench:[['f','M10.9 1.8a3.9 3.9 0 0 0-4.6 5L1.9 11.2a1.9 1.9 0 0 0 2.7 2.7L9 9.5a3.9 3.9 0 0 0 5-4.6l-2.4 2.3-2.2-.6-.6-2.2z','orange']],
  setup:[['s2','M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z','violet'],['s2','M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6 5 5M11 11l1.4 1.4M12.4 3.6 11 5M5 11l-1.4 1.4','violet']],
  apps:[['f','M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1z','blue'],['h','M4.8 4.8h2.6v2.6H4.8zM8.6 4.8h2.6v2.6H8.6zM4.8 8.6h2.6v2.6H4.8zM8.6 8.6h2.6v2.6H8.6z']],
  files:[['f','M1.4 3h4.6l1.3 1.6h7.3V13H1.4z','gold']],
  tag:[['f','M1.8 1.8h6L14 8l-6 6-6.2-6.2z'],['h','M4.8 3.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z']],
  stop:[['f','M3.6 3.6h8.8v8.8H3.6z']],
  plus:[['s','M8 14.2A6.2 6.2 0 1 1 8 1.8a6.2 6.2 0 0 1 0 12.4zM8 4.8v6.4M4.8 8h6.4']],
  match:[['s2','M1.8 3.8h2.4c2.2 0 2 4.2 4.4 4.2h4.2M1.8 12.2h2.4c2.2 0 2-4.2 4.4-4.2M10.4 5.2 13.4 8l-3 2.8']],
  newfolder:[['f','M1.4 3h4.4l1.3 1.6h7.5V13H1.4z'],['w','M8 6.4v4.4M5.8 8.6h4.4']],
  refresh:[['s2','M13.2 6.4A5.6 5.6 0 0 0 3 5.4M2.8 9.6A5.6 5.6 0 0 0 13 10.6'],['f','M1.8 2.2v4.4h4.4zM14.2 13.8V9.4H9.8z']],
  onboard:[['f','M5.6 5.2H14V14H5.6z','teal'],['s','M5.6 5.2 2 2.4h8.2L14 5.2M2 2.4v8.2L5.6 14','teal'],['h','M7.4 7.2h1.6v1.6H7.4zM10.6 7.2h1.6v1.6h-1.6zM7.4 10.4h1.6V12H7.4zM10.6 10.4h1.6V12h-1.6z']],
  tool:[['f','M2 2.6h12v8.4H2z'],['h','M3.6 4.2h3.6v5.2H3.6zM8.6 4.2h3.8v1.4H8.6zM8.6 6.6h3.8V8H8.6z'],['f','M5 12.4h6v1.4H5z']],
 };
 // Glyphs inside the dark square of a function block.
 const glyph={
  select:'M2 4h4l4 4h4M2 12h4M6 12l4-4',compare:'M7 3 2.6 8 7 13M9 3l4.4 5L9 13',timer:'M8 14A5.6 5.6 0 1 1 8 2.8 5.6 5.6 0 0 1 8 14zM8 5v3.6l2.4 1.4',
  graph:'M2.4 2v11.6H14M4.6 11 8 7l2.4 1.6L13.6 4',list:'M3 4h10M3 8h10M3 12h10',flip:'M3 3h10v10H3zM5.6 6h.1M5.6 10h.1M10.4 6h.1',limit:'M2 12h3.4L10.6 4H14M2 4h3M11 12h3',stage:'M2 4.4h4v7.2h4.4M2 11.6h4M10.4 8H14M10.4 4.4v7.2',reset:'M2 5h5l6 7M2 12h2',
  pass:'M2 8h11M9.4 4.4 13 8l-3.6 3.6',err:'M8 3v6M8 12v.2',gear:'M8 10.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2zM8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M12.2 3.8l-1.4 1.4M5.2 10.8l-1.4 1.4',
  drop:'M8 2.4c2.6 3.4 3.8 5.2 3.8 7.2a3.8 3.8 0 0 1-7.6 0c0-2 1.2-3.8 3.8-7.2z',edge:'M2 12h5V4h7',wave:'M2 10c2-6 4-6 6-2s4 4 6-2',folder:'M3 3h6v3M3 3v10h3.4M7 7.4h3v3H7zM10 9.6h3V13h-3z',text:'M4 4h8M8 4v9'};
 const letters={N:'N',B:'B',E:'E','+':'+','-':'−','/':'÷','=':'=','!':'!','>':'>','>=':'≥','<':'<','<=':'≤','x':'×','&':'&','or':'≥1',fx:'f',pow:'xⁿ',neg:'±'};
 const make=(tag,attrs)=>{const e=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
 function icon(name,extra=''){
  const svg=make('svg',{viewBox:'0 0 16 16',class:('ic '+extra).trim(),'aria-hidden':'true',focusable:'false'});
  for(const [mode,d,color]of art[name]||[])svg.append(make('path',{d,class:'p-'+mode+(color?' k-'+color:'')}));
  return svg;
 }
 function badge(kind,extra=''){
  const svg=make('svg',{viewBox:'0 0 18 18',class:('bd '+extra+' bd-'+(/^[NBE]$/.test(kind)?kind:'f')).trim(),'aria-hidden':'true',focusable:'false'});
  // The Pid family has its own picture in the tool: a pole with a knob and three bars.
  if(kind==='loop'){svg.setAttribute('class','bd bd-plain '+extra);svg.append(make('path',{d:'M4.6 1.6a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8zM3.6 7h2v9.4h-2zM9 2h7.4v3H9zM9 7.4h7.4v3H9zM9 12.8h7.4v3H9z'}));return svg;}
  svg.append(make('rect',{width:18,height:18,rx:1.5}));
  if(glyph[kind])svg.append(make('path',{d:glyph[kind],transform:'translate(1 1)'}));
  else{const t=make('text',{x:9,y:13.4,'text-anchor':'middle'});t.textContent=letters[kind]||kind;if(t.textContent.length>1)t.setAttribute('class','two');svg.append(t);}
  return svg;
 }
 function warn(kind,extra=''){
  const svg=make('svg',{viewBox:'0 0 18 18',class:('bd bd-'+kind+' '+extra).trim(),'aria-hidden':'true',focusable:'false'});
  svg.append(make('path',{d:'M9 1.6 17 16H1z',class:'tri'}),make('path',{d:'M9 6.4v4.4M9 13.2v.4',class:'bang'}));return svg;
 }
 return {make,icon,badge,warn,art,NS};
})();
