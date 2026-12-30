(() => {
  "use strict";

  // Cross sections, bottom to top: height, half width, front depth, back depth.
  // The chin is forward of the neck. The crown rounds over the back of the skull.
  const skull = [
    [0, .001, .642, .64],
    [.008, .103, .729, .499],
    [.037, .202, .79, .349],
    [.092, .308, .815, .17],
    [.17, .411, .815, -.032],
    [.265, .5, .809, -.222],
    [.387, .565, .816, -.45],
    [.526, .614, .814, -.637],
    [.68, .675, .809, -.789],
    [.86, .716, .831, -.902],
    [1.04, .736, .848, -.966],
    [1.22, .747, .868, -.99],
    [1.403, .749, .857, -.972],
    [1.585, .721, .817, -.921],
    [1.749, .653, .733, -.835],
    [1.89, .552, .608, -.717],
    [2.003, .412, .449, -.553],
    [2.078, .239, .25, -.352],
    [2.11, .065, .018, -.127],
    [2.112, .001, -.053, -.055]
  ];

  const bust = [
    [-3.4, 2.61, 1.13, -.98],
    [-2.75, 2.488, 1.172, -.986],
    [-2.353, 2.372, 1.134, -.968],
    [-2.046, 2.272, 1.061, -.948],
    [-1.781, 2.22, .981, -.923],
    [-1.533, 2.178, .904, -.9],
    [-1.321, 2.108, .837, -.884],
    [-1.155, 1.996, .781, -.862],
    [-1.026, 1.839, .713, -.837],
    [-.942, 1.625, .646, -.796],
    [-.872, 1.377, .581, -.747],
    [-.761, 1.094, .509, -.693],
    [-.612, .819, .428, -.639],
    [-.469, .625, .361, -.595],
    [-.318, .526, .318, -.569],
    [-.123, .49, .309, -.563],
    [.105, .492, .316, -.57],
    [.323, .512, .334, -.589],
    [.546, .545, .363, -.61],
    [.82, .554, .365, -.62]
  ];

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const bell = t => Math.exp(-t * t);
  function smooth(a, b, value) {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // Uniform cubic B-spline through section measurements. Continuous curvature
  // keeps narrow highlights intact when they slide from one section to the next.
  function section(profile, u) {
    const s = u * (profile.length + 1) - 1;
    const i = Math.floor(s);
    const t = s - i;
    const row = n => profile[clamp(i + n, 0, profile.length - 1)];
    return row(0).map((v, k) => (
      row(-1)[k] * (1 - t) ** 3 +
      v * (4 - 6 * t * t + 3 * t ** 3) +
      row(1)[k] * (1 + 3 * t + 3 * t * t - 3 * t ** 3) +
      row(2)[k] * t ** 3
    ) / 6);
  }

  function features(x, y) {
    const a = Math.sqrt(.00027 + x*x);
    const g = (cx, cy, w, h) => bell((a - cx) / w) * bell((y - cy) / h);
    const brow = .044 * g(.29, 1.129 - .44 * (a - .255) ** 2, .256, .111);
    const eye = -.056 * g(.298, 1.021 + .115 * a, .204, .105);
    const cheek = .062 * g(.395, .804 + .17 * a, .21, .197)
                - .03 * g(.442, .595, .163, .135);
    const bridge = .121 * g(0, .842, .105, .256);
    const tip = .159 * g(0, .701, .112, .096)
              + .043 * g(.117, .662, .064, .046)
              - .018 * g(.068, .612, .06, .029);
    const mouth = .043 * g(0, .435, .294, .216)
                - .015 * g(0, .526, .039, .073);
    const line = .386 + .013 * bell((a - .057) / .06) + .011 * bell((a - .181) / .06);
    const lips = .032 * g(.046, line + .044, .132, .038)
               - .016 * g(0, line + .002, .166, .017)
               + .041 * g(0, .353, .143, .043)
               - .023 * g(.192, .4, .049, .037);
    const chin = .034 * g(0, .126, .182, .078) - .018 * g(0, .251, .137, .053);
    return brow + eye + cheek + bridge + tip + mouth + lips + chin;
  }

  function anatomy(x, y) {
    const a = Math.sqrt(.013 + x * x);
    const collar = -1.075 + .143 * a - .079 * bell((a - .33) / .443);
    const clavicle = .065 * bell((y - collar) / .13) * bell((a - .881) / .76)
                   - .052 * bell((y - collar - .14) / .112) * bell((a - .906) / .731);
    const throat = .054 * bell(a / .138) * bell((y + .188) / .344)
                 - .052 * bell(a / .156) * bell((y + .913) / .121);
    const tendon = .056 * bell((a - .365 - y * .29) / .107) * bell((y + .302) / .536);
    const chest = .141 * bell((a - .777) / .69) * bell((y + 1.956) / .59);
    const deltoid = .197 * bell((a - 1.923) / .386) * bell((y + 1.866) / .578)
                  - .118 * bell((a - 1.552 - .146 * (y + 1.9)) / .171) * smooth(-1.26, -2.06, y);
    return clavicle + throat + tendon + chest + deltoid;
  }

  // Two indexed surfaces share the same coordinate system. The head rotates
  // about the top of the spine while the neck distributes that rotation.
  function model(sides = 192, rings = 164) {
    const count = sides * (rings + 1);
    const positions = new Float32Array(count * 2 * 3);
    const triangles = new Uint16Array(sides * rings * 2 * 6);
    let vertex = 0;
    let face = 0;
    for (const profile of [bust, skull]) {
      const head = profile === skull;
      for (let i = 0; i <= rings; i++) {
        const [y, width, front, back] = section(profile, i / rings);
        const roundness = head ? 2 + .24 * bell((y - .913) / .573) : 2 + .78 * smooth(-.61, -1.54, y);
        for (let j = 0; j < sides; j++) {
          const theta = j * Math.PI * 2 / sides;
          const co = Math.cos(theta);
          const si = Math.sin(theta);
          const center = (front + back) * .5;
          let x = width * si;
          const depth = co * (1 + (roundness - 2) * si * si * .476);
          let z = center + (front - center) * (co > 0 ? depth : co);
          if (co > 0) z += (head ? features(x, y) : anatomy(x, y)) * smooth(0, .61, co);
          if (head) {
            x += Math.sign(si) * .04 * bell((z + .023 - .15 * (.9 - y)) / .103)
               * bell((y - .874) / .174) * smooth(.65, 1, Math.abs(si));
          }
          positions[3 * vertex] = x;
          positions[3 * vertex + 1] = y;
          positions[3 * vertex + 2] = z;
          if (i < rings) {
            const next = j + 1 < sides ? vertex + 1 : vertex - j;
            triangles[face++] = vertex;
            triangles[face++] = next;
            triangles[face++] = vertex + sides;
            triangles[face++] = next;
            triangles[face++] = next + sides;
            triangles[face++] = vertex + sides;
          }
          vertex++;
        }
      }
    }
    return { positions, triangles, sides, rings, count };
  }

  // Interleave the deformed position and reflection coordinates for Canvas and poster rendering.
  function pose(mesh, buffer, yaw, pitch) {
    const { positions, sides, count, rings } = mesh;
    for (let v = 0; v < 2 * count; v += sides) {
      const y = positions[v * 3 + 1];
      const weight = v >= count ? 1 : smooth(-.64, .36, y);
      const angle = yaw * (.17 + .83 * weight);
      const nod = pitch * weight;
      const sa = Math.sin(angle), ca = Math.cos(angle);
      const sn = Math.sin(nod), cn = Math.cos(nod);
      for (let j = v; j < v + sides; j++) {
        const x = positions[j * 3];
        const z = positions[j * 3 + 2] + .105;
        const depth = z * cn - (y - .42) * sn;
        buffer[j * 6] = ca * x + sa * depth;
        buffer[j * 6 + 1] = cn * (y - .42) + sn * z + .42;
        buffer[j * 6 + 2] = ca * depth - sa * x - .105;
      }
    }
    for (let v = 0; v < 2 * count; v++) {
      const index = v * 6;
      const row = Math.floor((v % count) / sides);
      const left = index + (v % sides === 0 ? sides - 1 : -1) * 6;
      const right = index + (v % sides === sides - 1 ? 1 - sides : 1) * 6;
      const up = index + (row === rings ? 0 : sides * 6);
      const down = index - (row === 0 ? 0 : sides * 6);
      const ax = buffer[right] - buffer[left];
      const ay = buffer[right + 1] - buffer[left + 1];
      const az = buffer[right + 2] - buffer[left + 2];
      const bx = buffer[up] - buffer[down];
      const by = buffer[up + 1] - buffer[down + 1];
      const bz = buffer[up + 2] - buffer[down + 2];
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      const size = Math.sqrt(nx*nx + ny*ny + nz*nz) || 1;
      const scale = 1 / Math.sqrt(size * (size + Math.max(0, nz)));
      buffer[index + 3] = nx * scale;
      buffer[index + 4] = ny * scale;
      if (v >= count) {
        const spot = bell((buffer[index] + .51 - buffer[index + 1] * .056 + .12 * Math.sin(yaw)) / .258);
        buffer[index + 5] = 1 + .84 * spot * bell((buffer[index + 1] - .776) / .64);
      } else {
        buffer[index + 5] = 0;
      }
    }
  }

  // Metallic brown with deep shadows and warm, pale reflections.
  const SPILL = [19, 10, 6];
  function metallicBrown(r, g, b, y, edge) {
    const intensity = .25 * r + .6 * g + .15 * b;
    const base = 72 + 34 * y;
    const tone = base + (271 - base) * intensity / (intensity + 24) - 95 * edge;
    const highlight = smooth(163, 265, tone);
    return [
      1.04 * tone - 36 + 38 * highlight + .06 * (r - intensity),
      .67 * tone - 26 + 104 * highlight + .06 * (g - intensity),
      .42 * tone - 14 + 130 * highlight + .06 * (b - intensity),
      255
    ];
  }

  // Studio lights mapped to a hemisphere of normals with an equal-area projection.
  function finish(x, y, head) {
    const r2 = x*x + y*y;
    const z = Math.max(0, 1 - r2);
    const edge = Math.exp(-z * 5.4);
    const top = smooth(-.08, .71, y);
    const pearl = edge * (.32 + .72 * top);
    const sky = .62 * bell((y - .64) / .29) + .34 * bell((x + .55) / .32);
    let r = sky * 18 + pearl * 139;
    let g = sky * 22 + pearl * 160;
    let b = sky * 38 + pearl * 227;

    const light = (value, red, green, blue) => {
      r += value * red;
      g += value * green;
      b += value * blue;
    };
    const softbox = (cx, cy, width, height, slope = 0) =>
      bell((x - cx + (y - cy) * slope) / width) * bell((y - cy) / height);

    if (head) light(softbox(.392, .035, .066, .251, -.22), 12, 21, 40);
    light(softbox(.699, .28, .091, .36, .335), 92, 103, 148);
    light(softbox(.692, .34, .021, .211, .405), 240, 243, 255);
    light(softbox(.84, -.285, .065, .28, -.245), 38, 90, 229);
    light(softbox(.907, -.213, .019, .147, -.22), 170, 232, 250);
    light(softbox(.47, -.314, .083, .166, -.231), 24, 41, 88);
    light(softbox(.487, -.338, .019, .073, -.201), 104, 153, 247);
    light(softbox(-.235, .61, .24, .072, -2), 38, 61, 113);
    light(softbox(-.27, .65, .084, .037, -2.2), 206, 224, 255);
    light(softbox(.32, .737, .103, .009, -.55), 149, 162, 206);
    light(softbox(-.86, .285, .024, .19, -.283), 207, 226, 255);
    if (head) light(softbox(-.232, .399, .129, .179, .524), 34, 62, 129);
    if (head) light(softbox(-.239, .395, .018, .056, .46), 232, 248, 255);
    light(softbox(-.756, -.174, .123, .51, -.25), 14, 43, 89);
    light(softbox(-.504, -.532, .19, .11, -.92), 25, 53, 116);
    light(softbox(.128, -.75, .346, .103, -.22), 18, 24, 39);
    light(softbox(.46, .569, .118, .187, -.38), 10, 13, 26);
    if (head) light(softbox(-.041, .33, .18, .154, -.38), 0, 12, 42);
    light(softbox(-.54, .172, .134, .329, -.32), 15, 13, 39);

    // Narrow dispersive strip, fanning into a violet pool at the edges.
    if (!head) {
      light(softbox(-.247, .357, .079, .079, .39), 7, 51, 138);
      light(softbox(-.24, .402, .018, .031, .24), 215, 235, 249);
      light(softbox(-.176, .245, .099, .029, -.81), 22, 55, 122);
      light(softbox(-.051, .061, .073, .22, -.19), 11, 16, 34);
      light(softbox(-.452, .051, .096, .313, -.25), 22, 61, 158);
      light(softbox(-.511, .151, .012, .119, -.175), 54, 131, 169);
      light(softbox(.463, .027, .111, .141, -.38), 13, 17, 41);
      light(softbox(.047, .522, .135, .069, -.415), 20, 31, 63);
      light(softbox(.044, .659, .045, .013, -.42), 255, 252, 230);
      return metallicBrown(r, g, b, y, edge);
    }
    const u = x + .513 - y * .461 + .071 * y * y;
    const power = bell((y + .015) / .36);
    light(bell((u + .061) / .17) * power, 175, 48, 72);
    light(bell((u - .127) / .158) * power, 5, 52, 254);
    light(bell((u - .047) / .103) * power, 0, 226, 177);
    light(bell((u + .073) / .068) * power, 255, 134, 10);
    light(bell((u + .011) / .052) * power, 243, 199, 116);
    return metallicBrown(r, g, b, y, edge);
  }

  function studio(width) {
    const map = new Uint8ClampedArray(width * width * 8);
    for (let j = 0; j < width; j++) {
      for (let i = 0; i < width; i++) {
        const x = (i + .5) / width * 2 - 1;
        const y = (j + .5) / width * 2 - 1;
        map.set(finish(x, y, true), (j * width + i) * 4);
        map.set(finish(x, y, false), ((width + j) * width + i) * 4);
      }
    }
    return map;
  }

  // Canvas fallback for browsers where creating a WebGL context is disabled.
  function raster(mesh, buffer, surface, depth, width, height, map, size, scale, top) {
    depth.fill(-Infinity);
    surface.fill(0);
    const { triangles } = mesh;
    for (let t = 0; t < triangles.length; t += 3) {
      const a = triangles[t] * 6;
      const b = triangles[t + 1] * 6;
      const c = triangles[t + 2] * 6;
      const ax = width * .5 + scale * buffer[a];
      const ay = scale * (top - buffer[a + 1]);
      const bx = width * .5 + scale * buffer[b];
      const by = scale * (top - buffer[b + 1]);
      const cx = width * .5 + scale * buffer[c];
      const cy = scale * (top - buffer[c + 1]);
      const det = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (det >= 0) continue;
      const x0 = Math.max(Math.ceil(Math.min(ax,bx,cx)), 0);
      const y0 = Math.max(Math.ceil(Math.min(ay,by,cy)), 0);
      const x1 = Math.min(Math.floor(Math.max(ax,bx,cx)), width - 1);
      const y1 = Math.min(Math.floor(Math.max(ay,by,cy)), height - 1);
      if (x1 < x0 || y1 < y0) continue;
      const iX = (cy - ay) / det, iY = (ax - cx) / det;
      const jX = (ay - by) / det, jY = (bx - ax) / det;
      for (let y = y0; y <= y1; y++) {
        let i = (x0 - ax) * iX + (y - ay) * iY;
        let j = (x0 - ax) * jX + (y - ay) * jY;
        for (let x = x0, p = y * width + x; x <= x1; x++, p++, i += iX, j += jX) {
          const k = 1 - i - j;
          if (i < -1e-5 || j < -1e-5 || k < -1e-5) continue;
          const z = buffer[a+2]*k + buffer[b+2]*i + buffer[c+2]*j;
          if (z < depth[p]) continue;
          depth[p] = z;
          const nx = buffer[a+3]*k + buffer[b+3]*i + buffer[c+3]*j;
          const ny = buffer[a+4]*k + buffer[b+4]*i + buffer[c+4]*j;
          const head = buffer[a+5] > 0;
          const u = clamp((.5 + nx * .5) * size - .5, 0, size-1.001);
          const v = clamp((.5 + ny * .5) * size - .5, 0, size-1.001);
          const texel = ((u|0) + ((v|0) + (head ? 0 : size)) * size) * 4;
          const dx = u % 1, dy = v % 1;
          const shade = head ? 1 : .93;
          const glow = Math.max(0, buffer[a+5]*k + buffer[b+5]*i + buffer[c+5]*j - 1);
          for (let channel = 0; channel < 3; channel++) {
            const t0 = texel + channel;
            const t1 = t0 + 4 * size;
            const row0 = map[t0] + (map[t0 + 4] - map[t0]) * dx;
            const row1 = map[t1] + (map[t1 + 4] - map[t1]) * dx;
            surface[p*4 + channel] = (row0 + (row1 - row0) * dy) * shade + glow * SPILL[channel];
          }
          surface[p*4+3] = 255;
        }
      }
    }
  }

  // Orthographic camera. These bounds are shared with the software path and poster.
  const TOP = 2.203;
  const SPAN = 4.52;
  const SIZE = 192;
  const RAD = Math.PI / 180;

  // Horizontal tangents lie within a ring and rotate with it. The two vertical
  // neighbors may rotate by different amounts, particularly along the neck.
  function vertexData({ positions, count, sides, rings }) {
    const data = new Float32Array(2 * count * 13);
    for (let index = 0; index < 2 * count; index++) {
      const row = Math.floor((index % count) / sides);
      const col = index % sides;
      const before = index - (col ? 1 : 1 - sides);
      const after = index + (col === sides - 1 ? 1 - sides : 1);
      const above = row === rings ? index : index + sides;
      const below = row === 0 ? index : index - sides;
      const start = index * 13;
      for (let k = 0; k < 3; k++) {
        data[start + k] = positions[3 * index + k];
        data[start + 3 + k] = positions[3 * after + k] - positions[3 * before + k];
        data[start + 6 + k] = positions[3 * above + k];
        data[start + 9 + k] = positions[3 * below + k];
      }
      data[start + 12] = index >= count ? 1 : 0;
    }
    return data;
  }

  function gpu(canvas, gl, mesh, atlas) {
    const program = gl.createProgram();
    function attach(kind, source) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, `
      attribute vec3 position;
      attribute vec3 tangent;
      attribute vec3 above;
      attribute vec3 below;
      attribute float head;
      uniform vec2 scale;
      uniform vec2 angles;
      varying mediump vec2 uv;
      varying mediump vec2 lighting;
      const vec3 pivot = vec3(0.0, 0.42, -0.105);

      mat3 joint(float y) {
        float weight = max(head, smoothstep(-0.64, 0.36, y));
        float yaw = angles.x * mix(0.17, 1.0, weight);
        float nod = angles.y * weight;
        float c = cos(yaw), s = sin(yaw), cn = cos(nod), sn = sin(nod);
        return mat3(c, 0.0, -s,  -s*sn, cn, -c*sn,  s*cn, sn, c*cn);
      }

      void main() {
        mat3 rotation = joint(position.y);
        vec3 p = rotation * (position - pivot) + pivot;
        vec3 vertical = joint(above.y) * (above - pivot) - joint(below.y) * (below - pivot);
        vec3 n = normalize(cross(rotation * tangent, vertical));
        uv = clamp(n.xy * inversesqrt(1.0 + max(n.z, 0.0)) * 0.5 + 0.5, 0.003, 0.997);
        uv.y = 0.5 * (uv.y + 1.0 - head);

        vec2 offset = vec2((p.x + 0.51 - p.y * 0.056 + 0.12 * sin(angles.x)) / 0.258,
                           (p.y - 0.776) / 0.64);
        lighting = vec2(mix(0.93, 1.0, head), head * 0.84 * exp(-dot(offset, offset)));
        gl_Position = vec4(p.x * scale.x, 1.0 + (p.y - ${TOP}) * scale.y, -p.z * 0.25, 1.0);
      }
    `);
    attach(gl.FRAGMENT_SHADER, `
      precision mediump float;
      uniform sampler2D atlas;
      varying mediump vec2 uv;
      varying mediump vec2 lighting;

      void main() {
        vec3 ink = texture2D(atlas, uv).rgb * lighting.x;
        vec3 spill = vec3(${SPILL.join(", ")}) * (lighting.y / 255.0);
        gl_FragColor = vec4(ink + spill, 1.0);
      }
    `);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const scale = gl.getUniformLocation(program, "scale");
    const angles = gl.getUniformLocation(program, "angles");

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.triangles, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertexData(mesh), gl.STATIC_DRAW);
    const inputs = ["position", "tangent", "above", "below", "head"];
    inputs.forEach((name, i) => {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, name === "head" ? 1 : 3, gl.FLOAT, false, 52, i * 12);
    });

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIZE, 2 * SIZE, 0,
      gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(atlas.buffer));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    return (yaw, pitch) => {
      const { width, height } = canvas;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(scale, 2 * height / width / SPAN, 2 / SPAN);
      gl.uniform2f(angles, yaw, pitch);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, mesh.triangles.length, gl.UNSIGNED_SHORT, 0);
    };
  }

  function software(canvas, mesh, atlas) {
    const buffer = new Float32Array(mesh.count * 2 * 6);
    const ctx = canvas.getContext("2d");
    let pixels;
    let depth;
    return (yaw, pitch) => {
      pose(mesh, buffer, yaw, pitch);
      const { width, height } = canvas;
      if (pixels?.width !== width || pixels.height !== height) {
        pixels = ctx.createImageData(width, height);
        depth = new Float32Array(width * height);
      }
      raster(mesh, buffer, pixels.data, depth, width, height, atlas, SIZE, height / SPAN, TOP);
      ctx.putImageData(pixels, 0, 0);
    };
  }

  function renderer(canvas, forceSoftware = false) {
    const gl = !forceSoftware && canvas.getContext("webgl", { alpha: true, antialias: true });
    const mesh = gl ? model() : model(120, 112);
    const atlas = studio(SIZE);
    const draw = gl ? gpu(canvas, gl, mesh, atlas) : software(canvas, mesh, atlas);

    return (yaw, pitch, height, moving) => {
      const cap = gl ? 1760 : moving ? 448 : 875;
      const h = Math.min(cap, Math.round(height * Math.min(2, window.devicePixelRatio || 1)));
      if (h < 1) return;
      if (canvas.height !== h) {
        canvas.height = h;
        canvas.width = Math.round(h * 1.13);
      }
      draw(yaw * RAD, pitch * RAD);
    };
  }

  const LIMIT = 65;
  const GAIN = LIMIT * 2 * .8;

  // Use the same angular distance per horizontal sweep at every window size.
  function pointerPose(x, y, width, height) {
    return {
      yaw: GAIN * (clamp(x / width, 0, 1) - .5) - 10,
      pitch: 6 - 12 * clamp(y / height, 0, 1)
    };
  }

  // Frame-rate independent easing, with an exact stop so an idle pose costs no frames.
  function stepPose(current, target, dt, immediate = false) {
    const mix = immediate ? 1 : 1 - Math.exp(-dt / 96);
    current.yaw += (target.yaw - current.yaw) * mix;
    current.pitch += (target.pitch - current.pitch) * mix;
    const distance = Math.abs(target.yaw - current.yaw) + Math.abs(target.pitch - current.pitch);
    if (distance <= .045) Object.assign(current, target);
    return distance > .045;
  }

  function start() {
    const figure = document.querySelector("#portrait");
    const stage = figure.querySelector(".sculpture");
    const controls = figure.querySelector(".motion-tools");
    const slider = controls.querySelector("input");
    const play = controls.querySelector("button");
    const dialog = document.querySelector("#brief");
    const compact = matchMedia("(max-width: 1023px), (pointer: coarse)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let canvas = stage.querySelector("canvas");
    let draw;
    let target = { yaw: Number(slider.value), pitch: -1 };
    let current = { ...target };
    let automatic = false;
    let userPlayback = false;
    let phase = 0;
    let drag;
    let height = stage.clientHeight;
    let visible = true;
    let frame = 0;
    let lastTime;

    function schedule() {
      if (!frame && visible && !document.hidden && !dialog.open) {
        frame = requestAnimationFrame(update);
      }
    }

    function setAutomatic(on) {
      if (automatic && !on) target = { ...current };
      automatic = on;
      if (on) phase = Math.asin(clamp((current.yaw + 7) / 48, -1, 1));
      play.classList.toggle("running", on);
      play.setAttribute("aria-label", on ? "Pause rotation" : "Start automatic rotation");
      lastTime = undefined;
      schedule();
    }

    function update(time) {
      frame = 0;
      if (!visible || document.hidden || dialog.open || !height) return;
      const dt = lastTime === undefined ? 16 : Math.min(time - lastTime, 64);
      lastTime = time;
      if (automatic) {
        phase += dt * .00059;
        target.yaw = -7 + Math.sin(phase) * 48;
        target.pitch = Math.sin(phase * 2) * 3;
      }
      const easing = stepPose(current, target, dt, reduced.matches && !automatic);
      const moving = automatic || easing;
      if (!moving) lastTime = undefined;
      draw(current.yaw, current.pitch, height, moving);
      stage.classList.add("ready");
      slider.value = Math.round(target.yaw);
      const degrees = Math.abs(Math.round(target.yaw));
      slider.setAttribute("aria-valuetext", degrees ? degrees + "° " + (target.yaw < 0 ? "left" : "right") : "Forward");
      if (moving) schedule();
    }

    function fallBack() {
      stage.classList.remove("ready");
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      draw = renderer(canvas, true);
      schedule();
    }

    try {
      draw = renderer(canvas);
      canvas.addEventListener("webglcontextlost", fallBack, { once: true });
    } catch {
      fallBack();
    }

    window.addEventListener("pointermove", event => {
      if (dialog.open || !event.isPrimary) return;
      if (drag) {
        if (event.pointerId !== drag.id) return;
        const dx = (event.clientX - drag.x) / stage.clientWidth;
        const dy = (drag.y - event.clientY) / height;
        if (!drag.active) {
          if (Math.abs(dx) < .012 || Math.abs(dy) > Math.abs(dx)) return;
          drag.active = true;
          setAutomatic(false);
        }
        target.yaw = clamp(drag.yaw + dx * 165, -LIMIT, LIMIT);
        target.pitch = clamp(drag.pitch + dy * 25, -6, 6);
      } else {
        if (event.pointerType !== "mouse" || reduced.matches || controls.contains(event.target)) return;
        if (automatic && userPlayback) return;
        if (automatic) setAutomatic(false);
        target = pointerPose(event.clientX, event.clientY, window.innerWidth, window.innerHeight);
      }
      schedule();
    }, { passive: true });

    stage.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      stage.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ...current };
    });
    stage.addEventListener("lostpointercapture", () => { drag = null; });
    slider.addEventListener("input", () => {
      setAutomatic(false);
      target = { yaw: Number(slider.value), pitch: 0 };
    });
    play.addEventListener("click", () => {
      userPlayback = true;
      setAutomatic(!automatic);
    });

    document.addEventListener("visibilitychange", schedule);
    dialog.addEventListener("close", schedule);
    new ResizeObserver(entries => {
      height = entries[0].contentRect.height;
      schedule();
    }).observe(stage);
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }).observe(figure);

    const followPreferences = () => {
      userPlayback = false;
      setAutomatic(compact.matches && !reduced.matches);
    };
    compact.addEventListener("change", followPreferences);
    reduced.addEventListener("change", followPreferences);
    controls.hidden = false;
    followPreferences();
  }

  // Export the same geometry and rasterizer for offline checks.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { model, pose, vertexData, studio, raster, pointerPose, stepPose, TOP, SPAN, SIZE, RAD };
  } else {
    start();
  }
})();
