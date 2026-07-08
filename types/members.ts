export interface Member {
  id: string;
  name: string;
  unit: string;
  joinedYear: number;
}

export interface AddMemberInput {
  fullName: string;
  unit: string;
  joinedYear: number;
}
