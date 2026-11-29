import { heightAtLocal } from "./surface.mjs";
import { PixelCanvas, noise } from "../../tools/pixel-canvas.mjs";
import P from "./palette.json" with { type: "json" };
import WORLD from "./world.json" with { type: "json" };
export function inside(x, z, polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = polygon[i],
      [c, d] = polygon[j];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
}
function segment(x, z, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    t = Math.max(
      0,
      Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)),
    );
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}
function edge(x, z, points, closed = true) {
  let d = 1e4;
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++)
    d = Math.min(d, segment(x, z, points[i], points[(i + 1) % points.length]));
  return d;
}
// Authored landscape regions and directional cast shadows. Pixel detail follows
// meaningful beds/paths/canopies rather than uniform random stipple.
const lighting = new WeakMap();
function lightFields(map){
 if(lighting.has(map))return lighting.get(map);
 const fields=(map.landmarks??[]).flatMap(p=>{
  const box=WORLD.buildings[p.kind];
  if(box){const w=box.width,d=box.depth,dx=8,dz=2;return [{height:heightAtLocal(map,p.x,p.z),polygon:[[p.x-w,p.z-d],[p.x,p.z-d],[p.x+dx,p.z-d+dz],[p.x+dx,p.z+dz],[p.x-w+dx,p.z+dz],[p.x-w,p.z]]}];}
  if(p.kind==='tree')return [{height:heightAtLocal(map,p.x,p.z),tree:[p.x+4,p.z+2]}];
  return [];
 });lighting.set(map,fields);return fields;
}
function terrainColor(map,x,z,n,raised=false){
 const grassy=raised||inside(x,z,map.grass),path=map.paths.some(points=>edge(x,z,points,false)<2.6),zone=(map.landscapes??[]).find(a=>inside(x,z,a.polygon))?.kind;
 let c=grassy?(map.tone==='cool'?P.grassShade:P.grass):(map.tone==='cool'?P.plaster:P.sand);
 // Broad sunlit meadow patches, shaded woodland floors and planted garden rows.
 const patch=.5+.22*Math.sin(x*.11+Math.sin(z*.07)*1.6)+.22*Math.cos(z*.09+x*.025);
 if(grassy){
  if(zone==='woodland')c=patch<.28?P.leafDark:patch<.6?P.grassShade:P.grass;
  else if(zone==='garden')c=Math.floor((x-z)/3)%3===0?P.grassShade:P.grassLight;
  else if(zone==='meadow'||zone==='wildflower')c=patch<.24?P.grassLight:P.grass;
  else if(zone==='heath')c=patch<.18?P.sandShade:patch<.45?P.grass:P.grassShade;
  else if(n<.018)c=n<.009?P.grassLight:P.grassShade;
 }else if(n<.014)c=P.sandLight;
 if(zone==='paved'){
  const a=Math.floor((x+z)*1.2),b=Math.floor((x-z)*.8);
  c=a%6===0||b%8===0?P.sandShade:P.plaster;
 }
 if(path){const a=Math.floor((x+z)*1.2),b=Math.floor((x-z)*.8);c=(a%6===0||b%8===0)&&n<.5?P.sandShade:P.sandLight;}
 const h=heightAtLocal(map,x,z);
 const shadow=lightFields(map).some(f=>Math.abs(f.height-h)<1&& (f.tree?(((x-f.tree[0])/7)**2+((z-f.tree[1])/3.7)**2<1):inside(x,z,f.polygon)));
 if(shadow){if(c===P.grassLight)c=P.grass;else if([P.grass,P.grassShade,P.leafDark].includes(c))c=P.grassShade;else if([P.sandLight,P.sand,P.cream,P.plaster].includes(c))c=P.sandShade;}
 return c;
}
function plantedDetails(c,map,project,clip){
 for(const zone of map.landscapes??[]){
  if(!['garden','wildflower','heath','meadow'].includes(zone.kind))continue;
  const xs=zone.polygon.map(p=>p[0]),zs=zone.polygon.map(p=>p[1]);
  for(let x=Math.ceil(Math.min(...xs));x<Math.max(...xs);x+=3)for(let z=Math.ceil(Math.min(...zs));z<Math.max(...zs);z+=3){
   if((clip&&!inside(x,z,clip))||!inside(x,z,zone.polygon)||map.paths.some(p=>edge(x,z,p,false)<3.2))continue;
   const n=noise(x,z,317);if(n>(zone.kind==='garden'?.5:.15))continue;
   const [px,py]=project(x,z);const color=zone.kind==='heath'?P.lavender:n<.08?P.cream:P.coralLight;
   c.line(px,py,px+1,py-3,P.leafDark);c.pixel(px,py-3,color);c.pixel(px+1,py-4,n<.08?P.gold:color);c.pixel(px+2,py-3,color);
  }
 }
}
export function landSpec(map){const ps=[...map.shore,[map.dock.minX,map.dock.minZ],[map.dock.minX,map.dock.maxZ],[map.dock.maxX,map.dock.minZ],[map.dock.maxX,map.dock.maxZ]].map(([x,z])=>[(x-z)*WORLD.projection.x,(x+z)*WORLD.projection.y]),minX=Math.floor(Math.min(...ps.map(p=>p[0])))-40,minY=Math.floor(Math.min(...ps.map(p=>p[1])))-40,maxX=Math.ceil(Math.max(...ps.map(p=>p[0])))+40,maxY=Math.ceil(Math.max(...ps.map(p=>p[1])))+40;return {width:Math.ceil((maxX-minX)/32)*32,height:Math.ceil((maxY-minY)/32)*32,anchor:[-minX,-minY]};}
export function land(map = WORLD.havenport) {
  const spec=landSpec(map),c=new PixelCanvas(spec.width,spec.height),anchor=spec.anchor,sx=WORLD.projection.x,sy=WORLD.projection.y;
  for (let py = 0; py < c.height; py++)
    for (let px = 0; px < c.width; px++) {
      const u = (px - anchor[0]) / sx,
        v = (py - anchor[1]) / sy,
        x = (u + v) / 2,
        z = (v - u) / 2,
        d = edge(x, z, map.shore),
        ground = inside(x, z, map.shore),
        n = noise(px, py, 11282026);
      let color;
      const dock = map.dock;
      if (
        x >= dock.minX &&
        x <= dock.maxX &&
        z >= dock.minZ &&
        z <= dock.maxZ
      ) {
        color =
          Math.floor((x - dock.minX) * 2.5) % 5 === 0
            ? P.woodDark
            : n < 0.035
              ? P.woodLight
              : P.wood;
        c.pixel(px, py, color);
        continue;
      }
      if (!ground) {
        if (d > 6 || n < d - 5) continue;
        color = d < 2 ? P.teal : P.seaLight;
        if (n < 0.006) color = P.foam;
      } else {
        color = terrainColor(map,x,z,n);
        if (d < 0.45 && noise(px >> 2, py >> 1, 77) > 0.25) color = P.foam;
        // Broken sandy edge and grass tufts prevent a perfect geometric cutout.
        if (inside(x,z,map.grass) && !map.paths.some(p=>edge(x,z,p,false)<3) && n < 0.002) {
          c.line(px, py, px + 1, py - 2, P.grassLight);
        }
      }
      c.pixel(px, py, color);
    }
  plantedDetails(c,map,(x,z)=>[anchor[0]+(x-z)*sx,anchor[1]+(x+z)*sy]);
  for (const r of map.ramps ?? []) {
    const [a, b, d, e] = r.rect;
    for (let x = a; x <= d; x += 0.2)
      for (let z = b; z <= e; z += 0.2) {
        const h = heightAtLocal(map, x, z),
          px = anchor[0] + (x - z) * sx,
          py = anchor[1] + (x + z) * sy - h;
        c.rect(
          px,
          py,
          2,
          2,
          Math.floor((r.axis === "x" ? x : z) * 2) % 5 === 0
            ? P.sandShade
            : P.sandLight,
        );
      }
  }
  const d = map.dock,
    screen = (x, z) => [anchor[0] + (x - z) * sx, anchor[1] + (x + z) * sy];
  for (const x of [d.minX + 3, d.maxX - 2])
    for (const z of [d.minZ, d.maxZ]) {
      const [px, py] = screen(x, z);
      c.rect(px - 1, py + 1, 3, 6, P.woodDark);
    }
  const a = screen(d.minX, d.maxZ),
    b = screen(d.maxX, d.maxZ),
    e = screen(d.maxX, d.minZ);
  c.line(...a, ...b, P.woodDark);
  c.line(...b, ...e, P.woodDark);
  return c;
}
export function water() {
  const c = new PixelCanvas(512, 256);
  c.rect(0, 0, 512, 256, P.sea);
  for (let i = 0; i < 100; i++) {
    const x = Math.floor(noise(i, 4, 39) * 512),
      y = Math.floor(noise(i, 9, 17) * 256),
      length = 3 + Math.floor(noise(i, 1, 88) * 15);
    for (let k = 0; k < length; k++) {
      const xx = (x + k) % 512,
        yy = (y + Math.round(Math.sin((k / length) * Math.PI) * 1.5)) % 256;
      c.pixel(xx, yy, i % 7 === 0 ? P.teal : P.seaLight);
    }
  }
  return c;
}

