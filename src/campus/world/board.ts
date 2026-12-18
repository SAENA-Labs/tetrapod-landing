import * as T from "three";
import { random } from "../../world/kit";

// Draw in board coordinates. Pads, solder mask openings and component
// shadows line up with the actual instanced packages in extraction.ts.
export function boardMask() {
  const surface = document.createElement("canvas");
  surface.width = 2048;
  surface.height = 512;
  const ctx = surface.getContext("2d")!;
  const rng = random(52709);
  ctx.translate(1024,256);
  ctx.scale(2048/3.325,512/.813);
  ctx.fillStyle = "#123531";
  ctx.fillRect(-1.67,-.41,3.34,.82);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const dot = (x: number,y: number,r: number,color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  };
  const via = (x: number,y: number,r = .0054) => {
    dot(x,y,r,"#806945");
    dot(x,y,r*.64,"#101b1d");
    dot(x,y,r*.27,"#080f0e");
  };
  for (const sign of [-1,1]) {
    for (let i=0;i<164;i++) {
      const y = (i-81.5)*.00445;
      const bank = Math.floor(i/8);
      const bend = (.344+(bank%5)*.18+(i%8)*.003)*sign;
      const dy = ((bank%4)-1.5)*.014;
      const end = (1.43+.12*rng())*sign;
      ctx.lineWidth = i%8===0 ? .0033:.0019;
      ctx.strokeStyle = i%8===0 ? "#376151":rng()<.5 ? "#204a44":"#2a524a";
      ctx.beginPath();
      ctx.moveTo(.17*sign,y);
      ctx.lineTo(bend,y);
      ctx.lineTo(bend+sign*Math.abs(dy),y+dy);
      ctx.lineTo(end,y+dy);
      ctx.stroke();
      if (i%3===0) via(end,y+dy);
    }
    for (let col=0;col<4;col++) {
      for (let row=0;row<3;row++) {
        const x = sign*(.478+col*.252);
        const y = (row-1)*.226;
        ctx.fillStyle = "#0a1918";
        ctx.fillRect(x-.11,y-.088,.224,.181);
        ctx.strokeStyle = "#80948a";
        ctx.lineWidth = .0017;
        ctx.strokeRect(x-.114,y-.094,.228,.188);
        for (let i=-6;i<=6;i++) {
          via(x+i*.0145,y-.103,.0038);
          via(x+sign*.12,y+i*.013,.0035);
        }
        ctx.fillStyle = "#b8bfae";
        ctx.font = ".016px monospace";
        ctx.fillText("U"+String(10+row+col*3+(sign===1?12:0)),x-.104,y+.109);
        dot(x-.105,y-.085,.004,"#c3cabe");
      }
    }
    for (let r=-1;r<=1;r+=2) {
      for (let i=0;i<84;i++) {
        const x = sign*(.06+i*.018);
        via(x,r*.392,.0036);
        if (i%9===0) {
          ctx.fillStyle = "#ccd0bc";
          ctx.fillRect(x,r*.38,.061,.0019);
        }
      }
      const x = 1.6*sign, y = r*.344;
      dot(x,y,.041,"#131919");
      dot(x,y,.037,"#b38944");
      dot(x,y,.027,"#9a7843");
      dot(x,y,.019,"#08090b");
      for (let i=0;i<8;i++) {
        const a = i*Math.PI/4;
        dot(x+Math.sin(a)*.032,y+Math.cos(a)*.032,.0029,"#faf0c5");
      }
    }
  }
  const texture = new T.CanvasTexture(surface);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Grain follows the brushing direction on the machined panels. The green
// channel is the roughness multiplier used by MeshStandardMaterial.
export function brushedFinish() {
  const rng = random(334);
  const pixels = new Uint8Array(128*256*4);
  for (let y=0;y<256;y++) {
    const streak = 174+57*rng();
    for (let x=0;x<128;x++) {
      const idx = (y*128+x)*4;
      pixels[idx] = pixels[idx+1] = pixels[idx+2] = streak+23*rng();
      pixels[idx+3] = 255;
    }
  }
  const texture = new T.DataTexture(pixels,128,256);
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(1.5,7);
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// Etched passivation above arrays of logic, buses and test structures.
// Both the interference tint and the ceiling strip highlights move with
// the viewing direction as the camera turns over the card.
export function silicon() {
  return new T.ShaderMaterial({
    vertexShader: `
      varying vec2 tex;
      varying vec3 ray;
      void main(){
        tex = uv;
        vec3 p = (modelMatrix*vec4(position,1.)).xyz;
        ray = (cameraPosition-p)*mat3(modelMatrix);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec2 tex;
      varying vec3 ray;
      float hash(vec2 p) {
        vec3 k = fract(p.xyx*vec3(.103,.097,.133));
        k += dot(k,k.yzx+19.19);
        return fract((k.x+k.y)*k.z);
      }
      float wires(float q,float duty) {
        float px = clamp(fwidth(q)*.63,.001,.5);
        float line = 1.-smoothstep(duty-px,duty+px,abs(fract(q)-.5));
        return mix(line,duty*2.,smoothstep(.21,.5,px));
      }
      float border(vec2 q,float size) {
        vec2 edges = min(fract(q),1.-fract(q));
        vec2 aa = clamp(fwidth(q),.001,.47);
        vec2 lines = 1.-smoothstep(vec2(size)-aa,vec2(size)+aa,edges);
        return max(lines.x,lines.y);
      }
      void main() {
        vec2 uv = abs(tex-.5);
        vec3 V = normalize(ray);
        vec3 R = reflect(-V,vec3(0.,0.,1.));
        vec2 grid = uv*vec2(12.,16.);
        float bit = hash(floor(grid));
        vec2 cell = fract(grid);
        float edge = max(uv.x,uv.y);
        float bank = step(.37,edge);
        float logic = hash(floor(grid*vec2(5.,8.)));
        float a = wires(uv.x*464.,.128);
        float b = wires(uv.y*645.,.22);
        float lines = mix(a,b,step(.49,bit));
        float bus = wires(uv.y*113.,.19)*step(.8,cell.x);
        float seam = border(grid,.021);
        float boundary = border(grid*vec2(4.,8.),.027);
        float seal = border(tex,.012);
        float pad = wires((uv.x+uv.y)*125.,.29)*smoothstep(.465,.47,edge);
        float phase = 31.*V.z+6.*R.x+2.1*bit+uv.y;
        vec3 tint = .5+.5*cos(phase*vec3(1.,1.23,1.44));
        vec3 base = mix(vec3(.066,.084,.115),vec3(.184,.142,.091),bank);
        base += tint*(.024+.07*lines)+vec3(.063,.055,.048)*(logic+.44*boundary);
        base *= .56+.62*bit+.23*lines;
        base = mix(base,vec3(.22,.16,.09),.49*bus);
        base = mix(base,vec3(.017,.021,.024),seam*.67);
        base = mix(base,vec3(.53,.39,.19),pad*.8);
        float flare = 1.-smoothstep(.009,.119,abs(R.y+.19*R.x+.11));
        float strip = 1.-smoothstep(.004,.027,abs(R.x+.24));
        base += (vec3(.62,.72,.9)*flare+.47*strip)*(.16+.49*V.z);
        gl_FragColor = vec4(mix(base,vec3(.25,.24,.22),seal*.83),1.);
      }`,
  });
}
