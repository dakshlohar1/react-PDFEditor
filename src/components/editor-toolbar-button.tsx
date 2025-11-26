import { Button, Icon, Tooltip } from '@chakra-ui/react';
import { FC, useCallback } from 'react';
import { Colors } from '../../../utils/theme/colors';
import { PrimaryToolbarItem } from '../constants';

export type PDFEditorToolbarButtonProps = {
  item: PrimaryToolbarItem;
  onClick: (item: PrimaryToolbarItem) => void;
};

export const PDFEditorToolbarButton: FC<PDFEditorToolbarButtonProps> = ({
  item,
  onClick,
}) => {
  const { PdfEditorToolbarIcon, PdfEditorToolbarIconActive } =
    Colors.colors.PDFEditorIconColor;
  const handleClick = useCallback(() => {
    onClick(item);
  }, [item, onClick]);

  return (
    <Tooltip
      label={item.label}
      aria-label={item.label}
      isDisabled={item.isDisabled}
      hasArrow
      placement='bottom-end'
      cursor={item.isDisabled ? 'not-allowed' : 'pointer'}
    >
      <Button
        variant='ghost'
        borderRadius='none'
        isDisabled={item.isDisabled}
        onClick={handleClick}
        w='74px'
        h='full'
      >
        <Icon
          as={item.icon}
          color={
            item.isSelected ? PdfEditorToolbarIconActive : PdfEditorToolbarIcon
          }
          boxSize='5'
        />
      </Button>
    </Tooltip>
  );
};
