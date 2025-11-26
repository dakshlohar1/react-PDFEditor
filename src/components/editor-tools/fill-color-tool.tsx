import { Box, Icon } from '@chakra-ui/react';
import { FunctionComponent } from 'react';

import { useToolbar } from '../../contexts';
import { onChangeEventNameProps } from '../../types';
import { FilledUpArrow } from '../icons';
import {
  ColorPickerToolComponentProps,
  CommonColorPicker,
  CommonColorPickerProps,
} from './common-color-picker';

export type FillColorToolProps = CommonColorPickerProps &
  onChangeEventNameProps;

export const FillColorTool: FunctionComponent<FillColorToolProps> = props => {
  const { onChangeEvent, defaultValues, valueAccessor } = props;
  const { eventBus } = useToolbar();
  const accessor = valueAccessor || 'value';

  const handleChange = (value: string) => {
    eventBus.dispatch(onChangeEvent, { [accessor]: value });
  };
  return (
    <CommonColorPicker
      {...props}
      defaultValue={defaultValues?.[accessor] as string}
      icon={({ componentProps }) => {
        const { isOpen, color, isDisabled } =
          componentProps as ColorPickerToolComponentProps;
        return (
          <>
            <Box
              w='20px'
              h='20px'
              bg={color}
              border='1px solid'
              borderColor='gray.200'
              opacity={isDisabled ? 0.5 : 1}
            />
            <Icon
              as={FilledUpArrow}
              transform={
                isOpen && !isDisabled ? 'rotate(180deg)' : 'rotate(0deg)'
              }
              w='7px'
              h='4.67px'
            />
          </>
        );
      }}
      onChange={handleChange}
    />
  );
};
