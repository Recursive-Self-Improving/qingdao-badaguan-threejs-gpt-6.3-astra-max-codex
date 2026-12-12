import * as THREE from 'three'
import { boats } from './coast.js'
import { random } from './geometry.js'

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor, vP, vN;
  attribute vec3 color;
  uniform float seconds;
  void main() {
    vUv = uv;
    vColor = color;
    vP = position;
    vN = normal;
    #if defined(LEAVES) || defined(SHRUB)
      float sway = sin(vP.z*.7 + seconds*1.52) + sin(vP.x*1.65 + seconds*2.35);
      vP.xz += vec2(.021,.009) * sway * uv.y;
    #endif
    gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.);
  }`

const air = /* glsl */ `
  uniform vec3 sun, zenith, horizon, sunshine, skyLight, mist;
  uniform float seconds, haze, dusk;
  uniform sampler2D noiseMap;
  float noise(vec2 p) { return texture2D(noiseMap, (p+.5)/256.).r; }
  vec3 sky(vec3 d) {
    float sunDot = max(0.,dot(d,sun));
    vec3 col = mix(horizon, zenith, smoothstep(0.,.77, pow(max(0.,d.y),.65)));
    col += vec3(.38,.24,.14)*pow(sunDot, 5.);
    return col;
  }
  vec3 atmosphere(vec3 col, vec3 ray, float dist) {
    float sunDot = max(0., dot(ray, sun));
    vec3 fogCol = mist + vec3(.3,.18,.07)*pow(sunDot, 4.);
    float optical = haze * max(dist-3.,0.);
    float amount = 1.-exp(-optical*(.76+optical*.13));
    fogCol = mix(fogCol, vec3(.67,.785,.883), smoothstep(77.,153.,dist)*(1.-dusk*.56));
    return mix(col, fogCol, min(.83,amount)) +
      vec3(1.,.75,.42) * pow(sunDot, 18.) * (.055+.21*min(1.,dist*.032));
  }
