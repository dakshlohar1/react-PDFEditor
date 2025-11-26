import {
  Divider,
  Flex,
  Icon,
  NumberInput,
  NumberInputField,
  Text,
} from '@chakra-ui/react';

import {
  FitToHeightIcon,
  FitToWidthIcon,
  NextIcon,
  PreviousIcon,
  SkipToEndIcon,
  SkipToFirstIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '../icons/pdf-navigator';
import { NavigatorButton } from './navigator-button';

export type PDFNavigatorProps = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitToHeight: () => void;
  onFitToWidth: () => void;
  onSkipToStart: () => void;
  onSkipToEnd: () => void;
  onNext: () => void;
  onPrevious: () => void;
  pageDetails: {
    totalPages: number;
    currentPage: number;
  };
  onPageInput: (pageNumber: number) => void;
};

export const PDFNavigator = ({
  onZoomIn,
  onZoomOut,
  onFitToHeight,
  onFitToWidth,
  onSkipToStart,
  onSkipToEnd,
  onNext,
  onPrevious,
  onPageInput,
  pageDetails,
}: PDFNavigatorProps) => {
  return (
    <Flex
      paddingX='16px'
      align='center'
      minW='534px'
      height='54px'
      bg='white'
      borderRadius='8px'
      justifyContent='space-between'
      boxShadow={`0px -2px 4px -1px #0000000F,0px 2px 4px 0px #00000040`}
    >
      {/* NOTE: Zoom manipulation section */}
      <NavigatorButton
        icon={<Icon as={ZoomInIcon} />}
        onClick={onZoomIn}
        label='Zoom In'
      />
      <NavigatorButton
        icon={<Icon as={ZoomOutIcon} />}
        onClick={onZoomOut}
        label='Zoom Out'
      />
      <NavigatorButton
        icon={<Icon as={FitToHeightIcon} />}
        onClick={onFitToHeight}
        label='Fit to Height'
      />
      <NavigatorButton
        icon={<Icon as={FitToWidthIcon} />}
        onClick={onFitToWidth}
        label='Fit to Width'
      />
      <Divider orientation='vertical' mx='3px' />
      {/* NOTE: Page navigation section */}
      <NavigatorButton
        icon={<Icon as={SkipToFirstIcon} />}
        onClick={onSkipToStart}
        label='Skip to Start'
      />
      <NavigatorButton
        leftIcon={<Icon as={PreviousIcon} />}
        onClick={onPrevious}
        label=''
        children='Previous'
      />
      <Flex alignItems='center' px='1'>
        <NumberInput
          maxW={16}
          size='sm'
          min={1}
          max={pageDetails.totalPages}
          value={pageDetails.currentPage}
          onChange={value => {
            if (value) {
              onPageInput(+value);
            }
          }}
        >
          <NumberInputField borderRadius='2px' />
        </NumberInput>
        <Text ml={1} fontSize='sm'>
          of {pageDetails.totalPages}
        </Text>
      </Flex>
      <NavigatorButton
        rightIcon={<Icon as={NextIcon} />}
        onClick={onNext}
        label=''
        children='Next'
      />
      <NavigatorButton
        icon={<Icon as={SkipToEndIcon} />}
        onClick={onSkipToEnd}
        label='Skip to End'
      />
    </Flex>
  );
};
