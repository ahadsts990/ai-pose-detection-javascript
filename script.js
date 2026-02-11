// pose landmarks
const POSE_CONNECTIONS = [
  [11, 13], [13, 15],      // Left arm
  [12, 14], [14, 16],      // Right arm
  [23, 25], [25, 27],      // Left leg
  [24, 26], [26, 28],      // Right leg
  [11, 12], [23, 24], [11, 23], [12, 24], // Shoulders and hips
  [0, 1], [1, 2], [2, 3], [3, 7],   // Face/Head optional
  [0, 4], [4, 5], [5, 6], [6, 8]    // Face/Head optional
];

const coachVideo = document.getElementById("coachVideo");
let coachLandmarks = null;

// --- Coach Pose Setup ---
const coachPose = new Pose({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}` });
coachPose.setOptions({ modelComplexity: 1, smoothLandmarks: true });

coachPose.onResults(results => {
  if (results.poseLandmarks) {
    coachLandmarks = results.poseLandmarks.map(l => ({ x: l.x, y: l.y, z: l.z }));
  }
});

// Process coach video frames manually
coachVideo.addEventListener('play', () => {
  const processCoachFrame = async () => {
    if (!coachVideo.paused && !coachVideo.ended) {
      await coachPose.send({ image: coachVideo });
      requestAnimationFrame(processCoachFrame);
    }
  }
  processCoachFrame();
});

// --- User Pose Setup ---
const videoElement = document.getElementById("userVideo");
const canvasElement = document.getElementById("overlay");
const ctx = canvasElement.getContext("2d");
const feedbackEl = document.getElementById("feedback");

const userPose = new Pose({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}` });
userPose.setOptions({ modelComplexity: 1, smoothLandmarks: true });
userPose.onResults(onUserResults);

navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    videoElement.srcObject = stream;
    videoElement.play();
  });

const userCamera = new Camera(videoElement, {
  onFrame: async () => { await userPose.send({ image: videoElement }); },
  width: 320,
  height: 240
});
userCamera.start();

// --- Utility: Angle between 3 points ---
function getAngle(A, B, C) {
  const AB = { x: A.x - B.x, y: A.y - B.y };
  const CB = { x: C.x - B.x, y: C.y - B.y };
  const dot = AB.x * CB.x + AB.y * CB.y;
  const mag = Math.sqrt(AB.x ** 2 + AB.y ** 2) * Math.sqrt(CB.x ** 2 + CB.y ** 2);
  const angle = Math.acos(dot / mag);
  return angle * 180 / Math.PI;
}

// --- User Results + Comparison ---
function onUserResults(results) {
  ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

  if (!results.poseLandmarks || !coachLandmarks) return;

  // Draw skeleton lines
  for (let conn of POSE_CONNECTIONS) {
    const [i, j] = conn;
    const a = results.poseLandmarks[i];
    const b = results.poseLandmarks[j];
    ctx.beginPath();
    ctx.moveTo(a.x * canvasElement.width, a.y * canvasElement.height);
    ctx.lineTo(b.x * canvasElement.width, b.y * canvasElement.height);
    ctx.strokeStyle = "red";  // color of skeleton lines
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Optional: draw landmarks dots
  /*
  for(let lm of results.poseLandmarks){
    ctx.beginPath();
    ctx.arc(lm.x*canvasElement.width, lm.y*canvasElement.height, 3, 0, 2*Math.PI);
    ctx.fillStyle = "blue";
    ctx.fill();
  }
  */

  // Feedback
  const feedback = compareAngles(results.poseLandmarks, coachLandmarks);
  feedbackEl.innerHTML = feedback.join("<br>");
}

// --- Angle-based Feedback ---
function compareAngles(user, coach) {
  const feedback = [];

  // Right elbow
  const userRE = getAngle(user[12], user[14], user[16]);
  const coachRE = getAngle(coach[12], coach[14], coach[16]);
  if (Math.abs(userRE - coachRE) > 15) feedback.push('<span class="feedback-bad">Straighten your right elbow</span>');

  // Left elbow
  const userLE = getAngle(user[11], user[13], user[15]);
  const coachLE = getAngle(coach[11], coach[13], coach[15]);
  if (Math.abs(userLE - coachLE) > 15) feedback.push('<span class="feedback-bad">Straighten your left elbow</span>');

  // Right knee
  const userRK = getAngle(user[24], user[26], user[28]);
  const coachRK = getAngle(coach[24], coach[26], coach[28]);
  if (Math.abs(userRK - coachRK) > 15) feedback.push('<span class="feedback-bad">Straighten your right knee</span>');

  // Left knee
  const userLK = getAngle(user[23], user[25], user[27]);
  const coachLK = getAngle(coach[23], coach[25], coach[27]);
  if (Math.abs(userLK - coachLK) > 15) feedback.push('<span class="feedback-bad">Straighten your left knee</span>');

  // Back / torso posture
  const userBack = Math.abs(user[11].y - user[23].y);
  const coachBack = Math.abs(coach[11].y - coach[23].y);
  if (Math.abs(userBack - coachBack) > 0.05) feedback.push('<span class="feedback-bad">Sit / Stand up straight</span>');

  if (feedback.length === 0) feedback.push('<span class="feedback-good">Perfect! You’re following the coach</span>');

  return feedback;
}
