# AI Physiotherapy Frontend

## Overview

**AI Physiotherapy System** is a browser-based physiotherapy trainer that monitors exercises using the user's camera and a pre-recorded coach video.

* Real-time pose detection for coach video and user camera
* Angle-based feedback for elbows, knees, and back
* Skeleton overlay with lines connecting joints
* Feedback displayed as green/red depending on posture accuracy

This system is **purely frontend-based** and does **not require a backend**.

---

## Features

* Coach video frame-by-frame pose detection
* User real-time camera pose detection
* Angle-based AI feedback (elbows, knees, torso)
* Skeleton overlay (lines connecting joints)
* Color-coded feedback: green = correct posture, red = adjust joints
* Works entirely in-browser (no server needed)

---

## Folder Structure

```
ai-physio-frontend/
├── index.html          # Main frontend page
├── style.css           # Styles for layout, feedback colors
├── script.js           # JavaScript logic (MediaPipe + pose comparison)
└── videos/
    └── coach.mp4       # Pre-recorded coach video
```

---

## Libraries / Dependencies

* **MediaPipe Pose** for pose detection

  * CDN: [https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/pose.js](https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/pose.js)
* **MediaPipe Camera Utils** for processing video/webcam frames

  * CDN: [https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js](https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js)
* Modern browser with WebRTC (camera access) and ES6 support

> Note: No Node.js / backend required.

---

## How to Run

1. Download or clone the repository.
2. Ensure folder structure matches above.
3. Open `index.html` in a modern browser (Chrome, Edge, Firefox recommended).
4. Allow camera access when prompted.
5. Follow the coach video exercises.

   * Skeleton lines appear on camera feed.
   * Feedback appears below the videos.

**Feedback meanings:**

* Red text → joint needs adjustment
* Green text → posture is correct

---

## How It Works

1. **Coach Video Processing**: MediaPipe Pose detects landmarks frame-by-frame and stores keypoints as reference.
2. **User Camera Processing**: MediaPipe Pose detects user landmarks in real-time.
3. **Angle-Based Comparison**: Elbow, knee, and back angles are calculated and compared with coach angles.
4. **Skeleton Overlay**: Lines connect joints to create a clear visual skeleton.

---

## Customization

* Adjust thresholds in `script.js` for stricter/looser feedback:

```js
if(Math.abs(userRE-coachRE)>15) feedback.push('Straighten your right elbow');
```

* Change skeleton line color:

```js
ctx.strokeStyle = "red"; // or "green"
```

* Modify joint connections in `POSE_CONNECTIONS` array.

---

## Notes

* Works entirely in-browser
* Performance may vary based on device/camera resolution
* Optimal camera: straight front-facing, good lighting

---

## License

Open-source for personal and educational use.
