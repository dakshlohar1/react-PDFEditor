import { createContext, Dispatch, useContext, useReducer } from 'react';
import {
  PDFOperationAction,
  pdfOperationReducer,
  PDFOperationState,
} from '../reducers';

export const PDFOperationContext = createContext<
  | {
      state: PDFOperationState;
      dispatch: Dispatch<PDFOperationAction>;
    }
  | undefined
>(undefined);

export const PDFOperationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [state, dispatch] = useReducer(pdfOperationReducer, {});

  return (
    <PDFOperationContext.Provider value={{ state, dispatch }}>
      {children}
    </PDFOperationContext.Provider>
  );
};

export const usePDFOperation = () => {
  const context = useContext(PDFOperationContext);
  if (context === undefined) {
    throw new Error(
      'usePDFOperationContext must be used within a PDFOperationProvider',
    );
  }
  return context;
};
