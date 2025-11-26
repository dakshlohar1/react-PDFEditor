import { ComponentWithAs, IconProps } from '@chakra-ui/react';
import {
  AddImageIcon,
  CalloutTextBoxIcon,
  HandIcon,
  NavigationArrowIcon,
  SampleTextIcon,
  ShapesIcon,
  TextBoxIcon,
  TextSelectionTool,
} from '../components/icons';

export type PrimaryTool =
  | 'hand'
  | 'select'
  | 'selectText'
  | 'textBox'
  | 'shapes'
  | 'callout'
  | 'image'
  | 'sampleMarkups';

/**
 * Primary tool type
 * @type {string}
 * @constant markup - Markup tools like shapes, text box, etc.
 * @constant action - Action tools like hand, select and select text,
 */
export type PrimaryToolType = 'markup' | 'action';

export type PrimaryToolbarItem = {
  label: string;
  icon: ComponentWithAs<'svg', IconProps>;
  isSelected: boolean;
  isDisabled: boolean;
  tool: PrimaryTool;
  type: PrimaryToolType;
};

export const primaryToolbarItemsDefaultValue: PrimaryToolbarItem[] = [
  {
    label: 'Hand',
    icon: HandIcon,
    isSelected: true,
    isDisabled: false,
    tool: 'hand',
    type: 'action',
  },
  {
    label: 'Select',
    icon: NavigationArrowIcon,
    isDisabled: false,
    isSelected: false,
    tool: 'select',
    type: 'action',
  },
  {
    label: 'Select Text',
    icon: TextSelectionTool,
    isDisabled: false,
    isSelected: false,
    tool: 'selectText',
    type: 'action',
  },
  {
    label: 'Text Box',
    icon: TextBoxIcon,
    isDisabled: false,
    isSelected: false,
    tool: 'textBox',
    type: 'markup',
  },
  {
    label: 'Shapes',
    icon: ShapesIcon,
    isDisabled: false,
    isSelected: false,
    tool: 'shapes',
    type: 'markup',
  },
  {
    label: 'Callout',
    icon: CalloutTextBoxIcon,
    isDisabled: true,
    isSelected: false,
    tool: 'callout',
    type: 'markup',
  },
  {
    label: 'Add Image',
    icon: AddImageIcon,
    isDisabled: true,
    isSelected: false,
    tool: 'image',
    type: 'markup',
  },
  {
    label: 'Sample Markups',
    icon: SampleTextIcon,
    isDisabled: true,
    isSelected: false,
    tool: 'sampleMarkups',
    type: 'markup',
  },
];

/**
 * Simple mapping between the primary
 * tool name and the default value
 */
export const primaryToolbarItemsDefaultValueMap =
  primaryToolbarItemsDefaultValue.reduce((acc, item) => {
    acc[item.tool] = item;
    return acc;
  }, {} as Record<PrimaryTool, PrimaryToolbarItem>);
