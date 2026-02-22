export interface Member {
  id: string;
  name: string;
}

export interface Group {
  id: string;
  name: string;
  members: Member[];
}

export interface Expense {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  paidBy: string; // member id
  participants: string[]; // member ids who share this expense
  date: string;
}

export interface Balance {
  from: string; // member id
  to: string;   // member id
  amount: number;
}
