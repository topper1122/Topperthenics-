/* the diary bird in training: moods rested, ready, pumped, champion, plain */
var BODY='<path d="M50 14q-3-6-8-8M50 14q2-7 8-9M50 14q8-3 14-1"/><path d="M20 58C18 32 34 14 51 15C70 16 82 34 80 58C78 78 66 88 50 88C34 88 22 78 20 58Z"/><path d="M23 62C22 40 34 20 52 19" stroke-width="1" opacity=".5"/>';
function sp(x,y,s){s=s||5;return'<path d="M'+x+' '+(y-s)+'v'+2*s+'M'+(x-s)+' '+y+'h'+2*s+'M'+(x-s*.6)+' '+(y-s*.6)+'l'+s*1.2+' '+s*1.2+'M'+(x+s*.6)+' '+(y-s*.6)+'l'+(-s*1.2)+' '+s*1.2+'" stroke-width="1.5"/>'}
function hnd(x,y){return'<circle cx="'+x+'" cy="'+y+'" r="3.2" fill="var(--bg)"/>'}
function bar(y){return'<path d="M2 '+y+'H98" stroke="var(--bg)" stroke-width="9"/><path d="M2 '+y+'H98" stroke-width="3.5"/><path d="M10 '+y+'h14M76 '+y+'h14" stroke="var(--acc)" stroke-width="3.5"/><path d="M2 '+y+'V'+(y+34)+'M98 '+y+'V'+(y+34)+'" stroke-width="2"/>'}
function para(x,y){return'<path d="M'+x+' '+y+'h24" stroke="var(--bg)" stroke-width="8"/><path d="M'+x+' '+y+'h24" stroke="var(--acc)" stroke-width="4"/><path d="M'+(x+3)+' '+(y+2)+'v8M'+(x+21)+' '+(y+2)+'v8" stroke-width="2.5"/>'}
function mascot(mood,w,cls){
 var eyes='<g class="eyes"><circle cx="38" cy="46" r="3" fill="currentColor"/><circle cx="60" cy="46" r="3" fill="currentColor"/></g>',mouth='<path d="M43 68q7 5 14 0"/>',
 nose='<path d="M46 56h10l-5 6z" style="fill:var(--bg)"/>',legs='<path d="M40 88v5M60 88v5"/>',
 shoes='<path d="M26 99q0-8 8-8h12l3 8zM51 99l3-8h12q8 0 8 8z" fill="var(--shoe)" stroke-width="1.8"/><path d="M26 100.5h25M51 100.5h25" stroke-width="2.6"/>',
 core=function(e,m,sh){return BODY+e+nose+m+legs+(sh==null?shoes:sh)},wing='<path d="M21 54q-9 6-4 18q4-2 6-8M79 54q9 6 4 18q-4-2-6-8"/>',s;
 if(mood==='rested'){s=para(38,100)+'<g transform="translate(0 2)">'+core('<path d="M34 47q4 4 8 0M56 47q4 4 8 0"/>','<path d="M47 68q3 2 6 0"/>')+wing+'</g><text class="zz" x="76" y="20" font-size="12" fill="currentColor" stroke="none">z</text><text class="zz z2" x="86" y="10" font-size="9" fill="currentColor" stroke="none">z</text>'}
 else if(mood==='ready'){s=core(eyes,mouth)+'<path d="M22 52Q8 24 28 -8M78 52Q92 24 72 -8"/>'+bar(-8)+hnd(28,-8)+hnd(72,-8)}
 else if(mood==='pumped'){s=core(eyes,'<path d="M42 65q8 8 16 0"/>')+'<path d="M72 34q-3 6 0 8q3-2 0-8z" stroke-width="1.5"/><path d="M21 54Q2 60 12 76M79 54Q98 60 88 76"/>'+bar(76)+hnd(12,76)+hnd(88,76)}
 else if(mood==='champion'){s=para(2,100)+para(74,100)+'<g transform="translate(0 -6) rotate(180 50 55)">'+core('<path d="M34 49q4-6 8 0M56 49q4-6 8 0"/>','<path d="M43 65q7 10 14 0z" fill="var(--card)"/>','<g transform="translate(50 99) scale(.62) translate(-50 -99)">'+shoes+'</g>')+'</g><path d="M22 52L14 98M78 52L86 98"/>'+hnd(14,98)+hnd(86,98)+sp(8,30)+sp(92,26)+sp(6,66,4)+sp(94,64,4)}
 else s=core(eyes,mouth)+wing;
 return'<svg class="mas '+(cls||'')+'" viewBox="-6 -24 112 142" width="'+w+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+s+'</svg>'}
