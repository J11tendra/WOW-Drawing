// import React, { useRef, useState, useEffect } from "react";
// import { HexColorPicker } from "react-colorful";
// import "./DrawingTool.css";

// // Change this to your overlay image path (should be public or imported)
// const OVERLAY_IMAGE_SRC = "/drawing.png";

// const TOOLS = [
//   {
//     name: "Pencil",
//     color: "#fff",
//     width: 2,
//     cursor: "/pencil.png",
//     icon: "/pencil.svg",
//   },
//   {
//     name: "Brush",
//     color: "#fff",
//     width: 8,
//     cursor: "/brush.png",
//     icon: "/brush.svg",
//   },
//   {
//     name: "Marker",
//     color: "#fff",
//     width: 16,
//     cursor: "/marker.png",
//     icon: "/marker.svg",
//   },
//   {
//     name: "Eraser",
//     color: "#fff",
//     width: 24,
//     cursor: "/eraser.png",
//     icon: "/eraser.svg",
//   },
// ];
// const COLORS = ["#222", "#36e2ea", "#e85fc1", "#ff3c3c", "#6dff3c", "#fff"];

// export default function DrawingTool() {
//   const canvasRef = useRef(null);
//   const [toolIdx, setToolIdx] = useState(0);
//   const [color, setColor] = useState(COLORS[0]);
//   const [isDrawing, setIsDrawing] = useState(false);
//   const [lastPoint, setLastPoint] = useState(null);
//   const [lines, setLines] = useState([]);
//   const [history, setHistory] = useState([]);
//   const [showColorPicker, setShowColorPicker] = useState(false);
//   const colorPickerRef = useRef(null);

//   // SHOW/HIDE image overlay state
//   const [showOverlay, setShowOverlay] = useState(true);

//   // Handle fullscreen canvas size
//   useEffect(() => {
//     function resizeCanvas() {
//       const canvas = canvasRef.current;
//       if (!canvas) return;
//       const dpr = window.devicePixelRatio || 1;
//       canvas.width = window.innerWidth * dpr;
//       canvas.height = window.innerHeight * dpr;
//       canvas.style.width = window.innerWidth + "px";
//       canvas.style.height = window.innerHeight + "px";
//       redrawAllLines();
//     }
//     window.addEventListener("resize", resizeCanvas);
//     resizeCanvas();
//     return () => window.removeEventListener("resize", resizeCanvas);
//     // eslint-disable-next-line
//   }, []);

//   const redrawAllLines = () => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
//     const ctx = canvas.getContext("2d");
//     const dpr = window.devicePixelRatio || 1;
//     ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
//     ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
//     lines.forEach((line) => {
//       ctx.strokeStyle = line.color;
//       ctx.lineWidth = line.width;
//       ctx.lineCap = "round";
//       ctx.globalAlpha = line.color === "#fff" ? 1 : 0.95;
//       const points = line.points;
//       if (points.length < 2) {
//         // Draw a dot for a single point
//         ctx.beginPath();
//         ctx.arc(points[0][0], points[0][1], ctx.lineWidth / 2, 0, Math.PI * 2);
//         ctx.fillStyle = line.color;
//         ctx.globalAlpha = 1;
//         ctx.fill();
//         return;
//       }
//       ctx.beginPath();
//       ctx.moveTo(points[0][0], points[0][1]);
//       for (let i = 1; i < points.length - 1; i++) {
//         const xc = (points[i][0] + points[i + 1][0]) / 2;
//         const yc = (points[i][1] + points[i + 1][1]) / 2;
//         ctx.quadraticCurveTo(points[i][0], points[i][1], xc, yc);
//       }
//       // last segment
//       ctx.quadraticCurveTo(
//         points[points.length - 1][0],
//         points[points.length - 1][1],
//         points[points.length - 1][0],
//         points[points.length - 1][1]
//       );
//       ctx.stroke();
//     });
//   };