`

const fragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor, vP, vN;
  uniform sampler2D detailMap, groundAO;
  uniform highp sampler2DShadow shadeMap;
  uniform mat4 lightMatrix;
  uniform float texel;
  ${air}
  float visibility(vec3 p, float slope) {
    vec3 st = (lightMatrix * vec4(p,1.)).xyz * .5 + .5;
    st.z -= (.000095 + .00019*(1.-slope));
    if (max(abs(st.x-.5),abs(st.y-.5))>.498) return 1.;
    #if defined(LEAVES) || defined(SHRUB)
      return texture(shadeMap,st);
    #else
      vec3 o = vec3(.89,.46,0.) * texel;
      float vis = texture(shadeMap,st);
      vis += texture(shadeMap,st + o.xyz);
      vis += texture(shadeMap,st - o.xyz);
      vis += texture(shadeMap,st + vec3(-o.y,o.x,0.));
      vis += texture(shadeMap,st + vec3(o.y,-o.x,0.));
      return vis*.2;
    #endif
  }
  void main(){
    vec3 base = vColor;
    #ifdef TEXTURE
      vec4 tex = texture2D(detailMap, vUv);
      #ifdef CUTOUT
        if(tex.a < .38) discard;
      #endif
      base *= tex.rgb;
    #endif
    vec3 n = normalize(vN);
    vec3 rel = vP-cameraPosition;
    float dist=length(rel);
    vec3 ray = rel/dist;
    float incidence = max(0.,dot(n,sun));
    float vis = visibility(vP+n*.016,incidence);
    vec3 diffuse = sunshine * vis * incidence;
    float occ = 1.;
    vec3 ambient = skyLight * (.75 + .25*n.y);
    #ifdef LEAVES
      // Thin leaves pass warm light even on the side facing away from the sun.
      float back = max(0.,dot(sun,ray));
      diffuse = sunshine * (.23 + .77*vis) * (.49 + .65*incidence + .48*back);
      ambient *= vec3(1.56,1.19,.67);
    #elif defined(SHRUB)
      diffuse = sunshine * (.15+.85*vis) * (.26+.75*incidence);
      occ = .53+.48*vUv.y;
    #else
      if(vP.y<1.6){
        float stamp = texture2D(groundAO, (vP.xz+vec2(124.,96.))/192.).r;
        occ = mix(stamp, 1., smoothstep(.16,1.58,vP.y));
      }
    #endif
    vec3 color = base * sqrt(ambient * occ * occ + diffuse * (.31+.69*occ));
    #ifdef WINDOW
      float fresnel = pow(1.-clamp(-dot(n,ray),0.,1.),3.);
      color = mix(base,sky(reflect(ray,n)),.18+fresnel*.42+ray.y*.32);
      color = mix(color, base * vec3(3.2,1.7,.76), dusk*.48);
    #elif defined(GLOW)
      color = base * (1.13+dusk*.6);
    #elif defined(PAVEMENT)
      vec2 grain = vP.xz;
      float pattern = noise(grain*.68)*.12 + noise(grain*3.)*.06;
      color *= .9 + pattern;
      vec3 r = reflect(ray,n);
      float spec = pow(max(0., dot(sun,r)), 8.);
      color += (.02+.13*spec)*vis*(.6+pattern*3.)*sunshine;
    #endif
    // A few stratified samples of the shadow volume make the light visible
    // in the salt haze between the tree crowns and the ground.
    #ifdef SCATTER
      float offset = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837))));
      float light = 0.;
      float reach = min(36.,dist);
      vec3 stepP = ray * reach / 8.;
      vec3 p = cameraPosition + offset * stepP;
      for(int i=0;i<8;i++){
        vec3 st = (lightMatrix * vec4(p,1.)).xyz*.5+.5;
        light += texture(shadeMap, st);
        p += stepP;
      }
      color += vec3(1.,.73,.34)*light*(.00036*reach)*(.45+pow(max(0.,dot(ray,sun)),3.));
    #endif
    color = atmosphere(color, ray, dist);
    color = (color-.47)*1.047+.47;
    color = mix(color, vec3(.99,.88,.68), .018);
    gl_FragColor = vec4(color,1.);
  }`

