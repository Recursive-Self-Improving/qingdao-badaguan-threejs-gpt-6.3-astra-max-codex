import * as THREE from 'three'
import { TAU, random, pick, rgb } from './geometry.js'

function floatingLeaves(scene, uniform, texture) {
  const geo = new THREE.BufferGeometry()
  const p = [],
    col = [],
    uv = [],
    seed = [],
    indices = []
  for (let i = 0; i < 445; i++) {
    const x = i < 236 ? random(-6, 6) : random(-70, -5)
    const z = i < 236 ? random(-51, 58) : pick([39, -24]) + random(-5, 5)
    const data = [random(0, 1), random(0.6, 1.3), random(0.044, 0.109)]
    const leaf = rgb(pick([0xffcc34, 0xef5714, 0xff8422, 0xffda49, 0xe3490e]))
    for (let j = 0; j < 4; j++) {
      p.push(x, 0, z)
      col.push(...leaf)
      seed.push(...data)
    }
    const k = i * 4
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
    uv.push(0, 0, 1, 0, 1, 1, 0, 1)
  }
  for (const [name, data] of Object.entries({ position: p, color: col, seed, uv })) {
    geo.setAttribute(name, new THREE.Float32BufferAttribute(data, name === 'uv' ? 2 : 3))
  }
  geo.setIndex(indices)
  const mat = new THREE.ShaderMaterial({
    uniforms: { time: uniform.seconds, leaf: { value: texture }, dusk: uniform.dusk },
    side: THREE.DoubleSide,
    vertexShader: `
      attribute vec3 color,seed;
      varying vec3 vColor;
      varying vec2 vUv;
      uniform float time;
      void main(){
        float t=time*seed.y;
        float phase=fract(seed.x+t*.089);
        float spin=seed.x*104.+t*1.72;
        vec3 p=position+vec3(.69*sin(spin)-phase*2.,7.87*(1.-phase)+.15*cos(spin*1.8),.64*cos(spin*.77));
        vec4 v=viewMatrix*vec4(p,1.);
        vec2 l=uv*2.-1.;
        l.x*=.6+.43*cos(spin*1.8);
        float size=seed.z*smoothstep(.22,1.94,p.y)*smoothstep(1.38,4.76,-v.z);
        v.xy+=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*l*size;
        vUv=uv;
        vColor=color*(1.08+.17*cos(spin));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `
      varying vec3 vColor;
      varying vec2 vUv;
      uniform sampler2D leaf;
      uniform float dusk;
      void main(){
        vec4 tex=texture2D(leaf,vUv);
        if(tex.a<.32)discard;
        gl_FragColor=vec4(tex.rgb*vColor*(1.-.25*dusk),1.);
      }`,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  scene.add(mesh)
}

function gulls(scene, env) {
  const flock = new THREE.BufferGeometry()
  const pts = [],
    flight = [],
    tones = []
  for (let i = 0; i < 14; i++) {
    const motion = [random(0, TAU), random(8, 19), random(0, 55) - 27]
    const pane = (a, b, c, tone) => {
      pts.push(...a, ...b, ...c)
      for (let j = 0; j < 3; j++) {
        flight.push(...motion)
        tones.push(tone)
      }
    }
    for (const s of [-1, 1]) {
      const root = [0, 0.02, -0.16],
        tail = [0, -0.03, 0.17],
        joint = [s * 0.36, 0, -0.115],
        tip = [s * 0.79, 0, 0.2]
      pane(root, joint, tail, 0.95)
      pane(joint, [s * 0.65, 0, 0.062], [s * 0.27, 0, 0.121], 0.87)
      pane([s * 0.65, 0, 0.062], tip, [s * 0.39, 0, 0.096], 0.27)
    }
    pane([0, 0.045, -0.32], [-0.078, 0, 0.25], [0.078, 0, 0.25], 1)
    pane([0, 0.059, -0.23], [0, -0.067, -0.079], [0, 0.0, 0.27], 0.84)
  }
  flock.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  flock.setAttribute('flight', new THREE.Float32BufferAttribute(flight, 3))
  flock.setAttribute('tone', new THREE.Float32BufferAttribute(tones, 1))
  const birds = new THREE.Mesh(
    flock,
    new THREE.ShaderMaterial({
      uniforms: { time: env.seconds },
      side: THREE.DoubleSide,
      vertexShader: `
      uniform float time;
      attribute vec3 flight;
      attribute float tone;
      varying float light;
      void main(){
        vec3 p=position;
        float a=flight.x+.146*time, flap=sin(time*5.2+flight.z)*smoothstep(-.1,.85,cos(time*.74+flight.z));
        float w=abs(p.x);
        p.y+=min(.37,w)*.38 - max(w-.37,0.)*.46+w*(flap*.51+.22*sin(a*5.)*sign(p.x));
        p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
        p+=vec3(29.+cos(a)*flight.y,8.4+sin(a*2.)*1.51+sin(flight.z)*2.8,flight.z-sin(a)*flight.y*1.31);
        light=tone*(.86+.15*flap);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `
      varying float light;
      void main(){gl_FragColor=vec4(vec3(.25,.28,.31)+vec3(.81,.8,.71)*light,1.);}
    `,
    }),
  )
  birds.frustumCulled = false
  scene.add(birds)
}

function lampGlow(scene, env, locations) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(locations.flat(), 3))
  const mat = new THREE.ShaderMaterial({
    uniforms: { dusk: env.dusk, scale: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float scale;
      void main(){
        vec4 v=viewMatrix*vec4(position,1.);
        v.z+=.44;
        gl_Position=projectionMatrix*v;
        gl_PointSize=scale*projectionMatrix[1][1]/-v.z;
      }`,
    fragmentShader: `
      uniform float dusk;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float halo=pow(max(0.,1.-r),3.)*(.29+dusk*.64);
        gl_FragColor=vec4(1.,.61,.21,halo);
      }`,
  })
  const glow = new THREE.Points(geo, mat)
  glow.onBeforeRender = (r) => {
    mat.uniforms.scale.value = r.domElement.height * 1.96
  }
  scene.add(glow)
}

export function animateLandscape(scene, env, textures, locations) {
  floatingLeaves(scene, env, textures.fallen)
  gulls(scene, env)
  lampGlow(scene, env, locations)
}
