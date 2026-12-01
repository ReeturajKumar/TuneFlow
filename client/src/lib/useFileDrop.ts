import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

/**
 * Drag-and-drop for a file picker. Spread `dropProps` on the drop area and use
 * `isDragging` to highlight it. Only files whose MIME type starts with `accept` are taken.
 */
export const useFileDrop = (onFile: (file: File) => void, accept = "image/") => {
  const [isDragging, setIsDragging] = useState(false);
  // dragenter/leave also fire for child elements; count them so the highlight doesn't flicker
  const depth = useRef(0);

  // a file dropped just outside the zone would make the browser open it and lose the form
  useEffect(() => {
    const block = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    };
    window.addEventListener("dragover", block);
    window.addEventListener("drop", block);
    return () => {
      window.removeEventListener("dragover", block);
      window.removeEventListener("drop", block);
    };
  }, []);

  const dropProps = {
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current += 1;
      setIsDragging(true);
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setIsDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current = 0;
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files);
      const file = files.find((f) => f.type.startsWith(accept));
      if (file) onFile(file);
      else if (files.length) toast.error(accept === "image/" ? "Please drop an image file" : "Unsupported file type");
    },
  };

  return { isDragging, dropProps };
};
