export type { ActionError } from './action';

export interface LoginInput {
  username: string;
  password: string;
}

export interface SignupInput {
  orgName: string;
  username: string;
  password: string;
}

export interface AcceptInviteInput {
  username: string;
  password: string;
}

export interface OrgPickerInput {
  org: string;
}
