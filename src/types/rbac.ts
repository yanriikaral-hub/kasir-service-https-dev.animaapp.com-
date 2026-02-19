export type Division = {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Branch = {
  id: string;
  name: string;
  address: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Employee = {
  id: string;
  fullName: string;
  username: string;
  password: string;
  divisionId: string;
  branchId: string;
  whatsappNumber: string;
  isActive: boolean;
  idCardPhoto?: string;
  createdAt: Date;
  updatedAt: Date;
};