// Clouds and the sea share a horizon. Rays are intersected with the water
// plane so the specular highlights move correctly as the walker turns.
const backdrop = /* glsl */ `
  varying vec3 direction;
  uniform vec4 moorings[${boats.length}];
  ${air}
  float cloud(vec2 p){
    return noise(p)*.51 + noise(p*2.12)*.26 + noise(p*4.38)*.13 +
      noise(p*8.6)*.07 + noise(p*17.3)*.03;
  }
  float surface(vec2 p){
    float t = seconds*.33;
    return noise(p + vec2(t,.1*t))*.55
     + noise(p*2.8 - vec2(.4*t,-t))*.28 + noise(p*6.4 + t)*.17;
  }
  void main(){
    vec3 ray = normalize(direction);
    float s = max(dot(ray,sun),0.);
    vec3 col;
    if(ray.y<-.001){
      float t = (-2.2-cameraPosition.y)/ray.y;
      vec2 uv = cameraPosition.xz + ray.xz*t;
      vec2 p = uv * vec2(1.96,.47);
      float waves = surface(p);
      float ripples = surface(uv*vec2(6.6,2.1)+waves*1.41);
      float capillary = noise(uv*vec2(25.,9.)+ripples*2.7+seconds*.96);
      waves = .52*waves + .33*ripples + .15*capillary;
      float crest = smoothstep(.57,.74,waves);
      float glitter = max(0.,dot(normalize(ray.xz), normalize(sun.xz)));
      float sunlight = pow(glitter,10.);
      float sparkles = smoothstep(.745-sunlight*.14,.786-sunlight*.14,waves);
      vec3 nearSea = mix(vec3(.045,.44,.49),vec3(.19,.62,.65),waves);
      vec3 farSea = vec3(.095,.33,.50);
      col = mix(nearSea,farSea,smoothstep(8.,95.,t));
      col *= .6 + skyLight;
      col += (waves-.5)*.34 + crest*vec3(.18,.22,.24) + sunlight*vec3(.19,.134,.09);
      col = mix(col, vec3(.08,.14,.27), dusk*.38);
      // Reflect the tapered sails in a locally perturbed sea plane.
      vec2 view = normalize(ray.xz);
      for(int i=0;i<${boats.length};i++){
        vec4 boat=moorings[i];
        vec2 delta=boat.xy-cameraPosition.xz;
        float along=dot(view,delta);
        float across=dot(vec2(-view.y,view.x),delta)+(ripples-.5)*6.;
        float height=(along/t-1.)*(cameraPosition.y+2.2)+(waves-.5)*11.;
        float taper=clamp(1.-height/(boat.z*7.8),0.,1.);
        float sail=1.-smoothstep(.7,1.,abs(across)/max(.01,2.54*boat.z*taper));
        if(height>0.)col = mix(col, vec3(.97,.90,.80), sail*(.18+.31*taper)*ripples);
      }
      col = mix(col, horizon, .09 + .7*smoothstep(85.,740.,t));
      col += (1.25*sunlight + .28)*sparkles*vec3(1.,.98,.86);
      float edge = uv.x + 1.4*noise(uv*.5)+.52*sin(seconds*1.3+uv.y);
      col += smoothstep(.53,.87,noise(p*1.75+seconds*.4))*.47*(1.-smoothstep(13.,17.,edge));
    }else{
      col = sky(ray);
      vec2 p = ray.xz / (max(0.,ray.y) + .075) * 2.45 + vec2(seconds*.016,125.);
      float vapour = cloud(p);
      float highlight = cloud(p+sun.xz*.19)-vapour;
      vec3 cloudColor = mix(horizon, vec3(1.,.995,.95),.71+highlight*2.);
      cloudColor = mix(cloudColor,vec3(1.,.68,.54),dusk*.59);
      col = mix(col,cloudColor, smoothstep(.5,.71,vapour)*.86*smoothstep(.018,.18,ray.y));
      col += vec3(1.,.8,.47)*(.34*pow(s,26.)+.55*pow(s,170.)+.95*smoothstep(.99965,.99987,s));
    }
    gl_FragColor=vec4(col,1.);
  }`

export const times = [
  {
    title: '清晨',
    icon: 'sunrise',
    sun: [0.18, 0.39, -0.9],
    zenith: 0x679ed1,
    horizon: 0xffe6c8,
    mist: 0xf8e7d6,
    sunshine: [0.98, 0.77, 0.57],
    skyLight: [0.34, 0.4, 0.52],
    haze: 0.012,
    dusk: 0,
  },
  {
    title: '午後',
    icon: 'sun',
    sun: [1, 0.735, 0.32],
    zenith: 0x337ec1,
    horizon: 0xfff3db,
    mist: 0xffefd9,
    sunshine: [1.65, 1.19, 0.76],
    skyLight: [0.28, 0.34, 0.48],
    haze: 0.0065,
    dusk: 0,
  },
  {
    title: '黃昏',
    icon: 'sunset',
    sun: [0.72, 0.23, 0.69],
    zenith: 0x55669e,
    horizon: 0xffae76,
    mist: 0xefafa0,
    sunshine: [1.6, 0.68, 0.24],
    skyLight: [0.24, 0.21, 0.36],
    haze: 0.01,
    dusk: 1,
  },
]

function noiseTexture() {
  const values = new Uint8Array(256 * 256)
  for (let i = 0; i < values.length; i++) values[i] = random(0, 256)
  const map = new THREE.DataTexture(values, 256, 256, THREE.RedFormat)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  return map
}

