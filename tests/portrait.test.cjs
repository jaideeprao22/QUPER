const test = require("node:test");
const assert = require("node:assert/strict");
const {
  model, pose, vertexData, studio, raster, pointerPose, stepPose, TOP, SPAN, RAD
} = require("../sculpture.js");

test("a horizontal sweep covers 80% of the arc at any resolution", () => {
  for (const width of [360, 860, 1440, 2560]) {
    const left = pointerPose(0, 0, width, 900);
    const right = pointerPose(width, 900, width, 900);
    assert.equal(right.yaw - left.yaw, 104);
    assert.equal(pointerPose(width / 2, 450, width, 900).pitch, 0);
    assert.ok(left.pitch > right.pitch);
    assert.deepEqual(pointerPose(-1, -10, width, 900), left);
    assert.deepEqual(pointerPose(width + 1, 990, width, 900), right);
  }
});

test("easing converges without overshooting and handles reduced motion", () => {
  const target = { yaw: 42, pitch: -6 };
  const start = { yaw: -37, pitch: -1 };
  const a = { ...start };
  const b = { ...start };
  stepPose(a, target, 32);
  stepPose(b, target, 16);
  stepPose(b, target, 16);
  assert.ok(Math.abs(a.yaw - b.yaw) < 1e-8);
  let moving = true;
  for (let i = 0; i < 100 && moving; i++) {
    const old = a.yaw;
    moving = stepPose(a, target, 16);
    assert.ok(a.yaw >= old && a.yaw <= target.yaw);
  }
  assert.equal(moving, false);
  assert.deepEqual(a, target);
  assert.equal(stepPose(b, target, 16, true), false);
  assert.deepEqual(b, target);
});

test("both surfaces fit the unsigned-short index buffer and vertex layout", () => {
  const mesh = model();
  assert.ok(mesh.count * 2 <= 65536);
  assert.equal(mesh.triangles.length, mesh.rings * mesh.sides * 12);
  assert.ok(mesh.triangles.every(index => index < 2 * mesh.count));
  const attributes = vertexData(mesh);
  assert.equal(attributes.byteLength, 52 * mesh.count * 2);
  assert.ok(attributes.every(Number.isFinite));
  for (let i = 0; i < mesh.count * 2; i += 31) {
    assert.equal(attributes[i * 13 + 12], i >= mesh.count ? 1 : 0);
  }
});

test("the shoulders and crown stay framed at the limits of the controls", () => {
  const mesh = model();
  const buffer = new Float32Array(mesh.count * 12);
  for (const yaw of [-65, -37, 0, 42, 65]) {
    for (const pitch of [-6, 0, 6]) {
      pose(mesh, buffer, yaw * RAD, pitch * RAD);
      assert.ok(buffer.every(Number.isFinite));
      for (let i = 0; i < buffer.length; i += 6) {
        const y = buffer[i + 1];
        if (y < TOP - SPAN) continue;
        if (y >= TOP || Math.abs(buffer[i]) > SPAN * 1.13 / 2) {
          assert.fail("Out of frame at " + yaw + ", " + pitch);
        }
      }
    }
  }
});

test("the software renderer produces a transparent, visibly turning portrait", () => {
  const mesh = model(88, 80);
  const buffer = new Float32Array(mesh.count * 12);
  const size = 96;
  const map = studio(size);
  const width = 226, height = 200;
  function frame(degrees) {
    pose(mesh, buffer, degrees * RAD, 0);
    const pixels = new Uint8ClampedArray(width * height * 4);
    raster(mesh, buffer, pixels, new Float32Array(width * height),
      width, height, map, size, height / SPAN, TOP);
    return pixels;
  }
  const left = frame(-45), right = frame(45);
  const pixel = (x, y) => (y * width + x) * 4;
  assert.equal(left[pixel(0, 0) + 3], 0);
  assert.equal(left[pixel(113, 50) + 3], 255);
  assert.equal(left[pixel(113, 180) + 3], 255);
  let changed = 0, lit = 0;
  for (let p = 0; p < left.length; p += 4) {
    if (Math.abs(left[p + 2] - right[p + 2]) > 40) changed++;
    if (left[p + 2] > 180) lit++;
  }
  assert.ok(changed > 1000);
  assert.ok(lit > 200);
});
