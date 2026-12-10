
import { useEffect } from "react";
import type { RefObject } from "react";
import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

export type TrackingStats = {
  hands: number;
  fps: number;
  gesture: string;
  cursor: { x: number; y: number } | null;
  pinch: boolean;
};

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isActive: boolean;
  onStats: (stats: TrackingStats) => void;
};

const CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export default function HandTracker({
  videoRef,
  canvasRef,
  isActive,
  onStats,
}: Props) {
  useEffect(() => {
    if (!isActive) return;

    let landmarker: HandLandmarker | null = null;
    let animationId = 0;
    let cancelled = false;

    let lastVideoTime = -1;
    let lastFpsTime = performance.now();
    let lastStatsTime = 0;
    let frameCount = 0;
    let currentFps = 0;
    let pinchActive = false;

    const drawLandmarks = (
      hands: { x: number; y: number; z: number }[][],
      width: number,
      height: number
    ) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");

      if (!canvas || !ctx) return;

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);

      for (const hand of hands) {
        ctx.strokeStyle = "#39d5ff";
        ctx.lineWidth = Math.max(2, width / 240);
        ctx.lineCap = "round";

        for (const [start, end] of CONNECTIONS) {
          const a = hand[start];
          const b = hand[end];

          if (!a || !b) continue;

          ctx.beginPath();
          ctx.moveTo(a.x * width, a.y * height);
          ctx.lineTo(b.x * width, b.y * height);
          ctx.stroke();
        }

        hand.forEach((point, index) => {
          ctx.beginPath();
          ctx.arc(
            point.x * width,
            point.y * height,
            index === 8 || index === 4 ? 7 : 4,
            0,
            Math.PI * 2
          );

          ctx.fillStyle =
            index === 8
              ? "#ffcc4d"
              : index === 4
                ? "#ff7b7b"
                : "#ffffff";

          ctx.fill();
          ctx.strokeStyle = "#087da5";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      }
    };

    const initialize = async () => {
      try {
        onStats({
          hands: 0,
          fps: 0,
          gesture: "Loading AI model...",
          cursor: null,
          pinch: false,
        });

        const vision = await FilesetResolver.forVisionTasks(WASM_URL);

        const commonOptions = {
          runningMode: "VIDEO" as const,
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        };

        try {
          landmarker = await HandLandmarker.createFromOptions(vision, {
            ...commonOptions,
            baseOptions: {
              modelAssetPath: MODEL_URL,
              delegate: "GPU",
            },
          });
        } catch (error) {
          console.warn("GPU unavailable; using CPU.", error);

          landmarker = await HandLandmarker.createFromOptions(vision, {
            ...commonOptions,
            baseOptions: {
              modelAssetPath: MODEL_URL,
            },
          });
        }

        if (cancelled) {
          landmarker.close();
          landmarker = null;
          return;
        }

        const render = () => {
          if (cancelled || !landmarker) return;

          const video = videoRef.current;

          if (
            video &&
            video.readyState >= 2 &&
            video.videoWidth > 0 &&
            video.currentTime !== lastVideoTime
          ) {
            lastVideoTime = video.currentTime;

            try {
              const result = landmarker.detectForVideo(
                video,
                performance.now()
              );

              const hands = result.landmarks ?? [];

              drawLandmarks(
                hands,
                video.videoWidth,
                video.videoHeight
              );

              let cursor: { x: number; y: number } | null = null;
              let pinch = false;

              if (hands.length > 0) {
                const hand = hands[0];
                const indexTip = hand[8];
                const thumbTip = hand[4];

                if (indexTip && thumbTip) {
                  // Mirror X so the cursor feels natural.
                  cursor = {
                    x: Math.max(0, Math.min(1, 1 - indexTip.x)),
                    y: Math.max(0, Math.min(1, indexTip.y)),
                  };

                  const distance = Math.hypot(
                    indexTip.x - thumbTip.x,
                    indexTip.y - thumbTip.y
                  );

                  // Hysteresis helps prevent rapid pinch flickering.
                  pinchActive = pinchActive
                    ? distance < 0.075
                    : distance < 0.055;

                  pinch = pinchActive;
                }
              } else {
                pinchActive = false;
              }

              frameCount++;

              const now = performance.now();

              if (now - lastFpsTime >= 1000) {
                currentFps = Math.round(
                  (frameCount * 1000) / (now - lastFpsTime)
                );

                frameCount = 0;
                lastFpsTime = now;
              }

              // Send cursor updates frequently for responsive movement.
              if (now - lastStatsTime >= 50) {
                onStats({
                  hands: hands.length,
                  fps: currentFps,
                  gesture: pinch
                    ? "Pinch / Click"
                    : hands.length > 0
                      ? "Hand detected"
                      : "Show your hand",
                  cursor,
                  pinch,
                });

                lastStatsTime = now;
              }
            } catch (error) {
              console.error("Hand detection frame error:", error);
            }
          }

          animationId = requestAnimationFrame(render);
        };

        onStats({
          hands: 0,
          fps: 0,
          gesture: "Show your hand",
          cursor: null,
          pinch: false,
        });

        render();
      } catch (error) {
        console.error("Hand tracking initialization error:", error);

        if (!cancelled) {
          onStats({
            hands: 0,
            fps: 0,
            gesture: "Model loading failed",
            cursor: null,
            pinch: false,
          });
        }
      }
    };

    initialize();

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationId);
      landmarker?.close();
      landmarker = null;
    };
  }, [videoRef, canvasRef, isActive, onStats]);

  return null;
}
