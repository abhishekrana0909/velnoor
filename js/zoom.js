// Cuts real close-ups out of the visitor's own photo. Face finding runs on the device.
const LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// area: [label, face-mesh points to centre on, crop size as a share of face width]
const AREAS = {
  forehead: ['Forehead', [151], .4],
  nose: ['Nose', [4], .34],
  cheeks: ['Cheek', [205, 425], .34],
  chin: ['Chin', [175], .34],
  under_eyes: ['Under eye', [230, 450], .27]
};

let landmarker;
async function load() {
  const { FaceLandmarker, FilesetResolver } = await import(LIB + '/vision_bundle.mjs');
  const files = await FilesetResolver.forVisionTasks(LIB + '/wasm');
  return FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL }, runningMode: 'IMAGE', numFaces: 1 });
}

// Returns { area: [{ label, src }] }, or null when no face can be located.
export async function closeUps(canvas) {
  try {
    landmarker ??= load();
    const face = (await landmarker).detect(canvas).faceLandmarks[0];
    if (!face) return null;
    const at = i => ({ x: face[i].x * canvas.width, y: face[i].y * canvas.height });
    const width = Math.hypot(at(454).x - at(234).x, at(454).y - at(234).y);
    const out = {};
    for (const [key, [label, points, share]] of Object.entries(AREAS)) {
      out[key] = points.map(i => {
        const side = width * share;
        const c = document.createElement('canvas');
        c.width = c.height = 320;
        c.getContext('2d').drawImage(canvas, at(i).x - side / 2, at(i).y - side / 2, side, side, 0, 0, 320, 320);
        return { label, src: c.toDataURL('image/jpeg', .9) };
      });
    }
    return out;
  } catch {
    landmarker = undefined;
    return null;
  }
}
