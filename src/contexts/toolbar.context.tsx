import {
  createContext,
  Dispatch,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';

import { EventBus } from '../utils';
import { primaryToolbarItemsDefaultValue } from '../constants';
import {
  ToolbarAction,
  ToolbarActionTypes,
  toolbarReducer,
  ToolbarState,
} from '../reducers';
import { SubToolbarItemDefaultValue } from '../types';

export const ToolbarContext = createContext<
  | {
      state: ToolbarState;
      dispatch: Dispatch<ToolbarAction>;
      eventBus: EventBus<SubToolbarItemDefaultValue>;
    }
  | undefined
>(undefined);

export const ToolbarProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [state, dispatch] = useReducer(toolbarReducer, {
    primaryTools: primaryToolbarItemsDefaultValue,
    subToolBarOptionsValue: {},
    selectedPrimaryTool: primaryToolbarItemsDefaultValue[0],
  });

  const eventBus = useMemo(
    () => new EventBus<SubToolbarItemDefaultValue>(),
    [],
  );

  //NOTE: - Effect for updating the sub toolbar options value
  // the values will be emitted by the sub toolbar items
  // we are using the event bus and use effect to listen to the changes
  // considering this as a side effect for the toolbar context
  useEffect(() => {
    const handler = (e: SubToolbarItemDefaultValue) => {
      // dispatch the action to update the sub toolbar options value
      dispatch({
        type: ToolbarActionTypes.SET_SUB_TOOLBAR_OPTIONS_VALUE,
        payload: e,
      });
    };
    eventBus.on('*', handler);
    return () => {
      eventBus.off('*', handler);
    };
  }, [eventBus]);

  return (
    <ToolbarContext.Provider value={{ state, dispatch, eventBus }}>
      {children}
    </ToolbarContext.Provider>
  );
};

export const useToolbar = () => {
  const context = useContext(ToolbarContext);
  if (context === undefined) {
    throw new Error('useToolbarContext must be used within a ToolbarProvider');
  }
  return context;
};
