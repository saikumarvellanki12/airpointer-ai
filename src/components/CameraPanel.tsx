
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Camera, CameraOff, Hand } from "lucide-react";
import HandTracker, { type TrackingStats } from "./HandTracker";

type CameraPanelProps = {
  onTrackingUpdate: (stats: TrackingStats) => void;
};

const INITIAL_STATS: TrackingStats = {
  hands: 0,
  fps: 0,
  gesture: "Waiting",
  cursor: null,
  pinch: false,
};

export default function CameraPanel({
  onTrackingUpdate,
}: CameraPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);

  const [isActive, setIsActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [tracking, setTracking] = useState(INITIAL_STATS);

  const handleStats = useCallback(
    (stats: TrackingStats) => {
      setTracking(stats);
      onTrackingUpdate(stats);
    },
    [onTrackingUpdate]
  );

  const stopCamera = useCallback(() => {
    requestIdRef.current++;

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    setIsActive(false);
    setTracking({
      ...INITIAL_STATS,
      gesture: "Camera stopped",
    });

    onTrackingUpdate({
      ...INITIAL_STATS,
      gesture: "Camera stopped",
    });
  }, [onTrackingUpdate]);

  const startCamera = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      setCameraError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera requires localhost or HTTPS.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (requestId !== requestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = stream;

      const video = videoRef.current;

      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        return;
      }

      video.srcObject = stream;

      try {
        await video.play();
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          throw error;
        }
      }

      if (requestId !== requestIdRef.current) return;

      setIsActive(true);

      handleStats({
        ...INITIAL_STATS,
        gesture: "Starting AI...",
      });
    } catch (error) {
      if (requestId !== requestIdRef.current) return;

      console.error("Camera error:", error);

      setCameraError(
        error instanceof Error
          ? error.message
          : "Unable to access camera."
      );

      setIsActive(false);
    }
  }, [handleStats]);

  useEffect(() => {
    startCamera();

    return () => {
      requestIdRef.current++;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [startCamera]);

  return (
    <div className="camera-panel">
      <div className="camera-panel-header">
        <div>
          <span className="panel-eyebrow">INPUT DEVICE</span>
          <h3>Camera Preview</h3>
        </div>

        <span className={`camera-live ${isActive ? "active" : ""}`}>
          <span className="live-dot" />
          {isActive ? "Live" : "Offline"}
        </span>
      </div>

      <div className="camera-vision-container">
        <video ref={videoRef} autoPlay playsInline muted />

        <canvas
          ref={canvasRef}
          className="hand-landmark-canvas"
        />

        <div className="camera-status-label">
          {isActive ? "CAMERA ACTIVE" : "CAMERA OFF"}
        </div>
      </div>

      {cameraError && (
        <div className="camera-error">{cameraError}</div>
      )}

      <div className="tracking-status">
        <div className="tracking-item">
          <Hand size={16} />
          <span>Hands</span>
          <strong>{tracking.hands}</strong>
        </div>

        <div className="tracking-item">
          <span>FPS</span>
          <strong>{tracking.fps}</strong>
        </div>

        <div className="tracking-item gesture-status">
          <span>Gesture</span>
          <strong>{tracking.gesture}</strong>
        </div>
      </div>

      <button
        className={`camera-control-button ${
          isActive ? "stop" : "start"
        }`}
        onClick={isActive ? stopCamera : startCamera}
      >
        {isActive ? (
          <>
            <CameraOff size={17} />
            Stop Camera
          </>
        ) : (
          <>
            <Camera size={17} />
            Start Camera
          </>
        )}
      </button>

      <p className="camera-privacy-note">
        Your camera feed is processed locally in your browser.
      </p>

      {isActive && (
        <HandTracker
          videoRef={videoRef}
          canvasRef={canvasRef}
          isActive={isActive}
          onStats={handleStats}
        />
      )}
    </div>
  );
}
