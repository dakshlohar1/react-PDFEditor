import { Flex } from '@chakra-ui/react';
import { FC, useState } from 'react';

import {
  FabricObjectTypes,
  subToolBarItemsDefaultMapping,
} from '../../constants';
import { useSubToolObjectUpdate } from '../../hooks';
import { EmptyProps } from '../../types';

export type ShapesOptionsProps = EmptyProps;

export const ShapesOptions: FC<ShapesOptionsProps> = ({ children }) => {
  const [shapeOptions, setShapeOptions] = useState(
    subToolBarItemsDefaultMapping.shapes,
  );

  //NOTE: - Hook to update the sub toolbar items based on the active object state
  useSubToolObjectUpdate({
    toolBarItems: subToolBarItemsDefaultMapping.shapes,
    setter: setShapeOptions,
    // Note: - If the active object is an arrow or line,
    // we need to filter out the fill, clockwise and anticlockwise options
    filterCallback: (item, activeObject) => {
      if (
        activeObject?.type === FabricObjectTypes.ARROW ||
        activeObject?.type === FabricObjectTypes.LINE
      ) {
        return !!(
          item.valueAccessor &&
          !['fill', 'clockwise', 'anticlockwise'].includes(item.valueAccessor)
        );
      }
      return true;
    },
  });

  return (
    <Flex h='full' color='blackAlpha.700'>
      {shapeOptions?.map((item, index) => {
        // Step 2: Check the isDisabled property
        let isDisabled = item.isDisabled || false;
        // Step 3: If isDisabled is a function, call it
        if (typeof isDisabled === 'function') {
          isDisabled = isDisabled();
        }
        // Render the UI component for the sub toolbar item
        // Step 4: Use the isDisabled value to disable the sub toolbar item
        return (
          <item.UIComponent
            key={index}
            defaultValues={item.defaultValues}
            onChangeEvent={item.onChangeEvent}
            tooltip={item.tooltip}
            isDisabled={isDisabled}
            valueAccessor={item.valueAccessor}
            valueClipper={item.valueClipper}
          />
        );
      }) || null}
    </Flex>
  );
};
