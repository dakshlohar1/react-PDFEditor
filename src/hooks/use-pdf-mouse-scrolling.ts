import { useEffect } from 'react';

import { useFabricCanvas } from '../contexts';

export type UsePdfMouseScrollingOptions = {
  container: HTMLDivElement | null;
};

export const usePdfMouseScrolling = (opt: UsePdfMouseScrollingOptions) => {
  const { container } = opt;
  const {
    state: { isHandMode },
  } = useFabricCanvas();

  useEffect(() => {
    if (!container) {
      return;
    }

    if (isHandMode) {
      let isDragging = false;
      let startX: number, startY: number, scrollLeft: number, scrollTop: number;

      const startDragging = (pageX: number, pageY: number) => {
        isDragging = true;
        startX = pageX - container.offsetLeft;
        startY = pageY - container.offsetTop;
        scrollLeft = container.scrollLeft;
        scrollTop = container.scrollTop;
      };

      const stopDragging = () => {
        isDragging = false;
      };

      const doDrag = (pageX: number, pageY: number) => {
        if (!isDragging) return;
        const x = pageX - container.offsetLeft;
        const y = pageY - container.offsetTop;
        const walkX = (x - startX) * 2; // Scroll faster
        const walkY = (y - startY) * 2; // Scroll faster

        // Calculate new scroll positions
        let newScrollLeft = scrollLeft - walkX;
        let newScrollTop = scrollTop - walkY;

        // Constrain new scroll positions within valid range
        newScrollLeft = Math.max(
          0,
          Math.min(
            newScrollLeft,
            container.scrollWidth - container.clientWidth,
          ),
        );
        newScrollTop = Math.max(
          0,
          Math.min(
            newScrollTop,
            container.scrollHeight - container.clientHeight,
          ),
        );

        container.scrollLeft = newScrollLeft;
        container.scrollTop = newScrollTop;
      };

      // Mouse events
      const handleMouseDown = (e: MouseEvent) =>
        startDragging(e.pageX, e.pageY);
      const handleMouseLeave = () => stopDragging();
      const handleMouseUp = () => stopDragging();
      const handleMouseMove = (e: MouseEvent) => doDrag(e.pageX, e.pageY);

      container.addEventListener('mousedown', handleMouseDown);
      container.addEventListener('mouseleave', handleMouseLeave);
      container.addEventListener('mouseup', handleMouseUp);
      container.addEventListener('mousemove', handleMouseMove);

      // Clean up event listeners
      return () => {
        container.removeEventListener('mousedown', handleMouseDown);
        container.removeEventListener('mouseleave', handleMouseLeave);
        container.removeEventListener('mouseup', handleMouseUp);
        container.removeEventListener('mousemove', handleMouseMove);
      };
    }
    return;
  }, [container, isHandMode]);

  return;
};
