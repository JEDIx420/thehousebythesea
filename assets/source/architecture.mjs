import {PixelCanvas,rgba} from '../../tools/pixel-canvas.mjs';import P from './palette.json' with {type:'json'};
const poly=(c,p,k)=>c.poly(p,P[k]);
export function cafe(){const c=new PixelCanvas(160,200);
 c.ellipse(83,171,62,15,rgba(P.deep,72));
 poly(c,[[23,112],[79,139],[137,110],[137,143],[80,172],[23,144]],'woodDark');
 poly(c,[[24,62],[80,89],[80,168],[24,140]],'cream');poly(c,[[80,89],[136,62],[136,140],[80,168]],'wallShade');
 poly(c,[[16,62],[72,29],[146,61],[81,97]],'blueDark');poly(c,[[16,61],[70,23],[81,56],[81,93]],'blue');poly(c,[[70,23],[146,59],[81,93],[81,56]],'blueDark');
 c.line(70,24,144,60,P.blueLight,2);for(let i=0;i<6;i++){c.line(28+i*8,59-i*4,80,86-i*5,P.blueLight);c.line(84,87-i*5,135-i*3,61-i*2,P.blue);}
 // Long shopfront and side porch replace the repeated tall-house silhouette.
 poly(c,[[30,86],[63,102],[63,130],[30,115]],'blueDark');c.line(46,95,46,121,P.woodLight,2);c.line(32,100,61,114,P.gold);
 poly(c,[[91,105],[110,95],[110,153],[91,162]],'woodDark');poly(c,[[94,107],[107,100],[107,152],[94,158]],'blueDark');c.rect(104,128,2,2,P.gold);
 poly(c,[[19,77],[70,100],[80,114],[23,88]],'coralDark');for(let i=0;i<7;i++)c.line(22+i*7,79+i*3,26+i*7,89+i*3,i%2?P.coral:P.cream,5);
 c.line(26,88,26,146,P.woodDark,2);c.line(73,110,73,167,P.woodDark,2);
 poly(c,[[116,82],[139,70],[139,101],[116,112]],'blueDark');c.line(127,79,127,106,P.woodLight,2);
 c.line(25,141,79,169,P.plaster,3);c.line(81,169,137,141,P.woodLight,2);
 c.rect(40,67,17,8,P.woodDark);c.line(43,70,53,74,P.gold);
 return c;}
export function market(){const c=new PixelCanvas(144,160);c.ellipse(72,141,53,12,rgba(P.deep,72));
 poly(c,[[20,112],[72,138],[124,112],[72,86]],'wood');poly(c,[[20,112],[72,138],[72,151],[20,125]],'woodDark');poly(c,[[72,138],[124,112],[124,125],[72,151]],'wood');
 poly(c,[[14,62],[68,35],[130,62],[76,91]],'blueDark');for(let i=0;i<8;i++)c.line(17+i*7,61-i*3.4,76+i*6.2,89-i*3.1,i%2?P.cream:P.blueLight,6);
 for(const[x,y]of [[20,65],[121,66]])c.rect(x,y,3,61,P.woodDark);
 c.line(20,112,71,137,P.woodLight,3);c.line(73,137,122,113,P.woodLight,3);
 for(let i=0;i<6;i++){const x=37+i*10,y=111+(i<3?i*4:(6-i)*3);c.ellipse(x,y,8,3,P.blueDark);c.line(x-5,y,x+5,y-1,P.blueLight);c.pixel(x-3,y-1,P.cream);}
 return c;}
export function gardenHouse(){const c=new PixelCanvas(160,200);c.ellipse(80,172,60,13,rgba(P.deep,72));
 poly(c,[[25,89],[81,117],[81,171],[25,143]],'cream');poly(c,[[81,117],[137,89],[137,143],[81,171]],'wallShade');
 poly(c,[[16,89],[55,42],[81,113]],'coral');poly(c,[[55,42],[145,84],[81,113]],'coralDark');c.line(56,43,143,85,P.coralLight,2);
 poly(c,[[91,63],[123,47],[143,76],[111,93]],'blue');poly(c,[[91,63],[111,93],[111,111],[91,101]],'cream');c.rect(107,85,11,14,P.blueDark);
 poly(c,[[38,106],[52,113],[52,145],[38,138]],'blueDark');c.line(45,111,45,140,P.gold);
 poly(c,[[90,127],[106,119],[106,158],[90,166]],'blueDark');c.line(104,133,104,137,P.gold);
 poly(c,[[75,137],[123,114],[143,126],[95,151]],'wood');c.line(94,151,94,177,P.woodDark,2);c.line(138,130,138,151,P.woodDark,2);
 c.line(95,174,139,151,P.woodLight,3);c.rect(31,147,15,10,P.woodDark);c.ellipse(37,143,10,6,P.leaf);c.ellipse(44,144,8,5,P.leafLight);
 return c;}
