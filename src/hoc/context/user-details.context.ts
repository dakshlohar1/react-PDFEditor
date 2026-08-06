import { createContext } from 'react';

export type UserDetails = {
  id?: number;
  name?: string;
  email?: string;
};

export type UserDetailsContextType = {
  userDetails?: UserDetails;
};

export const UserDetailsContext = createContext<UserDetailsContextType>({
  userDetails: { id: 1 },
});
