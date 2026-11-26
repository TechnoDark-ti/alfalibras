import { Holistic, Results } from '@mediapipe/holistic';

export const createHolisticTracker = (onResults: (results: Results) => void): Holistic => {
  const holistic = new Holistic({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`,
  });

  holistic.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  holistic.onResults(onResults);
  return holistic;
};