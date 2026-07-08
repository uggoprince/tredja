export interface ActivityEntry {
  id: string;
  who: string;
  action: string;
  target: string;
  detail: string;
  amount: number | null;
  when: string;
}