export function lighting(renderer, scene, survey, textures, mobile) {
  const size = Math.min(renderer.capabilities.maxTextureSize, mobile ? 2048 : 4096)
  const shadow = new THREE.WebGLRenderTarget(size, size)
  const depth = (shadow.depthTexture = new THREE.DepthTexture(size, size))
  depth.compareFunction = THREE.LessEqualCompare
  depth.minFilter = depth.magFilter = THREE.LinearFilter
  const camera = new THREE.OrthographicCamera(-84, 84, 76, -76, 1, 285)
  const ao = new THREE.CanvasTexture(survey.ground.canvas)
  ao.flipY = false
  const env = {
    moorings: { value: boats.map((p) => new THREE.Vector4(...p)) },
    seconds: { value: 0 },
    shadeMap: { value: depth },
    groundAO: { value: ao },
    lightMatrix: { value: new THREE.Matrix4() },
    texel: { value: 1 / size },
    noiseMap: { value: noiseTexture() },
    sun: { value: new THREE.Vector3() },
    skyLight: { value: new THREE.Vector3() },
    sunshine: { value: new THREE.Vector3() },
    zenith: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    mist: { value: new THREE.Color() },
    haze: { value: 0 },
    dusk: { value: 0 },
  }
  const materials = {}
  const depthMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false })
  function material(name, texture, flags = [], order = 0) {
    const defines = Object.fromEntries(flags.map((x) => [x, 1]))
    if (texture) defines.TEXTURE = 1
    if (!mobile && !defines.CUTOUT) defines.SCATTER = 1
    const map = textures[texture]
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...env, detailMap: { value: map } },
      defines,
      side: THREE.DoubleSide,
      vertexShader: vertex,
      fragmentShader: fragment,
    })
    mat.userData.order = order
    mat.userData.depth = defines.CUTOUT
      ? new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map, alphaTest: 0.49, colorWrite: false })
      : depthMaterial
    materials[name] = mat
  }
  material('plain')
  material('glass', null, ['WINDOW'])
  material('glow', null, ['GLOW'])
  for (const name of ['stone', 'blocks', 'bark', 'roof', 'rock', 'lawn', 'sign1', 'sign2', 'number', 'name'])
    material(name, name)
  material('walk', 'walk', ['PAVEMENT'])
  material('road', 'road', ['PAVEMENT'])
  material('canopy', 'canopy', ['CUTOUT', 'LEAVES'], 2)
  material('pine', 'pine', ['CUTOUT', 'LEAVES'], 2)
  material('hedge', 'canopy', ['CUTOUT', 'SHRUB'], 1)
  material('fallen', 'fallen', ['CUTOUT'], 3)
  material('tufts', 'tufts', ['CUTOUT', 'SHRUB'], 2)
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: env,
      depthWrite: false,
      vertexShader: `
      varying vec3 direction;
      void main(){
        direction = vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position = vec4(position.xy,1.,1.);
      }`,
      fragmentShader: backdrop,
    }),
  )
  bg.frustumCulled = false
  bg.renderOrder = 8
  scene.add(bg)
  survey.build(scene, materials)

  const setTime = (index) => {
    const state = times[index]
    for (const key of ['sun', 'sunshine', 'skyLight']) env[key].value.fromArray(state[key])
    for (const key of ['zenith', 'horizon', 'mist'])
      env[key].value.setHex(state[key], THREE.LinearSRGBColorSpace)
    env.sun.value.normalize()
    env.dusk.value = state.dusk
    env.haze.value = state.haze
    const center = new THREE.Vector3(-31, 0, 4)
    camera.position.copy(env.sun.value).multiplyScalar(145).add(center)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    env.lightMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const previous = new Map()
    for (const mesh of scene.children) {
      previous.set(mesh, [mesh.material, mesh.visible])
      if (mesh.material?.userData.depth && !/^(fallen|tufts):/.test(mesh.name)) {
        mesh.material = mesh.material.userData.depth
      } else mesh.visible = false
    }
    renderer.setRenderTarget(shadow)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    for (const [mesh, [mat, visible]] of previous) {
      mesh.material = mat
      mesh.visible = visible
    }
  }
  setTime(1)
  return { setTime, env, sky: bg }
}