//   useEffect(() => {
//     redrawAllLines();
//   }, [lines]);

//   // Drawing handlers
//   const getXY = (e) => {
//     const canvas = canvasRef.current;
//     const rect = canvas.getBoundingClientRect();
//     let x, y;
//     if (e.touches) {
//       x = e.touches[0].clientX - rect.left;
//       y = e.touches[0].clientY - rect.top;
//     } else {
//       x = e.clientX - rect.left;
//       y = e.clientY - rect.top;
//     }
//     return [x, y];
//   };

//   const handlePointerDown = (e) => {
//     e.preventDefault();
//     setIsDrawing(true);
//     const [x, y] = getXY(e);
//     setLastPoint([x, y]);
//     setLines((prev) => [
//       ...prev,
//       {
//         points: [[x, y]],
//         color: TOOLS[toolIdx].name === "Eraser" ? "#fff" : color,
//         width: TOOLS[toolIdx].width,
//       },
//     ]);
//     setShowColorPicker(false); // close color picker on canvas click
//   };

//   const handlePointerMove = (e) => {
//     if (!isDrawing) return;
//     e.preventDefault();
//     const [x, y] = getXY(e);
//     setLastPoint([x, y]);
//     // Draw immediately
//     const canvas = canvasRef.current;
//     const ctx = canvas.getContext("2d");
//     ctx.strokeStyle = TOOLS[toolIdx].name === "Eraser" ? "#fff" : color;
//     ctx.lineWidth = TOOLS[toolIdx].width;
//     ctx.lineCap = "round";
//     ctx.beginPath();
//     const lastLine = lines[lines.length - 1];
//     const points = lastLine.points;
//     const [lx, ly] = points[points.length - 1];
//     ctx.moveTo(lx, ly);
//     ctx.lineTo(x, y);
//     ctx.stroke();
//     setLines((prev) => {
//       const updated = [...prev];
//       updated[updated.length - 1] = {
//         ...updated[updated.length - 1],
//         points: [...updated[updated.length - 1].points, [x, y]],
//       };
//       return updated;
//     });
//   };

//   const handlePointerUp = (e) => {
//     setIsDrawing(false);
//     setLastPoint(null);
//     setHistory((prev) => [...prev, lines]);
//   };

//   // Touch events
//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
//     canvas.addEventListener("touchstart", handlePointerDown, {
//       passive: false,
//     });
//     canvas.addEventListener("touchmove", handlePointerMove, { passive: false });
//     canvas.addEventListener("touchend", handlePointerUp, { passive: false });
//     return () => {
//       canvas.removeEventListener("touchstart", handlePointerDown);
//       canvas.removeEventListener("touchmove", handlePointerMove);
//       canvas.removeEventListener("touchend", handlePointerUp);
//     };
//     // eslint-disable-next-line
//   }, [isDrawing, toolIdx, color, lines]);

//   // Undo
//   const handleUndo = () => {
//     if (lines.length > 0) {
//       setLines((prev) => prev.slice(0, -1));
//       setHistory((prev) => prev.slice(0, -1));
//     }
//   };

//   // Clear
//   const handleClear = () => {
//     setLines([]);
//     setHistory([]);
//     const canvas = canvasRef.current;
//     const ctx = canvas.getContext("2d");
//     ctx.clearRect(0, 0, canvas.width, canvas.height);
//   };

//   // Download
//   const handleDownload = () => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
//     const link = document.createElement("a");
//     link.download = "drawing.png";
//     link.href = canvas.toDataURL();
//     link.click();
//   };

//   // Set the custom cursor based on tool
//   const cursorUrl = TOOLS[toolIdx].cursor;
//   const canvasCursor = cursorUrl
//     ? `url(${cursorUrl}) 16 16, pointer`
//     : "pointer";

