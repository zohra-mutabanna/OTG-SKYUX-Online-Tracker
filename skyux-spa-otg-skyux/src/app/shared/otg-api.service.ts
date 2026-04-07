import { Injectable } from '@angular/core';

import { OtgUser, SignInResponse, SignUpResponse } from './models';

@Injectable({
  providedIn: 'root'
})
export class OtgApiService {
  private readonly authTokenKey = 'authToken';
  private readonly currentUserKey = 'currentUser';
  private readonly requestTimeoutMs = 12000;
  private readonly demoDisplayNames: Record<string, string> = {
    'manager.demo@otg.local': 'Amanda (Manager)',
    'mentor.demo@otg.local': 'Henry (Mentee)',
    'employee.demo@otg.local': 'Swati (Employee)'
  };
  private readonly isLocalHost = this.resolveIsLocalHost() || this.isBlackbaudDemoHost();
  private readonly localApiBaseUrl = 'http://localhost:3100/api';
  private readonly remoteApiBaseUrl = 'https://otg2026.onrender.com/api';
  private readonly apiBaseUrl = this.isLocalHost
    ? this.localApiBaseUrl
    : this.remoteApiBaseUrl;

  private readonly allowedRoles: OtgUser['role'][] = ['manager', 'mentor', 'new_team_member'];

  public async signIn(email: string, password: string): Promise<SignInResponse> {
    const sanitizedEmail = email.trim().toLowerCase();
    try {
      const response = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: sanitizedEmail, password })
      });

      const data = await this.tryParseJson(response);
      if (!response.ok) {
        return {
          success: false,
          message: this.resolveErrorMessage(data, 'Unable to sign in.')
        };
      }

      const user = this.normalizeUser(data);
      const token = this.readSafeString(data?.token);

      if (!user || !token) {
        this.clearSession();
        return {
          success: false,
          message: 'Authentication response was incomplete.'
        };
      }

      return {
        success: true,
        user,
        token
      };
    } catch (error) {
      return {
        success: false,
        message: this.resolveCatchMessage(error)
      };
    }
  }

  public async signUp(payload: {
    email: string;
    password: string;
    username: string;
    role: OtgUser['role'];
    managerId?: string;
    mentorId?: string;
  }): Promise<SignUpResponse> {
    try {
      const response = await this.request('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          email: payload.email.trim().toLowerCase(),
          username: payload.username.trim()
        })
      });

      const data = await this.tryParseJson(response);
      if (!response.ok) {
        return {
          success: false,
          message: this.resolveErrorMessage(data, 'Unable to create account.')
        };
      }

      const user = this.normalizeUser(data);
      if (!user) {
        return {
          success: false,
          message: 'Account was created but profile data is invalid.'
        };
      }

      return {
        success: true,
        user
      };
    } catch (error) {
      return {
        success: false,
        message: this.resolveCatchMessage(error)
      };
    }
  }

  public async getAllUsers(): Promise<OtgUser[]> {
    try {
      const response = await this.request('/users', {
        method: 'GET'
      }, true);

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          this.clearSession();
        }
        return [];
      }

      const users = await this.tryParseJson(response);
      return (Array.isArray(users) ? users : [])
        .map((u: any) => this.normalizeUser(u))
        .filter((u): u is OtgUser => !!u);
    } catch {
      return [];
    }
  }

  public async getPublicSupervisors(): Promise<OtgUser[]> {
    try {
      const response = await this.request('/public/supervisors', {
        method: 'GET'
      });

      if (!response.ok) {
        return [];
      }

      const users = await this.tryParseJson(response);
      return (Array.isArray(users) ? users : [])
        .map((u: any) => this.normalizeUser({
          ...u,
          email: u.email || `${u.username || 'user'}@placeholder.local`
        }))
        .filter((u): u is OtgUser => !!u);
    } catch {
      return [];
    }
  }

  public saveSession(token: string, user: OtgUser): void {
    const normalizedUser = this.normalizeUser(user);
    const normalizedToken = this.readSafeString(token);

    if (!normalizedUser || !normalizedToken) {
      this.clearSession();
      return;
    }

    sessionStorage.setItem(this.authTokenKey, normalizedToken);
    sessionStorage.setItem(this.currentUserKey, JSON.stringify(normalizedUser));
  }

  public clearSession(): void {
    sessionStorage.removeItem(this.authTokenKey);
    sessionStorage.removeItem(this.currentUserKey);
  }

  public getCurrentUser(): OtgUser | undefined {
    const token = this.getAuthToken();
    const userJson = sessionStorage.getItem(this.currentUserKey);
    if (!token || !userJson) {
      this.clearSession();
      return undefined;
    }

    try {
      const parsedUser = JSON.parse(userJson) as OtgUser;
      const normalizedUser = this.normalizeUser(parsedUser);
      if (!normalizedUser) {
        this.clearSession();
        return undefined;
      }

      return normalizedUser;
    } catch {
      this.clearSession();
      return undefined;
    }
  }

  public getAuthToken(): string | undefined {
    const token = sessionStorage.getItem(this.authTokenKey);
    return this.readSafeString(token);
  }

  public hasValidSession(): boolean {
    const token = this.getAuthToken();
    const user = this.getCurrentUser();
    return !!token && !!user;
  }

  private async request(path: string, init: RequestInit, includeAuth = false): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> || {})
    };

    if (includeAuth) {
      const token = this.getAuthToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, this.requestTimeoutMs);

    try {
      return await fetch(`${this.apiBaseUrl}${path}`, {
        ...init,
        headers,
        cache: 'no-store',
        mode: 'cors',
        signal: controller.signal
      });
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  private async tryParseJson(response: Response): Promise<any> {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }

  private normalizeUser(candidate: any): OtgUser | undefined {
    const id = this.readSafeString(candidate?.id || candidate?.uid);
    const email = this.readSafeString(candidate?.email);
    const username = this.readSafeString(candidate?.username);
    const role = this.readSafeString(candidate?.role) as OtgUser['role'];

    if (!id || !email || !username || !this.allowedRoles.includes(role)) {
      return undefined;
    }

    return {
      id,
      uid: this.readSafeString(candidate?.uid) || id,
      email,
      username: this.resolveDisplayName(email, username),
      role,
      managerId: this.readSafeString(candidate?.managerId),
      mentorId: this.readSafeString(candidate?.mentorId),
      isActive: candidate?.isActive,
      timezone: this.readSafeString(candidate?.timezone)
    };
  }

  private readSafeString(value: any): string | undefined {
    if (typeof value !== 'string') {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }

  private resolveDisplayName(email: string, fallback: string): string {
    return this.demoDisplayNames[email.toLowerCase()] || fallback;
  }

  private resolveErrorMessage(data: any, fallback: string): string {
    const backend = this.readSafeString(data?.error) || this.readSafeString(data?.message);
    return backend || fallback;
  }

  private resolveCatchMessage(error: unknown): string {
    if ((error as any)?.name === 'AbortError') {
      return 'Request timed out. Please try again.';
    }

    return (error as Error)?.message || 'Unexpected error. Please try again.';
  }

  private resolveIsLocalHost(): boolean {
    const hostname = window.location.hostname.toLowerCase();
    return hostname === 'localhost'
      || hostname === '127.0.0.1'
      || hostname === '::1'
      || hostname.endsWith('.local');
  }

  private isBlackbaudDemoHost(): boolean {
    const hostname = window.location.hostname.toLowerCase();
    return hostname.includes('host.nxt.blackbaud.com') || hostname.includes('nxt.blackbaud.com');
  }
}
