
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMatch } from '../context/MatchContext';
import ScoreboardPreview from './ScoreboardPreview';

const OutputWindow: React.FC = () => {
  const { state, dispatch } = useMatch();
  const [externalWindow, setExternalWindow] = useState<Window | null>(null);

  // Effect to Open/Close Window based on Global State
  useEffect(() => {
    if (state.isOutputOpen && !externalWindow) {

      // 1. Calculate Default Center
      const defaultWidth = 1920;
      const defaultHeight = 1080;
      let defaultLeft = (window.screen.width - defaultWidth) / 2;
      let defaultTop = (window.screen.height - defaultHeight) / 2;

      // Smart Positioning Check: Is there a preferred display?
      const targetDisplayId = localStorage.getItem('arena_target_display');
      if (targetDisplayId && window.electron && window.electron.getDisplays) {
        // Need to wait for async usually, but we are inside useEffect with async fetching tricky.
        // Quick trick: we assume if settings are set, we try to use them.
        // Actually, we can just position it relative if we knew the bounds, but we don't sync this simply nicely.
        // A robust way: The window.open() handles 'left/top' relative to the whole desktop space.

        // Let's assume the user has placed it once or we use saved geometry.
        // BUT if the user wants "Auto Open on Screen 2", we need that logic.
        // We will do a quick fetch sync or similar if possible, or just rely on stored Geometry if "Manual Move".
        // HOWEVER, user asked for "Select Screen". So we should try to look up that display's cached bounds if available?
        // Let's try to query the main process again or use a simpler approach:
        // We will assume that if we have a target display ID, we should try to center it there.
        // Since we can't await easily here without rewrite, let's keep it simple: 
        // We stick to 'savedGeometry' mostly, but if 'savedGeometry' is missing OR user explicitly changed screen recently, we might want to override.
        // For now, let's defer the complex "find display by ID" to a step that is done before opening, or just stick to the requested task:
        // "Can you add so you can select which screen... so it automatically opens on correct screen every time."

        // Impl: We really need those bounds.
        // We can't blocking call. 
        // We will optimistically use savedGeometry. If the User wants to "Reset" to a screen, they select it in settings, 
        // AND ideally we should clear the savedGeometry so it snaps to the new screen?
        // Or we inject the logic:
      }

      // Better approach:
      // When 'targetDisplayId' is present, we try to find that display's bounds from a cached list or via async.
      // Since this is an effect, we can use an async function inside.
      const openWindow = async () => {
        let left = defaultLeft;
        let top = defaultTop;
        let width = defaultWidth;
        let height = defaultHeight;

        // Check for target display
        if (targetDisplayId && window.electron) {
          const displays = await window.electron.getDisplays();
          const target = displays.find(d => d.id === parseInt(targetDisplayId));
          if (target) {
            left = target.bounds.x + (target.bounds.width - width) / 2;
            top = target.bounds.y + (target.bounds.height - height) / 2;
            // Ensure it's not off-screen if possible, but trust electron bounds.
          }
        } else {
          // Fallback to saved geometry if no explicit target override (or if target logic not used)
          try {
            const savedGeometry = localStorage.getItem('arena_window_geometry');
            if (savedGeometry) {
              const parsed = JSON.parse(savedGeometry);
              left = parsed.left ?? defaultLeft;
              top = parsed.top ?? defaultTop;
              width = parsed.width ?? defaultWidth;
              height = parsed.height ?? defaultHeight;
            }
          } catch (e) {
            console.error("Failed to parse window geometry", e);
          }
        }

        // 3. Open Window with coordinates
        const newWin = window.open(
          '',
          'ArenaScoreboardOutput',
          `width=${width},height=${height},menubar=no,toolbar=no,location=no,status=no,left=${left},top=${top}`
        );

        if (!newWin) {
          alert("Popup blokkert. Vennligst tillat popups.");
          dispatch({ type: 'TOGGLE_OUTPUT_WINDOW', payload: false });
          return;
        }

        // Force Move/Resize (in case it grabbed an existing window)
        try {
          newWin.moveTo(left, top);
          newWin.resizeTo(width, height);
        } catch (e) {
          console.warn("Could not move/resize window", e);
        }

        // ... Setup DOM ...
        setupWindow(newWin);

        setExternalWindow(newWin);
      };

      const setupWindow = (newWin: Window) => {
        // 4. Populate Head (Styles & Scripts)
        newWin.document.open();
        newWin.document.write(`
              <!DOCTYPE html>
              <html>
                <head>
                  <title>Arena Control Output</title>
                  <meta charset="UTF-8" />
                  <script src="https://cdn.tailwindcss.com"></script>
                  <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Chakra+Petch:wght@500;700&display=swap');
                    body {
                        font-family: 'Inter', sans-serif;
                        background-color: black;
                        margin: 0;
                        overflow: hidden;
                    }
                    .font-display {
                        font-family: 'Chakra Petch', sans-serif;
                    }
                  </style>
                </head>
                <body>
                  <div id="output-root"></div>
                  <script>
                    window.onload = () => {
                       try {
                         if (document.documentElement.requestFullscreen) {
                           document.documentElement.requestFullscreen().catch(e => console.log("Fullscreen blocked:", e));
                         }
                       } catch (e) { console.log("Fullscreen error:", e); }
                    };
                  </script>
                </body>
              </html>
            `);
        newWin.document.close();

        newWin.onbeforeunload = () => {
          setExternalWindow(null);
          dispatch({ type: 'TOGGLE_OUTPUT_WINDOW', payload: false });
        };
      };

      openWindow();

    } else if (!state.isOutputOpen && externalWindow) {
      externalWindow.close();
      setExternalWindow(null);
    }
  }, [state.isOutputOpen, externalWindow, dispatch]);

  // Effect to Track and Save Window Position
  useEffect(() => {
    if (!externalWindow) return;

    const savePosition = () => {
      if (externalWindow && !externalWindow.closed) {
        const geometry = {
          left: externalWindow.screenX,
          top: externalWindow.screenY,
          width: externalWindow.outerWidth,
          height: externalWindow.outerHeight
        };
        localStorage.setItem('arena_window_geometry', JSON.stringify(geometry));
      }
    };

    // Save position every 1 second
    const intervalId = setInterval(savePosition, 1000);

    return () => clearInterval(intervalId);
  }, [externalWindow]);

  // Cleanup on Unmount (e.g. reload parent)
  // IMPORTANT: We do NOT close the window on unmount anymore.
  // This allows the window to survive a parent reload.
  // The 'beforeunload' of the POPUP handles the state sync if the user closes it manually.
  useEffect(() => {
    return () => {
      // Do nothing. Keep window open.
    };
  }, []);

  // Use Portal to render React Component into the new Window's Body
  if (!externalWindow) return null;

  const targetContainer = externalWindow.document.getElementById('output-root') || externalWindow.document.body;

  return createPortal(
    <div className="w-screen h-screen bg-black text-white">
      <ScoreboardPreview />
    </div>,
    targetContainer
  );
};

export default OutputWindow;
