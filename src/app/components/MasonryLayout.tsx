import React, { useEffect, useState, useRef, useMemo } from 'react';

interface MasonryLayoutProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  itemHeightEstimator: (item: T) => number;
  gap?: number;
  className?: string;
}

export function MasonryLayout<T>({ 
  items, 
  renderItem, 
  itemHeightEstimator, 
  gap = 16,
  className = ''
}: MasonryLayoutProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnCount, setColumnCount] = useState(3);

  // Update column count based on container width
  useEffect(() => {
    const updateColumns = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.offsetWidth;
      if (width < 640) {
        setColumnCount(1);
      } else if (width < 900) {
        setColumnCount(2);
      } else {
        setColumnCount(3);
      }
    };

    const observer = new ResizeObserver(updateColumns);
    if (containerRef.current) {
      observer.observe(containerRef.current);
      updateColumns(); // Initial check
    }

    return () => observer.disconnect();
  }, []);

  // Distribute items to columns to balance heights
  const columns = useMemo(() => {
    const cols: T[][] = Array.from({ length: columnCount }, () => []);
    const colHeights = new Array(columnCount).fill(0);

    items.forEach((item) => {
      // Find the shortest column
      let minHeight = colHeights[0];
      let minColIndex = 0;

      for (let i = 1; i < columnCount; i++) {
        if (colHeights[i] < minHeight) {
          minHeight = colHeights[i];
          minColIndex = i;
        }
      }

      // Add item to shortest column
      cols[minColIndex].push(item);
      
      // Update column height estimation
      // We assume width is consistent, so we just add the estimated height + gap
      colHeights[minColIndex] += itemHeightEstimator(item) + gap;
    });

    return cols;
  }, [items, columnCount, itemHeightEstimator, gap]);

  return (
    <div 
      ref={containerRef} 
      className={`flex flex-row items-start w-full ${className}`}
      style={{ gap: `${gap}px` }}
    >
      {columns.map((colItems, colIndex) => (
        <div 
          key={colIndex} 
          className="flex flex-col flex-1"
          style={{ gap: `${gap}px` }}
        >
          {colItems.map((item, itemIndex) => (
            <React.Fragment key={itemIndex}>
              {renderItem(item)}
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
