import {
  Component
} from '@angular/core';

import {
  Router
} from '@angular/router';

import {
  OtgApiService
} from '../shared/otg-api.service';

import {
  OtgUser
} from '../shared/models';

@Component({
  selector: 'my-about',
  templateUrl: './about.component.html'
})
export class AboutComponent {
  public readonly isLocalDemo = this.resolveIsLocalDemo() || this.isBlackbaudDemoHost();
  public currentUser: OtgUser | undefined;
  public allUsers: OtgUser[] = [];
  public statusMessage = '';

  public readonly roleChecklist: Record<string, string[]> = {
    manager: [
      'Review team performance metrics',
      'Approve project plans',
      'Schedule one-on-one meetings'
    ],
    mentor: [
      'Review mentee progress',
      'Prepare coaching material',
      'Provide weekly feedback'
    ],
    new_team_member: [
      'Complete onboarding checklist',
      'Set up development environment',
      'Meet your mentor/team lead'
    ]
  };

  public checklistState: boolean[] = [];

  constructor(
    private readonly api: OtgApiService,
    private readonly router: Router
  ) {
    if (!this.api.hasValidSession()) {
      this.api.clearSession();
      this.router.navigate(['/']);
      return;
    }

    const user = this.api.getCurrentUser();
    if (!user) {
      this.api.clearSession();
      this.router.navigate(['/']);
      return;
    }

    this.currentUser = user;
    this.loadDashboard();
  }

  public getChecklist(): string[] {
    if (!this.currentUser) {
      return [];
    }

    return this.roleChecklist[this.currentUser.role] || this.roleChecklist.new_team_member;
  }

  public async logout(): Promise<void> {
    this.api.clearSession();
    this.router.navigate(['/']);
  }

  public onChecklistToggle(index: number, checked: boolean): void {
    this.checklistState[index] = checked;
    this.persistChecklist();
  }

  public completedCount(): number {
    return this.checklistState.filter(value => value).length;
  }

  public managerName(): string {
    if (!this.currentUser?.managerId) {
      return 'Not assigned';
    }

    return this.findUser(this.currentUser.managerId)?.username || 'Not assigned';
  }

  public mentorName(): string {
    if (!this.currentUser?.mentorId) {
      return 'Not assigned';
    }

    return this.findUser(this.currentUser.mentorId)?.username || 'Not assigned';
  }

  public teamMembersForMentor(): OtgUser[] {
    if (!this.currentUser) {
      return [];
    }

    return this.allUsers.filter(u => u.role === 'new_team_member' && u.mentorId === this.currentUser?.id);
  }

  public directReportsForManager(): OtgUser[] {
    if (!this.currentUser) {
      return [];
    }

    return this.allUsers.filter(u => u.managerId === this.currentUser?.id);
  }

  private async loadDashboard(): Promise<void> {
    this.allUsers = await this.api.getAllUsers();
    if (!this.allUsers.length) {
      // If session is no longer valid, force sign-in.
      if (!this.api.hasValidSession()) {
        this.api.clearSession();
        this.router.navigate(['/']);
        return;
      }
    }

    this.checklistState = this.loadChecklistState();
    this.statusMessage = 'Dashboard loaded from secure OTG backend.';
  }

  private findUser(id: string): OtgUser | undefined {
    return this.allUsers.find(user => user.id === id || user.uid === id);
  }

  private checklistStorageKey(): string {
    return `otg_skyux_checklist_${this.currentUser?.id || ''}`;
  }

  private loadChecklistState(): boolean[] {
    const length = this.getChecklist().length;
    const raw = sessionStorage.getItem(this.checklistStorageKey());
    if (!raw) {
      return new Array(length).fill(false);
    }

    try {
      const parsed = JSON.parse(raw) as boolean[];
      const state = new Array(length).fill(false);
      parsed.slice(0, length).forEach((value, index) => {
        state[index] = !!value;
      });
      return state;
    } catch {
      return new Array(length).fill(false);
    }
  }

  private persistChecklist(): void {
    sessionStorage.setItem(this.checklistStorageKey(), JSON.stringify(this.checklistState));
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
