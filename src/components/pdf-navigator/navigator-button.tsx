import { Button, IconButton, Text, Tooltip } from '@chakra-ui/react';
import { ReactElement } from 'react';

export type NavigatorButtonProps = React.PropsWithChildren<{
  icon?: ReactElement | undefined;
  leftIcon?: ReactElement | undefined;
  rightIcon?: ReactElement | undefined;
  onClick: () => void;
  label: string; // Add label prop for tooltip
}>;

export const NavigatorButton = ({
  icon,
  onClick,
  children,
  label, // Destructure label prop
  leftIcon,
  rightIcon,
}: NavigatorButtonProps) => {
  return (
    <Tooltip label={label} aria-label={label}>
      {children ? (
        <Button
          minW='36px'
          minH='36px'
          aria-label='Navigator Button'
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          onClick={onClick}
          variant='ghost'
        >
          <Text
            fontFamily='Inter'
            fontWeight='700'
            fontSize='12px'
            color='#5A708D'
          >
            {children}
          </Text>
        </Button>
      ) : (
        <IconButton
          minW='36px'
          minH='36px'
          aria-label='Navigator Button'
          icon={icon}
          onClick={onClick}
          variant='ghost'
        />
      )}
    </Tooltip>
  );
};
