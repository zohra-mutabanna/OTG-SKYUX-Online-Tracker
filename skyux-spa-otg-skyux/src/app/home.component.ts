import {
  Component
} from '@angular/core';

import {
  Router
} from '@angular/router';

import {
  OtgApiService
} from './shared/otg-api.service';

import {
  OtgUser
} from './shared/models';

@Component({
  selector: 'my-home',
  templateUrl: './home.component.html'
})
export class HomeComponent {
  public readonly isLocalDemo = this.resolveIsLocalDemo() || this.isBlackbaudDemoHost();
  public loginEmail = '';
  public loginPassword = '';
  public loginMessage = '';

  public showSignup = false;
  public signupUsername = '';
  public signupEmail = '';
  public signupPassword = '';
  public signupRole: OtgUser['role'] = 'new_team_member';
  public signupManagerId: string | undefined;
  public signupMentorId: string | undefined;
  public signupMessage = '';

  public managers: OtgUser[] = [];
  public mentors: OtgUser[] = [];

  public loadingLogin = false;
  public loadingSignup = false;

  constructor(
    private readonly api: OtgApiService,
    private readonly router: Router
  ) {
    if (this.api.hasValidSession()) {
      this.router.navigate(['/about']);
      return;
    }

    this.api.clearSession();

    this.loadSupervisors();
  }

  public async onLogin(): Promise<void> {
    const email = this.loginEmail.trim();
    const password = this.loginPassword;

    if (!email || !password) {
      this.loginMessage = 'Email and password are required.';
      return;
    }

    this.loadingLogin = true;
    this.loginMessage = '';

    const result = await this.api.signIn(email, password);
    this.loadingLogin = false;

    if (!result.success || !result.user || !result.token) {
      this.loginMessage = result.message || 'Login failed. Please try again.';
      return;
    }

    this.api.saveSession(result.token, result.user);
    this.router.navigate(['/about']);
  }

  public async onSignup(): Promise<void> {
    this.loadingSignup = true;
    this.signupMessage = '';

    const username = this.signupUsername.trim();
    const email = this.signupEmail.trim();

    if (this.signupPassword.length < 6) {
      this.loadingSignup = false;
      this.signupMessage = 'Password must be at least 6 characters.';
      return;
    }

    if (!username || !email) {
      this.loadingSignup = false;
      this.signupMessage = 'Username and email are required.';
      return;
    }

    if (this.requiresManager() && !this.signupManagerId) {
      this.loadingSignup = false;
      this.signupMessage = 'Please choose a manager for this role.';
      return;
    }

    if (this.requiresMentor() && !this.signupMentorId) {
      this.loadingSignup = false;
      this.signupMessage = 'Please choose a mentor for new team members.';
      return;
    }

    const result = await this.api.signUp({
      email,
      password: this.signupPassword,
      username,
      role: this.signupRole,
      managerId: this.signupRole === 'manager' ? undefined : this.signupManagerId,
      mentorId: this.signupRole === 'new_team_member' ? this.signupMentorId : undefined
    });

    if (!result.success) {
      this.loadingSignup = false;
      this.signupMessage = result.message || 'Unable to create account.';
      return;
    }

    const loginResult = await this.api.signIn(email, this.signupPassword);
    this.loadingSignup = false;

    if (loginResult.success && loginResult.user && loginResult.token) {
      this.api.saveSession(loginResult.token, loginResult.user);
      this.router.navigate(['/about']);
      return;
    }

    this.signupMessage = 'Account created. Please sign in with your new credentials.';
    this.showSignup = false;
  }

  public requiresManager(): boolean {
    return this.signupRole === 'mentor' || this.signupRole === 'new_team_member';
  }

  public requiresMentor(): boolean {
    return this.signupRole === 'new_team_member';
  }

  private async loadSupervisors(): Promise<void> {
    const users = await this.api.getPublicSupervisors();
    this.managers = users
      .filter(u => u.role === 'manager' && u.isActive !== false)
      .sort((a, b) => a.username.localeCompare(b.username));
    this.mentors = users
      .filter(u => u.role === 'mentor' && u.isActive !== false)
      .sort((a, b) => a.username.localeCompare(b.username));
  }

  private resolveIsLocalDemo(): boolean {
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
