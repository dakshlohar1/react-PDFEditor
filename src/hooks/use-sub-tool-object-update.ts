import { useUpdateEffect } from '@chakra-ui/react';

import { useFabricCanvas } from '../contexts';
import {
  ActionableActions,
  ActionAndSubToolbarItemMappingType,
  SubToolbarItem,
} from '../types';

export type UseSubToolObjectUpdate = {
  toolBarItems: ActionAndSubToolbarItemMappingType[ActionableActions];
  filterCallback?: (
    item: SubToolbarItem,
    activeObject: fabric.Object | null,
  ) => boolean;
  setter: (
    items: ActionAndSubToolbarItemMappingType[ActionableActions],
  ) => void;
};

/**
 * Hook to update the sub toolbar items based on the active object
 * @param toolBarItems Array of sub toolbar items which needs to be updated
 * @param filterCallback Callback function to filter out the sub toolbar items
 * @param setter Setter function to update the sub toolbar items
 */
export const useSubToolObjectUpdate = (options: UseSubToolObjectUpdate) => {
  const { toolBarItems, filterCallback, setter } = options;
  const {
    state: { activeObject },
  } = useFabricCanvas();

  useUpdateEffect(() => {
    if (activeObject) {
      const selectionProperties = activeObject?.toObject();
      // Update the default values of the sub toolbar items based on the active object by mapping the valueAccessor
      const newSubToolbarItems = toolBarItems?.map(item => {
        if (item.valueAccessor) {
          return {
            ...item,
            defaultValues: {
              ...item.defaultValues,
              [item.valueAccessor]: selectionProperties[item.valueAccessor],
            },
          };
        }
        return item;
      });

      const filteredSubToolbarItems = filterCallback
        ? newSubToolbarItems?.filter(item => filterCallback(item, activeObject))
        : newSubToolbarItems;

      return setter(filteredSubToolbarItems);
    }
    setter(toolBarItems);
  }, [activeObject]);
};