//   // Handle outside click to close color picker
//   useEffect(() => {
//     function handleClick(e) {
//       if (
//         colorPickerRef.current &&
//         !colorPickerRef.current.contains(e.target)
//       ) {
//         setShowColorPicker(false);
//       }
//     }
//     if (showColorPicker) {
//       document.addEventListener("mousedown", handleClick);
//     }
//     return () => document.removeEventListener("mousedown", handleClick);
//   }, [showColorPicker]);

//   return (
//     <div className="drawing-app-root">
//       {showOverlay && (
//         <img
//           src={OVERLAY_IMAGE_SRC}
//           alt="Trace Overlay"
//           className="drawing-image-overlay"
//           draggable={false}
//         />
//       )}
//       <canvas
//         ref={canvasRef}
//         className="drawing-canvas-full"
//         style={{ cursor: canvasCursor }}
//         onPointerDown={handlePointerDown}
//         onPointerMove={isDrawing ? handlePointerMove : undefined}
//         onPointerUp={handlePointerUp}
//         onPointerLeave={handlePointerUp}
//       />
//       <div className="drawing-toolbar-full">
//         <button title="Undo" className="btn-ctn" onClick={handleUndo}>
//           <img src="/undo.svg" alt="Undo" width={24} height={24} />
//         </button>
//         <button title="Clear" className="btn-ctn" onClick={handleClear}>
//           <img src="/delete.svg" alt="Clear" width={24} height={24} />
//         </button>
//         <button title="Download" className="btn-ctn" onClick={handleDownload}>
//           <img src="/download.svg" alt="Download" width={24} height={24} />
//         </button>
//         {/* Overlay image toggle */}
//         <button
//           className={`tool-btn-full${showOverlay ? " active" : ""}`}
//           title={showOverlay ? "Hide overlay image" : "Show overlay image"}
//           onClick={() => setShowOverlay((v) => !v)}
//         >
//           {showOverlay ? (
//             <img src="/hide.svg" alt="Overlay" width={28} height={28} />
//           ) : (
//             <img src="/show.svg" alt="Overlay" width={28} height={28} />
//           )}
//         </button>
//         {TOOLS.map((t, i) => (
//           <React.Fragment key={t.name}>
//             <button
//               className={`tool-btn-full ${toolIdx === i ? "active" : ""}`}
//               onClick={() => setToolIdx(i)}
//               style={{ borderColor: t.color }}
//               title={t.name}
//             >
//               <img
//                 src={t.icon}
//                 alt={t.name}
//                 width={28}
//                 height={28}
//                 style={{
//                   display: "block",
//                   margin: "0 auto",
//                 }}
//               />
//             </button>
//             {/* Insert color picker right after Eraser */}
//             {t.name === "Eraser" && (
//               <div className="color-picker-popover">
//                 <button
//                   className="color-swatch-btn"
//                   style={{ background: color }}
//                   onClick={() => setShowColorPicker((v) => !v)}
//                   title="Pick a color"
//                 />
//                 {showColorPicker && (
//                   <div
//                     className="color-picker-popover-panel"
//                     ref={colorPickerRef}
//                   >
//                     <HexColorPicker color={color} onChange={setColor} />
//                   </div>
//                 )}
//               </div>
//             )}
//           </React.Fragment>
//         ))}
//       </div>
//     </div>
//   );
// }

import React, { useRef, useState, useEffect } from "react";
import { HexColorPicker } from "react-colorful";
import "./DrawingTool.css";

// Change this to your overlay image path (should be public or imported)
const OVERLAY_IMAGE_SRC = "/drawing.png";
// Change this to your loading gif path (should be public or imported)
const LOADING_GIF_SRC = "/loading.gif";

