import { Box, Divider, Flex } from '@chakra-ui/react';
import { useMemo } from 'react';

import { SUB_TOOLBAR_HEIGHT, Z_INDEX } from '../constants';
import { useToolbar } from '../contexts';
import { EmptyProps } from '../types';
import { ShapesOptions, TextboxOptions } from './sub-toolbar-options';
import { useHorizontalScroll } from '../hooks/use-horizontal-scroll';

export type SubToolbarProps = EmptyProps;

export const SubToolbar = (opt: SubToolbarProps) => {
  const {
    state: { selectedPrimaryTool },
  } = useToolbar();
  const horizontalScrollProps = useHorizontalScroll();

  const ToolBarOptions = useMemo(() => {
    switch (selectedPrimaryTool?.tool) {
      case 'textBox':
        return <TextboxOptions />;
      case 'shapes':
        return <ShapesOptions />;
      default:
        return null;
    }
  }, [selectedPrimaryTool]);

  return (
    <>
      <Flex
        zIndex={Z_INDEX.SUB_TOOLBAR}
        alignItems='center'
        align='center'
        h={`${SUB_TOOLBAR_HEIGHT}px`}
        width='full'
        overflowY='hidden'
        bg={ToolBarOptions ? 'whitesmoke' : 'transparent'}
        transition='opacity 0.3s ease-in-out'
        visibility={ToolBarOptions ? 'visible' : 'hidden'}
        opacity={ToolBarOptions ? 1 : 0}
        maxWidth='full'
        {...horizontalScrollProps}
      >
        <Box flex='1' />
        {ToolBarOptions}
        <Box flex='1' />
      </Flex>
      <Divider />
    </>
  );
};
