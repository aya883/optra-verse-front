export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  role: 'JOB_SEEKER' | 'RECRUITER' | 'ADMIN';
  name?: string;
  prenom?: string;
  phone?: string;
  cin?: string;
  address?: string;
  profilePicture?: string;
  resume?: string;
  company?: string;
  position?: string;
  industry?: string;
  website?: string;
  companyLogo?: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
