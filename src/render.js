import * as THREE from 'three'

// In software WebGL the dense canopies are particularly costly. When the
// viewer stops, cache their colour AND depth so birds and falling leaves can
// still pass behind the buildings, and the water can continue moving.
export function makeRenderer(renderer, scene, camera, animated, sky) {
  if (animated === scene) return () => renderer.render(scene, camera)
  const makeTarget = (samples) =>
    new THREE.WebGLRenderTarget(1, 1, {
      samples,
      depthTexture: new THREE.DepthTexture(1, 1),
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    })
  const still = makeTarget(4),
    travel = makeTarget(0)
  const background = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: {
        frame: { value: still.texture },
        depth: { value: still.depthTexture },
      },
      vertexShader: `
      varying vec2 vUV;
      void main(){
        gl_Position=vec4(position.xy,0.,1.);
        vUV=uv;
      }`,
      fragmentShader: `
      varying vec2 vUV;
      uniform sampler2D frame,depth;
      void main(){
        gl_FragDepth=texture2D(depth,vUV).x;
        gl_FragColor=texture2D(frame,vUV);
      }`,
    }),
  )
  background.renderOrder = -5
  background.frustumCulled = false
  const movingSky = sky.clone()
  animated.add(background, movingSky)
  const { domElement: canvas } = renderer
  return (refresh, moving) => {
    if (refresh) {
      const target = moving ? travel : still
      background.material.uniforms.frame.value = target.texture
      background.material.uniforms.depth.value = target.depthTexture
      target.setSize(canvas.width, canvas.height)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
    }
    renderer.render(animated, camera)
  }
}
