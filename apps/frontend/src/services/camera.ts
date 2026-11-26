import { Camera } from '@mediapipe/camera_utils';

export const startCamera = (
  videoElement: HTMLVideoElement,
  onFrame: () => Promise<void>
): Camera => {
  const camera = new Camera(videoElement, {
    onFrame,
    width: 640,
    height: 480,
  });
  camera.start();
  return camera;
};