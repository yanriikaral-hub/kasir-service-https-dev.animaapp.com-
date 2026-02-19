export type AuthUser = {
  id: string;
  fullName: string;
  username: string;
  divisionId: string;
  divisionName?: string;
  branchId: string;
  branchName?: string;
  role: string; // For backward compatibility
  features: string[]; // List of allowed feature IDs
};
