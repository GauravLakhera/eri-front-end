export interface Taxpayer {
  _id: string;
  firstName: string;
  lastName: string;
  pan: string;
  dob: string;
  email?: string;
  mobile?: string;
  isLinked: boolean;
  linkedAt?: string;
  createdAt: string;
}

export interface Return {
  _id: string;
  taxpayerId: any;
  assessmentYear: string;
  returnType: string;
  status: string;
  arnNumber?: string;
  acknowledgementNumber?: string;
  filedDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}