
import { useEffect, useRef, useState } from "react";
import {
  Circle,
  Square,
  Star,
  MousePointer2,
  Hand,
  Pencil,
  Eraser,
  Trash2,
  Download,
} from "lucide-react";

import type { TrackingStats } from "./HandTracker";

type PlaygroundProps = {
  tracking: TrackingStats;
};

type Position = {
  x: number;
  y: number;
};

type Point = {
  x: number;
  y: number;
};

const COLORS = [
  "#38d9ff",
  "#ffffff",
  "#ff5577",
  "#ffcc4d",
  "#57e389",
  "#b58cff",
  "#ff914d",
];

export default function Playground({ tracking }: PlaygroundProps) {
  const [mode, setMode] = useState<"mouse" | "drawing">("mouse");

  // Mouse demo state
  const workspaceRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLButtonElement>(null);
  const squareRef = useRef<HTMLButtonElement>(null);
  const starRef = useRef<HTMLButtonElement>(null);

  const previousPinch = useRef(false);
  const dragging = useRef(false);

  const [selected, setSelected] = useState("Circle");
  const [clickEvents, setClickEvents] = useState(0);
  const [objectPosition, setObjectPosition] = useState<Position>({
    x: 50,
    y: 76,
  });
  const [isDragging, setIsDragging] = useState(false);

  // Air drawing state
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastPointRef = useRef<Point | null>(null);

  const [brushColor, setBrushColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(5);
  const [isErasing, setIsErasing] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState(0);

  const cursor = tracking.cursor;

  const handleButtonClick = (name: string) => {
    setSelected(name);
    setClickEvents((count) => count + 1);
  };

  // Existing mouse playground gesture controls
  useEffect(() => {
    if (mode !== "mouse") return;

    if (!tracking.pinch) {
      dragging.current = false;
      setIsDragging(false);
      previousPinch.current = false;
      return;
    }

    if (!cursor || !workspaceRef.current) return;

    const workspace = workspaceRef.current;
    const rect = workspace.getBoundingClientRect();

    const x = cursor.x * rect.width;
    const y = cursor.y * rect.height;

    if (dragging.current) {
      setObjectPosition({
        x: Math.max(5, Math.min(95, (x / rect.width) * 100)),
        y: Math.max(8, Math.min(92, (y / rect.height) * 100)),
      });
      return;
    }

    if (previousPinch.current) return;

    previousPinch.current = true;

    const objectX = (objectPosition.x / 100) * rect.width;
    const objectY = (objectPosition.y / 100) * rect.height;

    if (Math.hypot(x - objectX, y - objectY) < 55) {
      dragging.current = true;
      setIsDragging(true);
      return;
    }

    const buttons = [
      { ref: circleRef, name: "Circle" },
      { ref: squareRef, name: "Square" },
      { ref: starRef, name: "Star" },
    ];

    for (const button of buttons) {
      const element = button.ref.current;
      if (!element) continue;

      const buttonRect = element.getBoundingClientRect();

      const inside =
        x + rect.left >= buttonRect.left &&
        x + rect.left <= buttonRect.right &&
        y + rect.top >= buttonRect.top &&
        y + rect.top <= buttonRect.bottom;

      if (inside) {
        handleButtonClick(button.name);
        break;
      }
    }
  }, [mode, tracking.pinch, cursor, objectPosition]);

  // Prepare the drawing canvas at the correct resolution.
  useEffect(() => {
    if (mode !== "drawing") return;

    const canvas = drawingCanvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (!rect.width || !rect.height) return;

      const oldCanvas = document.createElement("canvas");
      oldCanvas.width = canvas.width;
      oldCanvas.height = canvas.height;

      if (oldCanvas.width && oldCanvas.height) {
        const oldContext = oldCanvas.getContext("2d");
        oldContext?.drawImage(canvas, 0, 0);
      }

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (oldCanvas.width && oldCanvas.height) {
        ctx.drawImage(
          oldCanvas,
          0,
          0,
          oldCanvas.width,
          oldCanvas.height,
          0,
          0,
          rect.width,
          rect.height
        );
      }
    };

    resizeCanvas();

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [mode]);

  // Draw while the user is pinching.
  useEffect(() => {
    if (mode !== "drawing") {
      lastPointRef.current = null;
      setIsDrawing(false);
      return;
    }

    if (!tracking.pinch || !cursor) {
      lastPointRef.current = null;
      setIsDrawing(false);
      return;
    }

    const canvas = drawingCanvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx || !rect.width || !rect.height) return;

    const point: Point = {
      x: cursor.x * rect.width,
      y: cursor.y * rect.height,
    };

    setIsDrawing(true);

    ctx.save();
    ctx.beginPath();
    ctx.lineWidth = isErasing ? brushSize * 4 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isErasing) {
      ctx.globalCompositeOperation = "destination-out";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = brushColor;
    }

    if (!lastPointRef.current) {
      setStrokes((count) => count + 1);
    }

    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(point.x, point.y);
    } else {
      ctx.moveTo(point.x, point.y);
      ctx.lineTo(point.x + 0.1, point.y + 0.1);
    }

    ctx.stroke();
    ctx.restore();

    lastPointRef.current = point;
  }, [
    mode,
    tracking.pinch,
    cursor,
    brushColor,
    brushSize,
    isErasing,
  ]);

  // Reset the previous drawing point when leaving drawing mode.
  useEffect(() => {
    if (mode === "drawing") {
      lastPointRef.current = null;
    }
  }, [mode]);

  const clearDrawing = () => {
    const canvas = drawingCanvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    lastPointRef.current = null;
    setStrokes(0);
  };


  const downloadDrawing = () => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = "airpointer-drawing.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="playground-panel">
      <div className="playground-header">
        <div>
          <span className="panel-eyebrow">
            INTERACTIVE WORKSPACE
          </span>
          <h3>Air Playground</h3>
        </div>

        <span className="demo-tag">
          {mode === "mouse" ? "Mouse Demo" : "Air Drawing"}
        </span>
      </div>

      <div className="air-mode-tabs">
        <button
          className={mode === "mouse" ? "active" : ""}
          onClick={() => setMode("mouse")}
        >
          <MousePointer2 size={15} />
          Mouse Demo
        </button>

        <button
          className={mode === "drawing" ? "active" : ""}
          onClick={() => setMode("drawing")}
        >
          <Pencil size={15} />
          Air Drawing
        </button>
      </div>

      {mode === "mouse" ? (
        <>
          <div className="playground-area" ref={workspaceRef}>
            {!cursor && (
              <div className="playground-welcome">
                <h3>Welcome to AirPointer</h3>
                <p>Show your hand to start controlling the cursor.</p>
              </div>
            )}

            {cursor && (
              <div
                className={`air-cursor ${
                  tracking.pinch ? "pinching" : ""
                }`}
                style={{
                  left: `${cursor.x * 100}%`,
                  top: `${cursor.y * 100}%`,
                }}
              >
                <MousePointer2 size={28} />
              </div>
            )}

            <div className="playground-controls">
              <button
                ref={circleRef}
                className={`playground-button ${
                  selected === "Circle" ? "selected" : ""
                }`}
                onClick={() => handleButtonClick("Circle")}
              >
                <Circle size={20} />
                Circle
              </button>

              <button
                ref={squareRef}
                className={`playground-button ${
                  selected === "Square" ? "selected" : ""
                }`}
                onClick={() => handleButtonClick("Square")}
              >
                <Square size={20} />
                Square
              </button>

              <button
                ref={starRef}
                className={`playground-button ${
                  selected === "Star" ? "selected" : ""
                }`}
                onClick={() => handleButtonClick("Star")}
              >
                <Star size={20} />
                Star
              </button>
            </div>

            <div className="selection-message">
              You selected: {selected}
            </div>

            <div
              className={`air-drag-object ${
                isDragging ? "dragging" : ""
              }`}
              style={{
                left: `${objectPosition.x}%`,
                top: `${objectPosition.y}%`,
              }}
            >
              <Hand size={19} />
              <span>{isDragging ? "Dragging" : "Drag me"}</span>
            </div>

            {tracking.pinch && cursor && (
              <div className="pinch-indicator">
                PINCH ACTIVE
              </div>
            )}
          </div>

          <div className="playground-footer">
            <span>Click events: {clickEvents}</span>
            <span>
              {cursor
                ? `X: ${Math.round(cursor.x * 100)}% · Y: ${Math.round(
                    cursor.y * 100
                  )}%`
                : "Waiting for hand"}
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="drawing-toolbar">
            <div className="drawing-colors">
              {COLORS.map((color) => (
                <button
                  key={color}
                  className={`color-swatch ${
                    brushColor === color && !isErasing ? "active" : ""
                  }`}
                  style={{ background: color }}
                  onClick={() => {
                    setBrushColor(color);
                    setIsErasing(false);
                  }}
                  aria-label={`Select ${color}`}
                  title={`Select ${color}`}
                />
              ))}
            </div>

            <div className="brush-controls">
              <label htmlFor="brush-size">
                Brush: {brushSize}px
              </label>

              <input
                id="brush-size"
                type="range"
                min="2"
                max="20"
                value={brushSize}
                onChange={(event) =>
                  setBrushSize(Number(event.target.value))
                }
              />
            </div>

            <div className="drawing-actions">
              <button
                className={`tool-button ${isErasing ? "active" : ""}`}
                onClick={() => setIsErasing((value) => !value)}
                title="Toggle eraser"
              >
                <Eraser size={16} />
                Eraser
              </button>

              <button
                className="tool-button"
                onClick={clearDrawing}
                title="Clear canvas"
              >
                <Trash2 size={16} />
                Clear
              </button>

              <button
                className="tool-button save"
                onClick={downloadDrawing}
                title="Download PNG"
              >
                <Download size={16} />
                Save
              </button>
            </div>
          </div>

          <div className="drawing-canvas-container">
            <canvas
              ref={drawingCanvasRef}
              className="air-drawing-canvas"
            />

            {!isDrawing && strokes === 0 && (
              <div className="drawing-instructions">
                <Pencil size={28} />
                <h3>Air Drawing Studio</h3>
                <p>
                  Pinch your thumb and index finger to start drawing.
                </p>
                <p>Release your fingers to stop drawing.</p>
              </div>
            )}

            {cursor && (
              <div
                className={`drawing-cursor ${
                  tracking.pinch ? "active" : ""
                }`}
                style={{
                  left: `${cursor.x * 100}%`,
                  top: `${cursor.y * 100}%`,
                }}
              />
            )}

            <div className="drawing-live-status">
              {tracking.pinch
                ? isErasing
                  ? "ERASING"
                  : "DRAWING"
                : "READY"}
            </div>
          </div>

          <div className="drawing-footer">
            <span>
              {tracking.pinch
                ? "Keep pinching and move your finger"
                : "Pinch to start drawing"}
            </span>

            <span>
              {tracking.hands} hand · {tracking.fps} FPS
            </span>
          </div>
        </>
      )}
    </div>
  );
}
