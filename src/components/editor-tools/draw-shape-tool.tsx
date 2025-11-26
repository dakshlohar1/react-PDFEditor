import { Icon, useUpdateEffect } from '@chakra-ui/react';
import { FunctionComponent } from 'react';

import { FabricObjectTypes } from '../../constants';
import { useFabricCanvas, useToolbar } from '../../contexts';
import { usePDFEditorContext } from '../../editor-provider';
import { Action, useGroupRadioActions } from '../../hooks';
import { FabricCanvasActionTypes } from '../../reducers';
import { onChangeEventNameProps, SubToolBarButtonProps } from '../../types';
import { SubToolBarButtonContainer } from '../containers';
import {
  ArrowToolIcon,
  CircleIcon,
  LineIcon,
  RectangleIcon,
} from '../icons/pdf-editor-icons';
import { SubToolbarItemTooltip } from '../tooltips';

export type DrawShapeToolProps = SubToolBarButtonProps & {
  defaultValues: {
    shape: FabricObjectTypes;
  };
} & onChangeEventNameProps;

export const DrawShapeTool: FunctionComponent<DrawShapeToolProps> = ({
  isDisabled,
  onChangeEvent,
  defaultValues,
  tooltip,
  valueAccessor,
}) => {
  const accessor = valueAccessor || 'shape';
  const disabled = typeof isDisabled === 'function' ? isDisabled() : isDisabled;
  const { actions, select, deselect } = useGroupRadioActions([
    {
      icon: props => <RectangleIcon {...props} />,
      action: FabricObjectTypes.RECT,
      group: 'shape',
      isSelected: false,
      isDisabled: disabled,
      label: 'Rectangle',
    },
    {
      icon: props => <CircleIcon boxSize='20px' {...props} />,
      action: FabricObjectTypes.CIRCLE,
      group: 'shape',
      isSelected: false,
      isDisabled: disabled,
      label: 'Circle',
    },
    {
      icon: props => <ArrowToolIcon boxSize='20px' {...props} />,
      isSelected: false,
      isDisabled: disabled,
      action: FabricObjectTypes.ARROW,
      group: 'shape',
      label: 'Arrow',
    },
    {
      icon: props => <LineIcon boxSize='20px' {...props} />,
      group: 'shape',
      isSelected: false,
      isDisabled: disabled,
      action: FabricObjectTypes.LINE,
      label: 'Line',
    },
  ]);
  const { eventBus } = useToolbar();
  const { dispatch } = useFabricCanvas();
  const { fabricCanvas } = usePDFEditorContext();

  /**
   * Handler for the shape button click
   * Note: it will dispatch the action to enable drawing mode
   * @param action The type of shape to draw
   */
  const handleClick = (action: FabricObjectTypes) => {
    select('shape', action);
    // Enable drawing mode for the selected shape
    console.log('dispatching ENABLE_DRAWING_MODE for shape', action);
    dispatch({
      type: FabricCanvasActionTypes.ENABLE_DRAWING_MODE,
      payload: { fabricCanvas, shape: action },
    });
    eventBus.dispatch(onChangeEvent, { [accessor]: action });
  };

  useUpdateEffect(() => {
    if (defaultValues?.[accessor] !== undefined) {
      select('shape', defaultValues?.[accessor] as FabricObjectTypes);
    }

    return () => {
      deselect('shape');
    };
  }, [defaultValues?.[accessor]]);

  const getFillOpacity = (action: Action) => {
    return action.isSelected ? 1 : 0.6;
  };

  return (
    <SubToolBarButtonContainer isDisabled={disabled} p='0'>
      {actions.map(action => (
        <SubToolbarItemTooltip
          key={action.action}
          tooltip={`${tooltip} ${action.label}`}
          disabled={disabled}
        >
          <SubToolBarButtonContainer
            onClick={() => handleClick(action.action)}
            isDisabled={disabled}
            shouldApplyStyles
          >
            <Icon
              as={action.icon}
              fillOpacity={getFillOpacity(action)}
              strokeOpacity={getFillOpacity(action)}
            />
          </SubToolBarButtonContainer>
        </SubToolbarItemTooltip>
      ))}
    </SubToolBarButtonContainer>
  );
};
