import { PrimaryToolbarItem } from '../constants';

export type ToolbarState = {
  /**
   * The primary tools array with selected tools marked as selected
   */
  primaryTools: PrimaryToolbarItem[];

  /**
   * The primary toolbar item that is selected by user interaction
   */
  selectedPrimaryTool: PrimaryToolbarItem | undefined | null;

  /**
   * The sub toolbar options value
   * Determines the current values set in the sub toolbar options,
   * so that we can use these values to draw a shape or text box.
   * @summary
   * The value of this object will reset to an empty object when the primary toolbar item is changed.
   */
  subToolBarOptionsValue: object;
};

export enum ToolbarActionTypes {
  SET_PRIMARY_TOOL = 0,
  SET_SUB_TOOLBAR_OPTIONS_VALUE = 1,
}

export type ToolbarAction =
  | {
      type: ToolbarActionTypes.SET_PRIMARY_TOOL;
      payload: {
        tool: PrimaryToolbarItem | undefined | null;
      };
    }
  | {
      type: ToolbarActionTypes.SET_SUB_TOOLBAR_OPTIONS_VALUE;
      /**
       * The payload object containing the sub toolbar options value
       * like: fill, stroke, strokeWidth, fontSize, fontFamily, etc. for a shape or text box
       * @example
       * {
       *  fill: 'red',  // Fill color of the shape
       *  stroke: 'black', // Stroke color of the shape
       * }
       */
      payload: object;
    };

export const toolbarReducer = (
  state: ToolbarState,
  action: ToolbarAction,
): ToolbarState => {
  switch (action.type) {
    case ToolbarActionTypes.SET_PRIMARY_TOOL: {
      const { tool: selectedTool } = action.payload;
      let shouldUpdateSubToolbarOptions = true;
      const updatedPrimaryTool = state.primaryTools.map(item => {
        /*
         * If no selected tool, deselect only the markup tools
         * and remain the action tools as it is
         * this case will be used when user select multiple objects and we
         * need to deselect the markup tool,
         * cause we can't determine the selected markup tool for multiple objects
         */
        if (!selectedTool) {
          // this is a special case when the selected tool is null
          return item.type === 'markup' ? { ...item, isSelected: false } : item;
        }
        // If the current item is the selected tool, mark it as selected
        if (item.tool === selectedTool.tool) {
          if (item.isSelected) {
            // If the selected tool is already selected, don't reset the sub toolbar options
            shouldUpdateSubToolbarOptions = false;
          }
          return { ...item, isSelected: true };
        }

        // If the selected tool is a markup type
        if (selectedTool.type === 'markup') {
          // Ensure 'select' is selected for action type and deselect other action tools
          if (item.type === 'action') {
            return { ...item, isSelected: item.tool === 'select' };
          }
          // Deselect other markup tools
          return { ...item, isSelected: false };
        }

        // If the selected tool is an action type
        if (selectedTool.type === 'action') {
          // If it's 'select', keep markup tools' current state
          if (selectedTool.tool === 'select') {
            return item.type === 'action'
              ? { ...item, isSelected: false }
              : item;
          }
          // If it's not 'select', deselect all markup tools and other action tools
          return { ...item, isSelected: false };
        }

        // This line should never be reached, but TypeScript will be happy
        return item;
      });

      return {
        ...state,
        selectedPrimaryTool: selectedTool,
        subToolBarOptionsValue: shouldUpdateSubToolbarOptions
          ? {} // Reset the sub toolbar options
          : state.subToolBarOptionsValue, // Keep the current sub toolbar options if the selected tool is already selected
        primaryTools: updatedPrimaryTool,
      };
    }
    case ToolbarActionTypes.SET_SUB_TOOLBAR_OPTIONS_VALUE: {
      return {
        ...state,
        subToolBarOptionsValue: {
          ...state.subToolBarOptionsValue,
          ...action.payload,
        },
      };
    }
    default:
      return state;
  }
};
