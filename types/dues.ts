export interface DuesColumn {
  key: string;
  label: string;
  type: 'member' | 'money' | 'status' | 'date' | 'text' | 'number';
  w: number;
}

export interface DuesRow {
  id: string;
  memberId: string;
  memberName: string;
  memberUnit: string;
  amount: number;
  status: 'Paid' | 'Unpaid';
  paidOn: string;
  method: string;
  [key: string]: string | number;
}

export interface YearDues {
  rate: number;
  columns: DuesColumn[];
  rows: DuesRow[];
}

export interface DuesStats {
  collected: number;
  expected: number;
  outstanding: number;
  paidCount: number;
  total: number;
  unpaidCount: number;
}

export interface ToggleDuesStatusInput {
  entryId: string;
}

export interface EditDuesCellInput {
  entryId: string;
  key: string;
  value: string;
}

export interface AddDuesRowInput {
  year: number;
}

export interface AddDuesColumnInput {
  year: number;
  type: DuesColumn['type'];
}
