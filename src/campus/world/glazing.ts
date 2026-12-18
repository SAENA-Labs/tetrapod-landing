import * as T from "three";

export const sunVector = new T.Vector3(-.201,.146,-.969).normalize();

// Keep reflections and the view through the window in one coordinate frame.
export const skyFns = `
  uniform sampler2D panorama;
  uniform vec3 sunVector;
  vec3 sky(vec3 dir) {
    vec2 yz = mat2(.990216,-.139543,.139543,.990216)*dir.yz;
    vec2 uv = vec2(.54377 + atan(dir.x,-yz.y) * .159154943,
                   .5 + asin(clamp(yz.x,-1.,1.)) * .318309886);
    vec3 color = texture2D(panorama,uv).rgb;
    float sun = clamp(dot(dir,sunVector),0.,1.);
    return color * (1.14 + .8 * max(color.r-.47,0.))
      + vec3(1.,.58,.27) * (.29*pow(sun,27.) + .48*pow(sun,422.) + 7.*pow(sun,12000.));
  }
  float hashCell(vec2 p) {
    vec3 v = fract(p.xyx*vec3(.1031,.103,.0973));
    v += dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
`;

function glazing(panorama: T.Texture, atlas: T.Texture | null, name: string) {
  const clear = !name.startsWith("CampusGlass");
  const guard = name === "GuardGlass";
  const lobby = name === "LobbyGlass";
  return new T.ShaderMaterial({
    name,
    transparent: clear, depthWrite: !clear,
    uniforms: {
      panorama:{value:panorama}, sunVector:{value:sunVector}, suites:{value:atlas},
      gain:{value:name.endsWith("Lit") ? 1.48 : .28},
      silver:{value:guard ? .24 : lobby ? .15 : .125},
    },
    vertexShader:`
      varying vec3 world, outward;
      varying vec2 tile;
      void main() {
        vec4 w = modelMatrix * vec4(position,1.);
        world = w.xyz;
        outward = mat3(modelMatrix)*normal;
        tile = uv * 4.;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: skyFns+`
      varying vec3 world, outward;
      varying vec2 tile;
      uniform sampler2D suites;
      uniform float silver, gain;
      void main() {
        vec3 n = normalize(outward);
        vec3 ray = normalize(world-cameraPosition);
        vec3 tangent = vec3(n.z,0.,-n.x);
        float h = dot(world,tangent);
        vec2 cell = floor(vec2(h/2.13,(world.y-11.2)/4.1));
        float glass = hashCell(cell);
        vec2 p = fract(tile)-.5;
        // Slight bowing of insulating glass. Reflections change direction
        // across the unit but retain a continuous horizon between floors.
        vec2 warp = .008*p + (glass-.5)*vec2(.009,.014);
        n = normalize(n + tangent*warp.x + vec3(0.,warp.y,0.));
        float cosine = clamp(-dot(ray,n),.0,1.);
        float grazing = pow(1.-cosine,4.);
        vec3 refl = reflect(ray,n);
        vec3 probe = normalize(refl+vec3(world.x*.0017,(world.y-41.)*.0026,world.z*.0017));
        vec3 skyline = sky(probe) * vec3(.78,.91,1.08);
        float fade = 1.-exp(-length(world-cameraPosition)*.00065);
        vec3 mist = vec3(.24,.215,.255);
        #ifdef CLEAR_PANE
          float edge = smoothstep(.411,.478,max(abs(p.x),abs(p.y)));
          float opacity = silver + grazing*.52 + edge*.032;
          vec3 light = skyline*(.88+glass*.23)+vec3(.008,.015,.021);
          gl_FragColor = vec4(mix(light,mist,fade),opacity);
        #else
          // Project into a second plane behind the mullions. The sampled
          // office follows the viewer at a different speed from the glass.
          float depth = 1.62/max(cosine,.28);
          vec2 room = vec2((h+dot(ray,tangent)*depth)/4.57,
                           (world.y-11.2)/4.1);
          float floorId = floor(room.y);
          float y = fract(room.y) + .245*ray.y*depth;
          vec2 id = floor(room);
          vec2 quadrant = floor(4.*vec2(hashCell(id+5.),hashCell(id-1.)));
          vec2 st = vec2(.037+.926*fract(room.x),clamp(y,.054,.94));
          vec3 inside = texture2D(suites,(quadrant+st)*.25).rgb;
          float ceiling = smoothstep(.89,1.08,y);
          float ground = 1.-smoothstep(-.08,.06,y);
          inside = mix(inside,vec3(.126,.098,.076),ceiling);
          inside = mix(inside,vec3(.024,.019,.021),ground);
          float strip = 1.-smoothstep(.007,.012+fwidth(y),abs(y-.953));
          inside += vec3(1.24,.91,.6)*strip*step(.2,fract(room.x));
          float roomLight = hashCell(vec2(floorId,103.));
          vec3 reflected = skyline*(.45+.17*glass+grazing*.41);
          vec3 base = (1.-grazing)*inside*gain*(.42+.59*roomLight);
          vec3 result = reflected+base+vec3(.007,.017,.029);
          gl_FragColor = vec4(mix(result,mist,fade),1.);
        #endif
      }`,
    defines: clear ? {CLEAR_PANE:1} : {},
  });
}

// Weathering remains anchored to the stone through the entire descent.
// Keep the standard lighting model, including the visitor's cast shadow.
function finish(material: T.MeshStandardMaterial) {
  const roof = material.name === "RoofPavers";
  const wood = material.name === "AshSoffit";
  const marble = material.name === "LobbyMarble";
  const kind = roof ? "ROOF" : wood ? "TIMBER" : marble ? "MARBLE" : "STONE";
  material.customProgramCacheKey = () => "campus."+kind;
  material.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 site;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nsite=(modelMatrix*vec4(position,1.)).xyz;");
    shader.fragmentShader = `
      #define ${kind}
      varying vec3 site;
      float mineral(vec2 v) {
        vec3 q = fract(v.xyx*vec3(.1031,.103,.0973));
        q += dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float fleck(vec2 v) {
        vec2 u = fract(v), k = floor(v);
        u *= u*(3.-2.*u);
        return mix(mix(mineral(k),mineral(k+vec2(1.,0.)),u.x),
          mix(mineral(k+vec2(0.,1.)),mineral(k+1.),u.x),u.y);
      }
    ` + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec2 area = site.xz+site.y*vec2(.49,.97);
      vec2 uvScale = vec2(1.43,.93);
      #ifdef TIMBER
        uvScale = vec2(.178,3.19);
      #endif
      vec2 slab = area/uvScale;
      vec2 joint = .5-abs(fract(slab)-.5);
      vec2 aa = max(fwidth(slab),vec2(.0002));
      vec2 edge = smoothstep(vec2(.003)-.5*aa,vec2(.003)+.5*aa,joint);
      float seam = 1.-min(edge.x,edge.y);
      float speck = fleck(area*59.)-.5;
      float slope = .85+.14*mineral(floor(slab))+.22*speck+.145*fleck(area*4.);
      float distanceToSeam = length(fwidth(area));
      slope = mix(slope-.48*seam,1.,smoothstep(.03,.22,distanceToSeam));
      #ifdef TIMBER
        slope += .24*(fleck(area*vec2(126.,3.4))-.5);
      #endif
      #ifdef MARBLE
        float vein = abs(sin(15.*area.x+fleck(area*2.)*2.+4.*fleck(area*.75)));
        slope -= .18*(1.-smoothstep(.01,.17,vein));
      #endif
      #ifdef ROOF
        vec2 outside = max(abs(site.xz+vec2(0.,2.))-vec2(8.7,6.6),vec2(0.));
        float shadow = 1.-smoothstep(.0,1.27,length(outside));
        vec2 motors = max(abs(vec2(abs(site.x)-13.67,site.z+5.))-vec2(2.2,4.22),vec2(0.));
        shadow += .92*exp(-length(motors)*1.94);
        shadow += .64*exp(-max(.0,min(22.-abs(site.x),14.-abs(site.z)))*1.8);
        slope *= 1.-.68*clamp(shadow,0.,1.);
      #endif
      diffuseColor.rgb *= max(.09,slope);
    `);
  };
}

export function towerMaterials(building: T.Group, panorama: T.Texture) {
  const panes = new Map<T.MeshStandardMaterial,T.ShaderMaterial>();
  building.traverse(part => {
    if (!(part instanceof T.Mesh && part.material instanceof T.MeshStandardMaterial)) return;
    const mat = part.material;
    if (/^(CampusGlass|AtriumGlass|LobbyGlass|GuardGlass)/.test(mat.name)) {
      if (!panes.has(mat)) panes.set(mat,glazing(panorama,mat.map,mat.name));
      part.material = panes.get(mat)!;
      part.renderOrder = mat.name==="GuardGlass" ? 3 : mat.name.startsWith("Campus") ? 0 : 2;
    } else if (/^(RoofPavers|SilverTravertine|AshSoffit|LobbyMarble|Bluestone)$/.test(mat.name)) {
      finish(mat);
    } else if (mat.name==="SuiteDepth") {
      mat.color.setScalar(.23);
      mat.emissiveIntensity = .94;
    }
  });
  for (const source of panes.keys()) source.dispose();
}
