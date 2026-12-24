'use strict';
// One local icon vocabulary for extension pages and the isolated in-page canvas.
globalThis.PlayWallUI=(()=>{
 const paths={
  plus:'M5 12h14M12 5v14', close:'M6 6l12 12M18 6 6 18',
  play:'M6 4.8Q6 3 7.6 4L20 11q1.7 1 0 2L7.6 20Q6 21 6 19.2Z',
  pause:'M6 5h3v14H6zM15 5h3v14h-3z',
  grid:'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z',
  arrange:'M9 3H4a1 1 0 0 0-1 1v5m0 6v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5M15 3h5a1 1 0 0 1 1 1v5M12 7l1.5 3.5L17 12l-3.5 1.5L12 17l-1.5-3.5L7 12l3.5-1.5Z',
  relative:'M3 5h8v6H3zM14 5h7v6h-7zM7 14h10v6H7z',
  wide:'M2 6h20v12H2z',portrait:'M7 2h10v20H7z',square:'M4 4h16v16H4z',
  full:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  exit:'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5',
  fit:'M3 5h18v14H3zM7 12h10M9 10l-2 2 2 2m6-4 2 2-2 2',
  crop:'M6 2v16h16M2 6h16v16',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  back:'M3.2 9A9 9 0 1 1 4 17M3.2 4v5h5',
  forward:'M20.8 9A9 9 0 1 0 20 17m.8-13v5h-5',
  down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',
  more:'M5 12h.01M12 12h.01M19 12h.01',
  status:'M2 12h5l3-8 4 16 3-8h5',
  check:'M4.5 12l5 5 10-10',reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
  settings:'M10 2h4l.8 2.8 2 .9 2.7-.9 2 3.5-2 2v3.4l2 2-2 3.5-2.7-.9-2 .9L14 22h-4l-.8-2.8-2-.9-2.7.9-2-3.5 2-2v-3.4l-2-2 2-3.5 2.7.9 2-.9zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  external:'M14 3h7v7m0-7L11 13M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
  pin:'M6 4h12l-2 3v4l3 4H5l3-4V7zM12 15v6',
  keys:'M2 5h20v14H2zM6 9h.3m3.7 0h.3m3.7 0h.3m3.7 0h.3M6 12h.3m3.7 0h.3m3.7 0h.3m3.7 0h.3M8 15h8',
  dock:'M3 4h18v16H3zM7 15h10M18 8h.1',
  list:'M3 6h12M3 12h9M3 18h9M16 11l6 4-6 4z',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
  arrow:'M4 12h16m-6-6 6 6-6 6'
 };
 function icon(name){
  const make=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
  const svg=make('svg'),path=make('path');
  for(const [key,value] of Object.entries({viewBox:'0 0 24 24',width:18,height:18,'aria-hidden':true,
   fill:['play','pause'].includes(name)?'currentColor':'none',stroke:'currentColor',
   'stroke-width':name==='more'?3.6:1.75,'stroke-linejoin':'round','stroke-linecap':'round'}))svg.setAttribute(key,value);
  path.setAttribute('d',paths[name]);svg.append(path);
  return svg;
 }
 function decorate(scope){
  for(const el of scope.querySelectorAll('[data-icon]'))el.prepend(icon(el.dataset.icon));
 }
 function preset(n,mode,aspect){
  if(!n)return [];
  if(mode!=='relative'){
   const ratio={wide:16/9,portrait:9/16,square:1}[mode];
   let cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),w=100/cols,h=100/rows;
   if(ratio){
    // Fit equal, exact-aspect cells, maximizing the area of each one.
    let largest=0;
    for(let c=1;c<=n;c++){
     const r=Math.ceil(n/c),width=Math.min(100/c,100/r*ratio/aspect);
     if(width>largest){largest=w=width;h=w*aspect/ratio;cols=c;rows=r}
    }
   }
   return Array.from({length:n},(_,i)=>{
    const row=Math.floor(i/cols),count=ratio?Math.min(cols,n-row*cols):cols;
    return {x:(100-count*w)/2+i%cols*w,y:(100-rows*h)/2+row*h,w,h};
   });
  }
  if(n===1)return [{x:0,y:0,w:100,h:100}];
  if(n===2)return [{x:0,y:0,w:50,h:100},{x:50,y:0,w:50,h:100}];
  if(n===3)return [{x:0,y:0,w:50,h:50},{x:50,y:0,w:50,h:50},{x:25,y:50,w:50,h:50}];
  if(n===4)return [0,1,2,3].map(i=>({x:i%2*50,y:Math.floor(i/2)*50,w:50,h:50}));
  if(n===5)return [0,1,2,3,4].map(i=>i<3?({x:i*100/3,y:0,w:100/3,h:50}):({x:(i-3)*50,y:50,w:50,h:50}));
  const a=[];for(let i=0;i<n;i++)a.push({x:i%3*100/3,y:Math.floor(i/3)*50,w:100/3,h:50});return a;
 };
 return {icon,decorate,preset};
})();
