export interface Contribution {
  who: string;
  amount: number;
  date: string;
}

export interface Expense {
  label: string;
  amount: number;
  date: string;
}

export interface Project {
  id: string;
  name: string;
  status: 'Active' | 'Completed' | 'Planned' | 'Archived';
  target: number;
  raised: number;
  summary: string;
  description: string;
  started: string;
  contributions: Contribution[];
  expenses: Expense[];
}

export interface CreateProjectInput {
  title: string;
  summary: string;
  description: string;
  targetAmount: number;
  startDate: string;
}

export interface AddContributionInput {
  projectId: string;
  who: string;
  amount: number;
  date: string;
}

export interface AddExpenseInput {
  projectId: string;
  label: string;
  amount: number;
  date: string;
}
