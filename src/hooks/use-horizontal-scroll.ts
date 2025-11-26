import { WheelEventHandler } from 'react';

export const useHorizontalScroll = () => {
  const handleWheel: WheelEventHandler<HTMLDivElement> = e => {
    if (!e.shiftKey) {
      e.preventDefault();
      const container = e.currentTarget;
      container.scrollLeft += e.deltaY;
    }
  };

  return {
    onWheel: handleWheel,
    overflowX: 'auto' as const,
    scrollBehavior: 'smooth' as const,
  };
};
