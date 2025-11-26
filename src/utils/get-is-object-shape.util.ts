import { FabricObjectTypes } from '../constants';

/**
 * Checks if the provided object is a shape object based on its type.
 * @param object - The fabric object to check.
 * @returns True if the object is a shape object, false otherwise.
 */
export const getIsObjectShape = (object: fabric.Object | null | undefined) => {
  if (!object) return false;

  const shapeTypes = [
    FabricObjectTypes.RECT,
    FabricObjectTypes.CIRCLE,
    FabricObjectTypes.LINE,
    FabricObjectTypes.ARROW,
  ];

  return shapeTypes.includes(object.type as FabricObjectTypes);
};
