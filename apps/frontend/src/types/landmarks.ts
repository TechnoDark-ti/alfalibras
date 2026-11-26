export interface Landmark3D {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface LandmarkFrame {
  frame_id: number;
  timestamp: number;
  pose: Landmark3D[];
  left_hand: Landmark3D[];
  right_hand: Landmark3D[];
  face: Landmark3D[];
}