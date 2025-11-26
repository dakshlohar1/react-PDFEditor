import { Flex } from '@chakra-ui/react';
import { FC, useState } from 'react';

import { subToolBarItemsDefaultMapping } from '../../constants';
import { useSubToolObjectUpdate } from '../../hooks';
import { EmptyProps } from '../../types';

export type TextboxOptionsProps = EmptyProps;

export const TextboxOptions: FC<TextboxOptionsProps> = ({ children }) => {
  const [textOptions, setTextOptions] = useState(
    subToolBarItemsDefaultMapping?.textBox,
  );

  //NOTE: - Hook to update the sub toolbar items based on the active object state
  useSubToolObjectUpdate({
    toolBarItems: subToolBarItemsDefaultMapping.textBox,
    setter: setTextOptions,
  });

  return (
    <Flex h='full' color='blackAlpha.700'>
      {textOptions?.map((item, index) => {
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
