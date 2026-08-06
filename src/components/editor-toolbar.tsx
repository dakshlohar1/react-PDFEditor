import { Box, Divider, Flex } from '@chakra-ui/react';
import { map } from 'lodash';
import { FC } from 'react';

import { PrimaryToolbarItem, TOOLBAR_HEIGHT, Z_INDEX } from '../constants';
import { useFabricCanvas, useToolbar } from '../contexts';
import { usePDFEditorContext } from '../editor-provider';
import { FabricCanvasActionTypes, ToolbarActionTypes } from '../reducers';
import { PDFEditorToolbarButton } from './editor-toolbar-button';
import { SubToolbar } from './sub-toolbar';
import { useHorizontalScroll } from '../hooks/use-horizontal-scroll';

export type EditorToolbarProps = {
  rightComponent?: React.ReactNode;
  leftComponent?: React.ReactNode;
};

export const EditorToolbar: FC<EditorToolbarProps> = ({
  leftComponent,
  rightComponent,
}) => {
  const {
    state: { primaryTools: primaryTool },
    dispatch,
  } = useToolbar();

  const { fabricCanvas } = usePDFEditorContext();
  const { dispatch: fabricCanvasDispatch } = useFabricCanvas();

  const horizontalScrollProps = useHorizontalScroll();

  const handlePrimaryToolClick = (item: PrimaryToolbarItem) => {
    // Set the primary tool
    dispatch({
      type: ToolbarActionTypes.SET_PRIMARY_TOOL,
      payload: { tool: item },
    });
    // TODO: Move this to a separate function
    // Manage the fabric canvas states based on the selected tool
    switch (item?.tool) {
      case 'hand':
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.ENABLE_HAND_MODE,
          payload: { fabricCanvas },
        });
        break;
      case 'selectText':
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.ENABLE_TEXT_SELECT_MODE,
          payload: { fabricCanvas },
        });
        break;
      case 'select':
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.ENABLE_SELECT_MODE,
          payload: { fabricCanvas },
        });
        break;
      // we need enable the drawing directly in case of textbox and callout
      // because the shapes and other tools are drawn by selecting the tool from the sub-toolbar
      // and then drawing on the canvas, so there case is managed in their sub toolbar components
      case 'textBox':
      case 'callout':
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.ENABLE_DRAWING_MODE,
          payload: { fabricCanvas },
        });
        break;
      default:
        // Exit the drawing mode if the tool is not a direct drawable tool
        // this is to ensure that the user can select objects
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.EXIT_DRAWING_MODE,
          payload: { fabricCanvas },
        });
        break;
    }
  };

  return (
    <Box w='full' bg='white' pos='relative'>
      <Flex
        h={`${TOOLBAR_HEIGHT}px`}
        align='center'
        w='full'
        zIndex={Z_INDEX.TOOLBAR}
        {...horizontalScrollProps}
      >
        <Box flex='1'>
          {/* Developer-provided component 1 */}
          {leftComponent}
        </Box>
        <Flex h='full'>
          {/* Centered component */}
          {map(primaryTool, tool => (
            <PDFEditorToolbarButton
              key={tool.label}
              onClick={handlePrimaryToolClick}
              item={tool}
            />
          ))}
        </Flex>
        <Flex flex='1' justify='flex-end' align='center' pr={3}>
          {/* Developer-provided component 2 */}
          {rightComponent}
        </Flex>
      </Flex>
      <Divider />
      <SubToolbar />
    </Box>
  );
};
