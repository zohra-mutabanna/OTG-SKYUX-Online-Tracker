export type UserRole = 'manager' | 'mentor' | 'new_team_member';

export interface OtgUser {
  id: string;
  uid?: string;
  email: string;
  username: string;
  role: UserRole;
  managerId?: string;
  mentorId?: string;
  isActive?: boolean;
  timezone?: string;
}

export interface SignInResponse {
  success: boolean;
  message?: string;
  user?: OtgUser;
  token?: string;
}

export interface SignUpResponse {
  success: boolean;
  message?: string;
  user?: OtgUser;
}