export function cliffFrames(map) {
  const frames = [];
  for (const level of map.levels ?? []) {
    const poly = level.polygon,
      mid = [
        poly.reduce((n, p) => n + p[0], 0) / poly.length,
        poly.reduce((n, p) => n + p[1], 0) / poly.length,
      ],
      project = ([x, z]) => [
        (x - mid[0] - z + mid[1]) * WORLD.projection.x,
        (x - mid[0] + z - mid[1]) * WORLD.projection.y - level.height,
      ],
      points = poly.map(project),
      minX = Math.floor(Math.min(...points.map((p) => p[0]))) - 2,
      minY = Math.floor(Math.min(...points.map((p) => p[1]))) - 2,
      maxX = Math.ceil(Math.max(...points.map((p) => p[0]))) + 2,
      maxY = Math.ceil(Math.max(...points.map((p) => p[1]))) + 2,
      c = new PixelCanvas(maxX - minX + 1, maxY - minY + 1),
      anchor = [-minX, Math.max(0, -minY)];
    // Anchor must stay within the raster; a front-rim world position keeps it inside.
    const rim = Math.max(...poly.map(([x, z]) => (x + z) * WORLD.projection.y));
    c.poly(
      points.map(([x, y]) => [x - minX, y - minY]),
      P.grassShade,
      P.sandLight,
    );
    for (let i = 0; i < points.length; i++)
      c.line(
        points[i][0] - minX,
        points[i][1] - minY,
        points[(i + 1) % points.length][0] - minX,
        points[(i + 1) % points.length][1] - minY,
        P.grassLight,
      );
    for(let y=1;y<c.height-1;y++)for(let x=1;x<c.width-1;x++)if(c.data[(y*c.width+x)*4+3]){
      const u=(x+minX)/WORLD.projection.x,v=(y+minY+level.height)/WORLD.projection.y,wx=mid[0]+(u+v)/2,wz=mid[1]+(v-u)/2,n=noise(x,y,1128);
      c.pixel(x,y,terrainColor(map,wx,wz,n,true));
    }
    plantedDetails(c,map,(x,z)=>[(x-mid[0]-z+mid[1])*WORLD.projection.x-minX,(x-mid[0]+z-mid[1])*WORLD.projection.y-level.height-minY],poly);
    // Use image centre as placement anchor and store explicit projected offset for this top.
    frames.push({
      id: `top-${map.id}-${level.id}`,
      image: c,
      anchor: [Math.floor(c.width / 2), Math.floor(c.height / 2)],
      world: mid,
      pixelOffset: [
        minX + Math.floor(c.width / 2),
        minY + Math.floor(c.height / 2),
      ],
      depthY: rim - 0.1,
    });
  }
  for (const level of map.levels ?? [])
    for (let edge = 0; edge < level.polygon.length; edge++) {
      const a = level.polygon[edge],
        b = level.polygon[(edge + 1) % level.polygon.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1];
      if (dz - dx <= 0) continue; // only the two camera-facing walls of clockwise plateaus
      const count = Math.ceil(Math.hypot(dx, dz) / 4);
      for (let i = 0; i < count; i++) {
        const p = [a[0] + (dx * i) / count, a[1] + (dz * i) / count],
          q = [a[0] + (dx * (i + 1)) / count, a[1] + (dz * (i + 1)) / count],
          mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (
          (map.ramps ?? []).some(
            (r) =>
              mid[0] >= r.rect[0] - 0.1 &&
              mid[0] <= r.rect[2] + 0.1 &&
              mid[1] >= r.rect[1] - 0.1 &&
              mid[1] <= r.rect[3] + 0.1,
          )
        )
          continue;
        const project = (v, h) => [
            (v[0] - mid[0] - v[1] + mid[1]) * WORLD.projection.x,
            (v[0] - mid[0] + v[1] - mid[1]) * WORLD.projection.y - h,
          ],
          points = [
            project(p, 0),
            project(q, 0),
            project(q, level.height),
            project(p, level.height),
          ];
        const minX = Math.floor(Math.min(...points.map((p) => p[0]))) - 2,
          minY = Math.floor(Math.min(...points.map((p) => p[1]))) - 2,
          maxX = Math.ceil(Math.max(...points.map((p) => p[0]))) + 2,
          maxY = Math.ceil(Math.max(...points.map((p) => p[1]))) + 2,
          c = new PixelCanvas(maxX - minX + 1, maxY - minY + 1),
          anchor = [-minX, -minY];
        c.poly(
          points.map(([x, y]) => [x - minX, y - minY]),
          dx === 0 ? P.wallShade : P.sandShade,
          P.woodDark,
        );
        // Coastal rock uses broken strata and fissures, not the garden's
        // regular retaining masonry. Every face still matches the same height.
        const natural=level.material==='coastal-strata';
        for(let h=4;h<level.height;h+=natural?7:6){
          const pa=project(p,h),qa=project(q,h+(natural?Math.round(noise(i,h,64)*3)-1:0));
          c.line(pa[0]+anchor[0],pa[1]+anchor[1],qa[0]+anchor[0],qa[1]+anchor[1],natural?(h%2?P.wallShade:P.plaster):P.plaster);
          if(!natural){const a=project([(p[0]+q[0])/2,(p[1]+q[1])/2],h);c.line(a[0]+anchor[0],a[1]+anchor[1],a[0]+anchor[0],a[1]+anchor[1]+5,P.woodLight);}
        }
        if(natural&&i%3===0){const a=project(p,level.height-3),b=project(q,3);c.line(a[0]+anchor[0],a[1]+anchor[1],b[0]+anchor[0],b[1]+anchor[1],P.woodLight);}
        c.line(
          ...project(p, level.height).map((v, j) => v + anchor[j]),
          ...project(q, level.height).map((v, j) => v + anchor[j]),
          P.sandLight,
        );
        frames.push({
          id: `cliff-${map.id}-${level.id}-${edge}-${i}`,
          image: c,
          anchor,
          world: mid,
        });
      }
    }
  return frames;
}
