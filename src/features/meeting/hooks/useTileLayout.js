import { useEffect, useState } from 'react';

const MIN_TILE_ASPECT = 0.75;
const MAX_TILE_ASPECT = 16 / 9;

/**
 * Pick the column count that gives every tile the largest possible area
 * inside the available box, keeping each tile between 3:4 and 16:9.
 */
export function computeTileLayout(count, width, height, gap) {
  const safeCount = Math.max(1, count);

  if (width <= 0 || height <= 0) {
    return { columns: 1, tileWidth: 0, tileHeight: 0 };
  }

  let best = { area: -1, columns: 1, tileWidth: 0, tileHeight: 0 };

  for (let columns = 1; columns <= safeCount; columns += 1) {
    const rows = Math.ceil(safeCount / columns);
    const cellWidth = (width - gap * (columns - 1)) / columns;
    const cellHeight = (height - gap * (rows - 1)) / rows;

    if (cellWidth <= 0 || cellHeight <= 0) {
      continue;
    }

    const cellAspect = cellWidth / cellHeight;
    const tileAspect = Math.min(Math.max(cellAspect, MIN_TILE_ASPECT), MAX_TILE_ASPECT);
    const tileWidth = cellAspect > tileAspect ? cellHeight * tileAspect : cellWidth;
    const tileHeight = tileWidth / tileAspect;
    const area = tileWidth * tileHeight;

    if (area > best.area) {
      best = { area, columns, tileWidth, tileHeight };
    }
  }

  return {
    columns: best.columns,
    tileWidth: Math.floor(best.tileWidth),
    tileHeight: Math.floor(best.tileHeight),
  };
}

/** Pass the element itself (from a callback ref / useState), so remounts are tracked. */
export function useElementSize(element) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!element) {
      return undefined;
    }

    const updateSize = () => {
      const rect = element.getBoundingClientRect();
      setSize((currentSize) =>
        currentSize.width === rect.width && currentSize.height === rect.height
          ? currentSize
          : { width: rect.width, height: rect.height },
      );
    };

    updateSize();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return size;
}

export default function useTileLayout(containerElement, count, gap = 8) {
  const { width, height } = useElementSize(containerElement);
  return computeTileLayout(count, width, height, gap);
}
