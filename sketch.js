// 


// https://kylemcdonald.github.io/cv-examples/
// create your own generative graphics
// replacing the code inside genGraphics
// feel free to use graphics from here:
// https://www.openprocessing.org/

let capture;
let previousPixels;
let flow;
let step = 8;
let totalPhase = 0;

////////////////////////////////////////////////////////
function setup() {
  createCanvas(windowWidth, windowHeight);

  // 摄像头保持固定分辨率，方便 optical flow 稳定计算
  capture = createCapture(VIDEO);
  capture.size(640, 480);
  capture.hide();

  flow = new FlowCalculator(step);
}
////////////////////////////////////////////////////////
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
////////////////////////////////////////////////////////
function same(a1, a2, stride, n) {
  for (let i = 0; i < n; i += stride) {
    if (a1[i] != a2[i]) {
      return false;
    }
  }
  return true;
}
////////////////////////////////////////////////////////
function draw() {
  capture.loadPixels();

  if (capture.pixels.length > 0) {
    if (previousPixels) {
      previousPixels.loadPixels();

      // cheap way to ignore duplicate frames
      if (same(previousPixels.pixels, capture.pixels, 4, width)) {
        return;
      }

      // calculate optical flow
      flow.calculate(
        previousPixels.pixels,
        capture.pixels,
        capture.width,
        capture.height
      );
    } else {
      previousPixels = createImage(capture.width, capture.height);
    }

    previousPixels.copy(
      capture,
      0, 0, capture.width, capture.height,
      0, 0, capture.width, capture.height
    );

    // 先把摄像头画满整个屏幕
    image(capture, 0, 0, width, height);

    // 转灰度
    filter(GRAY);

    // 黑灰两色
    loadPixels();
    for (let i = 0; i < pixels.length; i += 4) {
      let bright = pixels[i];

      if (bright > 110) {
        pixels[i] = 160;
        pixels[i + 1] = 160;
        pixels[i + 2] = 160;
      } else {
        pixels[i] = 0;
        pixels[i + 1] = 0;
        pixels[i + 2] = 0;
      }
    }
    updatePixels();

    // code to visualise optical flow grid
    if (flow.flow && flow.flow.u != 0 && flow.flow.v != 0) {
      let gridThreshold = 10;

      // 把 optical flow 的 640x480 坐标映射到当前全屏 canvas
      let sx = width / capture.width;
      let sy = height / capture.height;

      for (let i = 0; i < flow.flow.zones.length; i++) {
        let zone = flow.flow.zones[i];

        if (abs(zone.u) > gridThreshold || abs(zone.v) > gridThreshold) {
          stroke(
            map(zone.u, -step, +step, 0, 255),
            map(zone.v, -step, +step, 0, 255),
            128
          );

          line(
            zone.x * sx,
            zone.y * sy,
            (zone.x + zone.u) * sx,
            (zone.y + zone.v) * sy
          );
        }
      }

      // flow.flow.u is a left to right action (x axis)
      // flow.flow.v is the up and down action (y axis)
      totalPhase += flow.flow.u * 5;

      genGraphics(totalPhase);
    }
  }
}
///////////////////////////////////////////////////////////////

function genGraphics(phase) {
  let num = 195;

  // 让螺旋整体跟随屏幕大小缩放
  let s = min(width / 640, height / 480);

  push();
  translate(width / 2, height / 2);
  scale(s);
  angleMode(DEGREES);
  noFill();

  for (let i = 0; i < num; i++) {
    let a = i * 6 + phase;
    let r = 18 + pow(i, 1.18) * 1.5;

    for (let k = 0; k < 4; k++) {
      let offset = map(k, 0, 3, -7, 7);

      let rootX = cos(a + offset) * r;
      let rootY = sin(a + offset) * r;

      let baseAngle =
        a + offset + sin(i * 4 + k * 20 + phase * 0.7) * 14;

      // 基础长度
      let baseLen = map(i, 0, num - 1, 36, 10);

      // 每根纤维随时间独立变长变短
      let lenWave = map(
        sin(phase * 1.8 + i * 10 + k * 35),
        -1, 1,
        0.3, 1.9
      );
      let hairLen = baseLen * lenWave;

      let px = rootX;
      let py = rootY;

      stroke(
        map(sin(a + k * 10 + phase), -1, 1, 210, 255),
        map(cos(a + phase * 0.6), -1, 1, 160, 245),
        255,
        220
      );

      let baseW = map(i, 0, num - 1, 3.2, 1.1);
      let wWave = map(
        sin(phase * 1.2 + i * 6 + k * 15),
        -1, 1,
        0.85, 1.2
      );
      strokeWeight(baseW * wWave);

      beginShape();
      curveVertex(px, py);

      let steps = 12;

      for (let j = 1; j <= steps; j++) {
        let t = j / steps;
        let localLen = hairLen / steps;

        let wiggle =
          sin(phase * 0.8 + i * 9 + k * 17 + j * 16) * map(t, 0, 1, 2, 10) +
          cos(phase * 0.5 + i * 6 + k * 11 + j * 9) * map(t, 0, 1, 1, 5);

        let ang = baseAngle + wiggle;

        px += cos(ang) * localLen;
        py += sin(ang) * localLen;

        curveVertex(px, py);
      }

      curveVertex(px, py);
      endShape();

      noStroke();
      fill(255, 220);
      circle(rootX, rootY, 1.8);
      noFill();
    }
  }

  pop();
}