const TOOLS = [
  {
    name: "Pencil",
    color: "#fff",
    width: 2,
    cursor: "/pencil.png",
    icon: "/pencil.svg",
  },
  {
    name: "Brush",
    color: "#fff",
    width: 8,
    cursor: "/brush.png",
    icon: "/brush.svg",
  },
  {
    name: "Marker",
    color: "#fff",
    width: 16,
    cursor: "/marker.png",
    icon: "/marker.svg",
  },
  {
    name: "Eraser",
    color: "#fff",
    width: 24,
    cursor: "/eraser.png",
    icon: "/eraser.svg",
  },
];
const COLORS = ["#222", "#36e2ea", "#e85fc1", "#ff3c3c", "#6dff3c", "#fff"];

export default function DrawingTool() {
  const canvasRef = useRef(null);
  const [toolIdx, setToolIdx] = useState(0);
  const [color, setColor] = useState(COLORS[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPoint, setLastPoint] = useState(null);
  const [lines, setLines] = useState([]);
  const [history, setHistory] = useState([]);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const colorPickerRef = useRef(null);

  // SHOW/HIDE image overlay state
  const [showOverlay, setShowOverlay] = useState(true);

  // Loading screen state
  const [loading, setLoading] = useState(true);

  // 3-4 seconds loading screen on mount
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  // Handle fullscreen canvas size
  useEffect(() => {
    function resizeCanvas() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      redrawAllLines();
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    return () => window.removeEventListener("resize", resizeCanvas);
    // eslint-disable-next-line
  }, []);

  const redrawAllLines = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    lines.forEach((line) => {
      ctx.strokeStyle = line.color;
      ctx.lineWidth = line.width;
      ctx.lineCap = "round";
      ctx.globalAlpha = line.color === "#fff" ? 1 : 0.95;
      const points = line.points;
      if (points.length < 2) {
        // Draw a dot for a single point
        ctx.beginPath();
        ctx.arc(points[0][0], points[0][1], ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fillStyle = line.color;
        ctx.globalAlpha = 1;
        ctx.fill();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i][0] + points[i + 1][0]) / 2;
        const yc = (points[i][1] + points[i + 1][1]) / 2;
        ctx.quadraticCurveTo(points[i][0], points[i][1], xc, yc);
      }
      // last segment
      ctx.quadraticCurveTo(
        points[points.length - 1][0],
        points[points.length - 1][1],
        points[points.length - 1][0],
        points[points.length - 1][1]
      );
      ctx.stroke();
    });
  };

  useEffect(() => {
    redrawAllLines();
  }, [lines]);

  // Drawing handlers
  const getXY = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    let x, y;
    if (e.touches) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }
    return [x, y];
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const [x, y] = getXY(e);
    setLastPoint([x, y]);
    setLines((prev) => [
      ...prev,
      {
        points: [[x, y]],
        color: TOOLS[toolIdx].name === "Eraser" ? "#fff" : color,
        width: TOOLS[toolIdx].width,
      },
    ]);
    setShowColorPicker(false); // close color picker on canvas click
  };

  const handlePointerMove = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const [x, y] = getXY(e);
    setLastPoint([x, y]);
    // Draw immediately
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = TOOLS[toolIdx].name === "Eraser" ? "#fff" : color;
    ctx.lineWidth = TOOLS[toolIdx].width;
    ctx.lineCap = "round";
    ctx.beginPath();
    const lastLine = lines[lines.length - 1];
    const points = lastLine.points;
    const [lx, ly] = points[points.length - 1];
    ctx.moveTo(lx, ly);
    ctx.lineTo(x, y);
    ctx.stroke();
    setLines((prev) => {
      const updated = [...prev];
      updated[updated.length - 1] = {
        ...updated[updated.length - 1],
        points: [...updated[updated.length - 1].points, [x, y]],
      };
      return updated;
    });
  };

  const handlePointerUp = (e) => {
    setIsDrawing(false);
    setLastPoint(null);
    setHistory((prev) => [...prev, lines]);
  };

  // Touch events
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener("touchstart", handlePointerDown, {
      passive: false,
    });
    canvas.addEventListener("touchmove", handlePointerMove, { passive: false });
    canvas.addEventListener("touchend", handlePointerUp, { passive: false });
    return () => {
      canvas.removeEventListener("touchstart", handlePointerDown);
      canvas.removeEventListener("touchmove", handlePointerMove);
      canvas.removeEventListener("touchend", handlePointerUp);
    };
    // eslint-disable-next-line
  }, [isDrawing, toolIdx, color, lines]);

  // Undo
  const handleUndo = () => {
    if (lines.length > 0) {
      setLines((prev) => prev.slice(0, -1));
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  // Clear
  const handleClear = () => {
    setLines([]);
    setHistory([]);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Download
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "drawing.png";
    link.href = canvas.toDataURL();
    link.click();
  };

  // Set the custom cursor based on tool
  const cursorUrl = TOOLS[toolIdx].cursor;
  const canvasCursor = cursorUrl
    ? `url(${cursorUrl}) 16 16, pointer`
    : "pointer";

  // Handle outside click to close color picker
  useEffect(() => {
    function handleClick(e) {
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(e.target)
      ) {
        setShowColorPicker(false);
      }
    }
    if (showColorPicker) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showColorPicker]);

  return (
    <div className="drawing-app-root">
      {/* Loading screen */}
      {loading && (
        <div className="drawing-loading-screen">
          <img
            src={LOADING_GIF_SRC}
            alt="Loading..."
            className="drawing-loading-gif"
          />
        </div>
      )}
      {showOverlay && (
        <img
          src={OVERLAY_IMAGE_SRC}
          alt="Trace Overlay"
          className="drawing-image-overlay"
          draggable={false}
        />
      )}
      <canvas
        ref={canvasRef}
        className="drawing-canvas-full"
        style={{ cursor: canvasCursor }}
        onPointerDown={handlePointerDown}
        onPointerMove={isDrawing ? handlePointerMove : undefined}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
      <div className="drawing-toolbar-full">
        <button title="Undo" className="btn-ctn" onClick={handleUndo}>
          <img src="/undo.svg" alt="Undo" width={24} height={24} />
        </button>
        <button title="Clear" className="btn-ctn" onClick={handleClear}>
          <img src="/delete.svg" alt="Clear" width={24} height={24} />
        </button>
        <button
          title="Download"
          className="btn-ctn hide-btn"
          onClick={handleDownload}
        >
          <img src="/download.svg" alt="Download" width={24} height={24} />
        </button>
        {/* Overlay image toggle */}
        <button
          className={`tool-btn-full${showOverlay ? " active" : ""} hide-btn`}
          title={showOverlay ? "Hide overlay image" : "Show overlay image"}
          onClick={() => setShowOverlay((v) => !v)}
        >
          {showOverlay ? (
            <img src="/hide.svg" alt="Overlay" width={28} height={28} />
          ) : (
            <img src="/show.svg" alt="Overlay" width={28} height={28} />
          )}
        </button>
        {TOOLS.map((t, i) => (
          <React.Fragment key={t.name}>
            <button
              className={`tool-btn-full ${toolIdx === i ? "active" : ""} ${
                i == 2 ? "hide-btn" : ""
              }`}
              onClick={() => setToolIdx(i)}
              style={{ borderColor: t.color }}
              title={t.name}
            >
              <img
                src={t.icon}
                alt={t.name}
                width={28}
                height={28}
                style={{
                  display: "block",
                  margin: "0 auto",
                }}
              />
            </button>
            {/* Insert color picker right after Eraser */}
            {t.name === "Eraser" && (
              <div className="color-picker-popover">
                <button
                  className="color-swatch-btn"
                  style={{ background: color }}
                  onClick={() => setShowColorPicker((v) => !v)}
                  title="Pick a color"
                />
                {showColorPicker && (
                  <div
                    className="color-picker-popover-panel"
                    ref={colorPickerRef}
                  >
                    <HexColorPicker color={color} onChange={setColor} />
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