export function beacon(){const c=new PixelCanvas(96,176);c.ellipse(48,153,27,9,rgba(P.deep,72));
 poly(c,[[26,70],[49,82],[69,72],[66,145],[49,156],[29,146]],'plaster');poly(c,[[49,82],[69,72],[66,145],[49,156]],'wallShade');
 poly(c,[[24,67],[48,53],[72,67],[49,82]],'sandLight');c.line(27,96,49,108,P.sandShade,2);c.line(49,108,68,98,P.woodLight,2);c.line(28,125,49,137,P.sandShade);
 poly(c,[[30,40],[48,31],[66,40],[66,65],[48,74],[30,64]],'blueDark');poly(c,[[33,43],[47,37],[47,67],[33,60]],'gold');poly(c,[[50,37],[63,43],[63,60],[50,67]],'sandLight');
 c.line(31,52,64,51,P.woodDark,2);poly(c,[[24,39],[48,15],[72,39],[48,50]],'blue');c.line(48,15,71,38,P.blueLight,2);
 c.rect(47,3,2,17,P.woodDark);c.poly([[49,3],[64,8],[49,11]],P.coral);
 c.rect(43,129,10,23,P.blueDark);c.line(44,111,44,117,P.blueDark,2);return c;}
export function netShed(){const c=new PixelCanvas(144,176);c.ellipse(72,152,55,11,rgba(P.deep,72));poly(c,[[20,98],[72,124],[124,98],[124,129],[72,155],[20,129]],'woodDark');
 poly(c,[[20,61],[72,86],[72,151],[20,124]],'wood');poly(c,[[72,86],[124,61],[124,124],[72,151]],'woodDark');poly(c,[[11,60],[64,29],[134,60],[74,91]],'blueDark');poly(c,[[11,60],[64,29],[74,87]],'blueLight');
 for(let i=0;i<6;i++){c.line(25,72+i*8,69,94+i*8,P.woodLight);c.line(75,94+i*8,121,71+i*8,P.wood);}
 poly(c,[[82,103],[101,93],[101,136],[82,146]],'ink');c.line(94,101,94,139,P.wood,2);
 for(let x=28;x<62;x+=5)c.line(x,100+(x-28)*.5,x+3,126+(x-28)*.4,P.sandLight);
 for(let y=104;y<132;y+=6)c.line(28,y,63,y+16,P.sandShade);return c;}

