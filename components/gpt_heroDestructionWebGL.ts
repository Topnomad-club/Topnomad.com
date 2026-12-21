const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform float uProgress;
  uniform vec2 uResolution;
  uniform vec3 uColor;
  uniform float uSpread;
  varying vec2 vUv;

  float Hash(vec2 p) {
    vec3 p2 = vec3(p.xy, 1.0);
    return fract(sin(dot(p2, vec3(37.1, 61.7, 12.4))) * 3758.5453123);
  }

  float noise(in vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f *= f * (3.0 - 2.0 * f);
    return mix(
      mix(Hash(i + vec2(0.0, 0.0)), Hash(i + vec2(1.0, 0.0)), f.x),
      mix(Hash(i + vec2(0.0, 1.0)), Hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    value += noise(p * 1.0) * 0.5;
    value += noise(p * 2.0) * 0.25;
    value += noise(p * 4.0) * 0.125;
    return value;
  }

  void main() {
    vec2 centeredUv = (vUv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
    float dissolveEdge = vUv.y - uProgress * 1.2;
    float noiseValue = fbm(centeredUv * 15.0);
    float distanceToEdge = dissolveEdge + noiseValue * uSpread;
    float pixelSize = 1.0 / uResolution.y;
    float alpha = 1.0 - smoothstep(-pixelSize, pixelSize, distanceToEdge);
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`;

type HeroDestructionRenderer = {
  destroy: () => void;
  isReady: () => boolean;
  resize: () => void;
  setProgress: (progress: number) => void;
};

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createHeroDestructionRenderer(
  canvas: HTMLCanvasElement,
  color = "#f6f3ed",
  options: { continuous?: boolean; pixelRatioCap?: number } = {},
): HeroDestructionRenderer {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });

  const noop = {
    destroy: () => undefined,
    isReady: () => false,
    resize: () => undefined,
    setProgress: () => undefined,
  };
  if (!gl) return noop;

  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) return noop;

  const program = gl.createProgram();
  if (!program) return noop;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return noop;

  const buffer = gl.createBuffer();
  if (!buffer) return noop;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const progressUniform = gl.getUniformLocation(program, "uProgress");
  const resolutionUniform = gl.getUniformLocation(program, "uResolution");
  const colorUniform = gl.getUniformLocation(program, "uColor");
  const spreadUniform = gl.getUniformLocation(program, "uSpread");

  gl.uniform1f(spreadUniform, 0.5);
  const normalizedColor = color.replace("#", "");
  const red = Number.parseInt(normalizedColor.slice(0, 2), 16) / 255;
  const green = Number.parseInt(normalizedColor.slice(2, 4), 16) / 255;
  const blue = Number.parseInt(normalizedColor.slice(4, 6), 16) / 255;
  gl.uniform3f(colorUniform, red, green, blue);

  let destroyed = false;
  let progress = 0;
  let animationFrame = 0;

  const render = () => {
    if (destroyed) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(progressUniform, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const animate = () => {
    render();
    if (!destroyed) animationFrame = requestAnimationFrame(animate);
  };

  const resize = () => {
    if (destroyed) return;
    const ratio = Math.min(window.devicePixelRatio || 1, options.pixelRatioCap ?? 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(resolutionUniform, width, height);
    render();
  };

  resize();
  // The hero retains its original loop. Section-boundary instances only draw
  // when their scroll progress or dimensions change, never while off screen.
  if (options.continuous !== false) animationFrame = requestAnimationFrame(animate);

  return {
    isReady() {
      return true;
    },
    setProgress(nextProgress) {
      progress = Math.max(0, Math.min(nextProgress, 1.35));
      render();
    },
    resize,
    destroy() {
      destroyed = true;
      if (animationFrame) cancelAnimationFrame(animationFrame);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    },
  };
}
