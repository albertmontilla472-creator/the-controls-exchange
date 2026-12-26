// Icons of the EBO simulator, drawn for this site on a 16 x 16 grid. f = fill, s = line, then a color name from ebo-sim.css and the path.
const EboIcons=(()=>{
 const A={
  server:'f blue M2 2.5h12v7H2z|f sky M3.5 4h9v4h-9z|f steel M1 11h14v2.5H1z|f green M11.5 11.7h2v1.1h-2z',
  system:'f green M1.5 1.5h13v13h-13z|s paper M8 4.2v1.5M8 10.3v1.5M4.2 8h1.5M10.3 8h1.5M5.3 5.3l1 1M9.7 9.7l1 1M10.7 5.3l-1 1M6.3 9.7l-1 1|s paper M8 6.1a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8z',
  tasks:'f paper M2.5 1.5h11v13h-11z|s steel M2.5 1.5h11v13h-11z|s green M4.3 4.5l1 1 1.6-1.8M4.3 8.3l1 1L6.9 7.5M4.3 12l1 1 1.6-1.8|s steel M8.6 4.8h3.3M8.6 8.5h3.3M8.6 12.2h3.3',
  task:'f paper M8 1.6a6.4 6.4 0 1 1 0 12.8A6.4 6.4 0 0 1 8 1.6z|s blue M8 1.6a6.4 6.4 0 1 1 0 12.8A6.4 6.4 0 0 1 8 1.6z|s orange M8 4.4V8l2.6 1.6',
  iobus:'s steel M8 5.5v3M3.5 10.5v-2h9v2|f blue M5.6 1.5h4.8v4H5.6z|f green M1.2 10.5h4.6v4H1.2z|f orange M10.2 10.5h4.6v4h-4.6z',
  module:'f steel M1.5 3h13v10h-13z|f paper M3 6h10v4H3z|f green M3 4.1h1.4v1H3zM5.2 4.1h1.4v1H5.2z|f orange M7.4 4.1h1.4v1H7.4z|s steel M4.5 11v1M6.8 11v1M9.1 11v1M11.4 11v1',
  folder:'f gold M1 3.5h5l1.4 1.6H15v8.4H1z|f yellow M1 6.4h14v7.1H1z',
  fb:'f orange M1 2h5v4H1zM1 10h5v4H1z|f red M10 6h5v4h-5z|s orange M6 4h2v3.2h2M6 12h2V8.8h2',
  script:'f paper M3 1.5h8l2.5 2.5v10.5H3z|s blue M3 1.5h8l2.5 2.5v10.5H3z|s blue M5.2 5.4h4M5.2 7.8h6M7 10.2h4M7 12.4h3',
  func:'f paper M3 1.5h8l2.5 2.5v10.5H3z|s violet M3 1.5h8l2.5 2.5v10.5H3z|s violet M10.4 4.8c-1.7-.4-2.3.4-2.5 1.9l-.8 4c-.2 1.3-.7 1.9-1.9 1.7M6.2 7.9h3.6',
  analog:'f green M1.5 1.5h13v13h-13z|s paper M3.4 10.6c1.7 0 1.7-5 3.6-5s1.8 5 3.5 5 1.4-2.6 2.2-3.6',
  digital:'f green M1.5 1.5h13v13h-13z|s paper M3.2 10.8h2.6V5.2h4.2v5.6h2.8',
  multi:'f green M1.5 1.5h13v13h-13z|s paper M3.4 11.3h2.4V8.9h2.4V6.6h2.4V4.4h2',
  schedule:'f paper M1.8 2.8h12.4v11.4H1.8z|f green M1.8 2.8h12.4v3H1.8z|s green M1.8 2.8h12.4v11.4H1.8z|s steel M4.6 1.4v2.6M11.4 1.4v2.6|f orange M4 7.6h3v2H4zM8.4 10.4h3.4v2H8.4z',
  ti:'f red M8 9.3a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z|f red M7.1 5h1.8v6H7.1z|s steel M6.2 9.4V3a1.8 1.8 0 0 1 3.6 0v6.4|s steel M11.5 3.4h2.2M11.5 5.8h2.2M11.5 8.2h2.2',
  vi:'f blue M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z|s paper M5 5.4l3 5.6 3-5.6',ci:'f blue M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z|s paper M5.2 11 8 4.8l2.8 6.2M6.2 9h3.6',
  ri:'f blue M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z|s paper M3.4 8.6h1.2l1-2.4 1.6 4 1.6-4 1.6 4 .9-1.6h1.4',
  di:'f sky M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z|s ink M3.6 9.4h2.2l4-3.4M10.2 9.4h2.2',cnt:'f sky M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z|s ink M3.8 10V6h2v4h2V6h2v4h2V6',
  vo:'f orange M1.8 1.8h12.4v12.4H1.8z|s paper M4.6 5l3.4 6 3.4-6',co:'f orange M1.8 1.8h12.4v12.4H1.8z|s paper M5 11.4 8 4.4l3 7M6 9.2h4',do:'f orange M1.8 1.8h12.4v12.4H1.8z|s paper M3.4 9.6h2.4l4-3.6M10.2 9.6h2.4',
  new:'s green M8 3v10M3 8h10',open:'f gold M1 3.5h5l1.4 1.6H13v2H4L2 13.5H1z|f yellow M4.2 7.4H15l-2 6.1H2.2z',save:'f blue M1.5 1.5h11l2 2v11h-13z|f paper M4 1.5h7v4.5H4zM3.6 8.5h8.8v6H3.6z|f blue M8.6 2.4h1.6v2.7H8.6z',
  print:'f steel M1.5 6h13v6h-13z|f paper M4 1.5h8V6H4zM4 9.5h8v5H4z|s steel M4 1.5h8V6M4 14.5v-5h8v5z',cut:'s steel M5.2 9.6 11.6 1.8M10.8 9.6 4.4 1.8|s red M4 9.6a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM12 9.6a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z',
  copy:'f paper M1.8 1.8h8v9.6h-8z|s blue M1.8 1.8h8v9.6h-8z|f paper M6 5h8.2v9.4H6z|s blue M6 5h8.2v9.4H6zM8 8h4.2M8 10.6h4.2',paste:'f gold M2.4 2.6h9v11.6h-9z|f steel M5 1.4h3.8v2.6H5z|f paper M6.4 6.4h7.4v8.2H6.4z|s blue M6.4 6.4h7.4v8.2H6.4zM8.2 9.2h3.8M8.2 11.6h3.8',
  delete:'s red M3.2 3.2l9.6 9.6M12.8 3.2l-9.6 9.6',undo:'s blue M5.4 3 2 6.4l3.4 3.4M2.4 6.4h7a4 4 0 0 1 0 8H7',refresh:'s green M13.4 6.6A5.7 5.7 0 0 0 3 5.2M2.6 9.4A5.7 5.7 0 0 0 13 10.8|f green M2.2 1.8v4.4h4.2zM13.8 14.2V9.8H9.6z',
  help:'f blue M8 1.2a6.8 6.8 0 1 1 0 13.6A6.8 6.8 0 0 1 8 1.2z|s paper M6 6.2c0-2.6 4-2.4 4 0 0 1.6-2 1.6-2 3.2M8 11.6v.2',check:'f paper M1.8 1.8h12.4v12.4H1.8z|s steel M1.8 1.8h12.4v12.4H1.8z|s green M4 8.2l3 3L12.4 4.4',
  bug:'f green M8 4.6c2.4 0 3.6 1.8 3.6 4.6S10.4 14 8 14s-3.6-2-3.6-4.8S5.6 4.6 8 4.6z|s ink M5.6 4.2 4.4 2.4M10.4 4.2l1.2-1.8M4.4 7.6 1.6 6.6M4.4 10H1.4M4.8 12.4l-2.4 1.4M11.6 7.6l2.8-1M11.6 10h3M11.2 12.4l2.4 1.4|s paper M8 6v7',stopbug:'f red M3 3h10v10H3z',
  trace:'s blue M1.5 11.5c2 0 2-7 4-7s2 7 4 7 2-4 5-4|f orange M12.4 5.6h3v3h-3z',go:'f green M4 2.4 13 8l-9 5.6z',step:'s blue M2.4 5.6h6.4a3 3 0 0 1 0 6H7|f blue M9 8.6v6L5 11.6zM2 3.8h1.8v3.6H2z',
  alarm:'f gold M8 1.6c2.9 0 4.2 2 4.2 4.6 0 3 1 4 1.8 5H2c.8-1 1.8-2 1.8-5C3.8 3.6 5.1 1.6 8 1.6z|f red M6.2 12.2h3.6a1.8 1.8 0 0 1-3.6 0z',
  template:'f paper M1.8 1.8h9v12.4h-9z|s violet M1.8 1.8h9v12.4h-9zM4 5h4.6M4 7.6h4.6|f green M10.2 8.2h2.2v2h2v2.2h-2v2h-2.2v-2h-2v-2.2h2z',
  templates:'f gold M1 3.5h5l1.4 1.6H15v8.4H1z|f yellow M1 6.4h14v7.1H1z|f violet M5 8h6v1.3H5zM5 10.4h6v1.3H5z',
  raise:'s blue M8 13V4M4.2 7.8 8 4l3.8 3.8',
  filter:'f sky M1.8 2.5h12.4L9.6 8.2v5l-3.2-1.6V8.2z|s blue M1.8 2.5h12.4L9.6 8.2v5l-3.2-1.6V8.2z',
  down:'s blue M8 3v9M4.2 8.2 8 12l3.8-3.8',top:'s blue M3 2.5h10M8 14V5.5M4.2 9.2 8 5.4l3.8 3.8',bottom:'s blue M3 13.5h10M8 2v8.5M4.2 6.8 8 10.6l3.8-3.8',
  pause:'f blue M4 3h3v10H4zM9 3h3v10H9z',
  window:'f paper M1.5 2.5h9v7h-9z|s blue M1.5 2.5h9v7h-9zM1.5 4.4h9|f paper M5.5 6.5h9v7h-9z|s blue M5.5 6.5h9v7h-9zM5.5 8.4h9',options:'s steel M10.4 2.4a3.4 3.4 0 0 0-3 5L2.2 12.6l1.6 1.6L9 9a3.4 3.4 0 0 0 4.6-4L11.4 7 9.4 5z',bindings:'f paper M2 1.5h12v13H2z|s steel M2 1.5h12v13H2z|s green M4 4.6h3M4 7.6h3M4 10.6h3|f orange M9 3.6h3v2H9zM9 6.6h3v2H9zM9 9.6h3v2H9z',
  find:'s blue M6.8 2a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2z|s steel M10.2 10.2 14 14',bell:'f gold M8 1.6c2.8 0 4.2 2 4.2 4.6 0 3.2 1.6 3.6 1.6 5H2.2c0-1.4 1.6-1.8 1.6-5C3.8 3.6 5.2 1.6 8 1.6zM6.4 12.4h3.2a1.6 1.6 0 0 1-3.2 0z',bellred:'f red M8 1.6c2.8 0 4.2 2 4.2 4.6 0 3.2 1.6 3.6 1.6 5H2.2c0-1.4 1.6-1.8 1.6-5C3.8 3.6 5.2 1.6 8 1.6zM6.4 12.4h3.2a1.6 1.6 0 0 1-3.2 0z',bellgreen:'f green M8 1.6c2.8 0 4.2 2 4.2 4.6 0 3.2 1.6 3.6 1.6 5H2.2c0-1.4 1.6-1.8 1.6-5C3.8 3.6 5.2 1.6 8 1.6zM6.4 12.4h3.2a1.6 1.6 0 0 1-3.2 0z',
  back:'s white M9.6 3 4.6 8l5 5M4.8 8H13',forward:'s white M6.4 3l5 5-5 5M11.2 8H3',up:'s steel M2.5 13.5h11v-11M8 13V6M5 8.6 8 5.6l3 3',props:'s steel M3 3h10M3 8h10M3 13h10|f blue M5 1.4h2.4v3.2H5zM9.4 6.4h2.4v3.2H9.4zM4 11.4h2.4v3.2H4z',lock:'f steel M3.4 7h9.2v7.4H3.4z|s steel M5.4 7V4.6a2.6 2.6 0 0 1 5.2 0V7',ok:'f green M8 1.2a6.8 6.8 0 1 1 0 13.6A6.8 6.8 0 0 1 8 1.2z|s paper M4.8 8.2l2.4 2.4 4.2-5',force:'f gold M3.4 7h9.2v7.4H3.4z|s gold M5.4 7V4.6a2.6 2.6 0 0 1 5.2 0V7',
  binding:'s green M6.6 9.4 9.4 6.6M7.6 4.6l1.6-1.6a2.7 2.7 0 0 1 3.8 3.8l-1.6 1.6M8.4 11.4 6.8 13A2.7 2.7 0 0 1 3 9.2l1.6-1.6',var:'f blue M2 2h12v12H2z|s paper M5 5l3 6 3-6',pointer:'f ink M3.4 1.6 12.6 9H8.4l2 4.6-2 .8-2-4.6-3 2.6z',zoomin:'s steel M6.8 2a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zM10.2 10.2 14 14|s blue M6.8 4.6v4M4.8 6.6h4',zoomout:'s steel M6.8 2a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zM10.2 10.2 14 14|s blue M4.8 6.6h4',zoomfit:'s steel M2 5.4V2h3.4M10.6 2H14v3.4M14 10.6V14h-3.4M5.4 14H2v-3.4|s blue M5 5h6v6H5z',close:'s steel M4 4l8 8M12 4l-8 8',sun:'s ink M8 5.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6zM8 1.4v1.6M8 13v1.6M1.4 8H3M13 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1',file:'f paper M3 1.5h7l3 3v10H3z|s steel M3 1.5h7l3 3v10H3zM10 1.5v3h3',tree:'s steel M3 2v11h4M3 6h4|f green M7 4.4h6.6v3.2H7zM7 11.4h6.6v3.2H7z',page:'f paper M3 1.5h10v13H3z|s steel M3 1.5h10v13H3zM5.4 5h5.2M5.4 8h5.2M5.4 11h3'};
 const NS='http://www.w3.org/2000/svg';
 function icon(name,cls=''){
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('class','ic'+(cls?' '+cls:''));svg.setAttribute('aria-hidden','true');
  for(const part of (A[name]||A.page).split('|')){const [k,c,...d]=part.split(' '),p=document.createElementNS(NS,'path');p.setAttribute('class','i-'+k+' '+c);p.setAttribute('d',d.join(' '));svg.append(p);}
  return svg;
 }
 return {icon,has:n=>Object.hasOwn(A,n)};
})();