// Three authored households. Shared pixel density and light, different volumes,
// roofs, joinery and gardens; never scaled copies of the harbour post office.
function windowPane(c,x,y,w=13,h=18){c.rect(x-2,y-2,w+4,h+4,P.woodDark);c.rect(x,y,w,h,P.blueDark);c.rect(x+2,y+2,w-4,h-4,P.blue);c.line(x+w/2,y,x+w/2,y+h,P.sandLight);c.line(x,y+h*.55,x+w,y+h*.55,P.woodLight);c.line(x+2,y+2,x+w-3,y+2,P.blueLight);}
function blossomBox(c,x,y){c.rect(x-11,y,23,7,P.woodDark);c.rect(x-9,y+1,19,4,P.wood);for(let i=0;i<5;i++){c.line(x-8+i*4,y,x-9+i*4,y-7-i%2*3,P.leafDark);c.ellipse(x-9+i*4,y-7-i%2*3,3,2,i%2?P.coralLight:P.cream);c.pixel(x-9+i*4,y-8-i%2*3,P.gold);}}
export function roseCottage(){
 const c=new PixelCanvas(160,200);c.ellipse(83,173,62,13,rgba(P.deep,72));
 poly(c,[[25,95],[80,122],[80,171],[25,144]],'cream');poly(c,[[80,122],[136,94],[136,143],[80,171]],'wallShade');
 // A low sweeping red roof, lit gable, blue side dormer and brick chimney.
 poly(c,[[16,94],[52,46],[84,118]],'coral');poly(c,[[52,46],[146,90],[84,118]],'coralDark');
 c.line(52,46,145,90,P.coralLight,2);for(let i=0;i<6;i++)c.line(26+i*4,91-i*7,79-i,113-i*7,P.coralLight);
 poly(c,[[98,64],[121,54],[140,77],[116,90]],'blue');poly(c,[[98,64],[116,90],[116,103],[98,94]],'cream');windowPane(c,106,80,8,12);
 poly(c,[[36,56],[44,52],[52,57],[52,79],[43,84],[36,79]],'plaster');c.rect(37,54,13,4,P.woodDark);
 poly(c,[[39,109],[54,116],[54,150],[39,143]],'blueDark');c.line(42,113,42,143,P.blue);c.rect(49,132,2,2,P.gold);
 windowPane(c,94,121,14,18);blossomBox(c,102,143);
 // Small porch with a bright upper rail and individually planted rose canes.
 poly(c,[[24,144],[62,162],[61,168],[23,150]],'wood');c.line(24,145,61,163,P.woodLight,2);
 c.line(29,121,29,153,P.woodDark,2);c.line(61,139,61,167,P.woodDark,2);c.line(28,132,62,148,P.cream,2);
 for(let i=0;i<6;i++){const x=116+i*4,y=157-i*2;c.line(x,y+5,x-2,y-12,P.leafDark);c.ellipse(x-2,y-10,4,3,i%2?P.coral:P.coralLight);c.pixel(x-2,y-11,P.cream);}
 return c;
}
export function sailLoft(){
 const c=new PixelCanvas(160,200);c.ellipse(81,173,65,14,rgba(P.deep,72));
 // A long whitewashed loft with side lean-to, weathered timber door and hoist.
 poly(c,[[22,88],[80,116],[80,171],[22,143]],'plaster');poly(c,[[80,116],[139,87],[139,142],[80,171]],'woodDark');
 poly(c,[[13,87],[71,48],[149,85],[80,123]],'blueDark');poly(c,[[13,87],[71,48],[80,84],[80,119]],'blue');c.line(71,48,148,85,P.blueLight,2);
 for(let i=0;i<7;i++)c.line(24+i*7,84-i*4,79,113-i*5,P.blueLight);
 for(let y=113;y<159;y+=7)c.line(84,y,135,y-25,P.wood);
 poly(c,[[34,108],[62,122],[62,158],[34,144]],'woodDark');c.line(48,115,48,151,P.woodLight,2);c.line(36,112,60,153,P.wood);c.line(35,140,60,126,P.wood);
 windowPane(c,92,112,14,16);c.line(115,89,115,136,P.woodLight,2);c.line(107,87,132,76,P.woodDark,3);c.line(130,77,130,116,P.sandLight);c.ellipse(130,118,4,5,P.woodDark);
 // Canvas awning and stacked sail rolls distinguish the working waterfront.
 poly(c,[[19,96],[68,119],[73,132],[22,108]],'sandLight');for(let i=0;i<5;i++)c.line(23+i*9,99+i*4,26+i*9,109+i*4,P.cream,4);
 c.line(24,110,24,145,P.woodDark,2);c.line(70,130,70,167,P.woodDark,2);
 for(let i=0;i<3;i++){c.ellipse(111+i*8,152-i*4,8,4,P.sandLight);c.line(106+i*8,152-i*4,117+i*8,152-i*4,P.woodLight);}
 return c;
}
export function fisherCottage(){
 const c=new PixelCanvas(144,176);c.ellipse(72,154,57,12,rgba(P.deep,72));
 poly(c,[[21,91],[71,116],[71,155],[21,130]],'wood');poly(c,[[71,116],[123,90],[123,129],[71,155]],'woodDark');
 // Saltglass salt-blue split gable; low chimney and side net porch.
 poly(c,[[12,90],[48,47],[73,112]],'blueLight');poly(c,[[48,47],[134,87],[73,112]],'blueDark');c.line(48,47,132,87,P.blue,2);
 for(let i=0;i<5;i++){c.line(23+i*5,88-i*7,68,108-i*6,P.blue);c.line(75,107-i*6,123-i*2,85-i*3,P.blue);}
 poly(c,[[94,58],[101,54],[109,58],[109,81],[101,85],[94,80]],'wallShade');c.line(94,57,108,57,P.sandLight,2);
 for(let y=103;y<144;y+=7)c.line(24,y,68,y+22,P.woodLight);
 poly(c,[[36,108],[50,115],[50,143],[36,137]],'ink');c.line(39,113,39,136,P.blueDark);windowPane(c,84,113,12,14);
 poly(c,[[13,126],[42,140],[70,127],[42,114]],'woodLight');c.line(14,127,14,146,P.woodDark,2);c.line(43,141,43,160,P.woodDark,2);
 for(let i=0;i<7;i++)c.line(99+i*3,135-i,104+i*2,153-i*2,P.sandShade);
 for(let i=0;i<4;i++)c.line(100,138+i*4,123,127+i*4,P.sandLight);
 c.ellipse(30,151,7,4,P.blueDark);c.ellipse(30,149,6,2,P.woodLight);return c;
}
