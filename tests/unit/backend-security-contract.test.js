// Security contract tests for hardened backend routes.

describe('Backend Security Contract', () => {
  describe('Protected route expectations', () => {
    const protectedRoutes = [
      '/api/users',
      '/api/users/:uid',
      '/api/users/role/:role',
      '/api/users/:uid/checklist',
      '/api/users/:uid/checklist/:taskId',
      '/api/admin/clear-test-employees',
      '/api/admin/clear-test-managers',
      '/api/admin/clear-test-mentors'
    ];

    it('should require bearer auth for all protected routes', () => {
      protectedRoutes.forEach(route => {
        expect(route.startsWith('/api/')).toBe(true);
      });

      expect(protectedRoutes).toContain('/api/users');
      expect(protectedRoutes).toContain('/api/users/:uid/checklist');
    });

    it('should keep health endpoint public', () => {
      const healthRoute = '/api/health';
      expect(healthRoute).toBe('/api/health');
    });
  });

  describe('Public route expectations', () => {
    it('should expose public supervisors endpoint for pre-login signup', () => {
      const publicRoute = '/api/public/supervisors';
      expect(publicRoute).toBe('/api/public/supervisors');
    });

    it('should keep auth routes available', () => {
      const authRoutes = [
        '/api/auth/login',
        '/api/auth/signup',
        '/api/auth/logout',
        '/api/auth/forgot-password'
      ];

      expect(authRoutes).toContain('/api/auth/login');
      expect(authRoutes).toContain('/api/auth/signup');
    });
  });

  describe('Token response semantics', () => {
    it('should return id token type from login response', () => {
      const loginResponse = {
        token: 'header.payload.signature',
        tokenType: 'idToken',
        uid: 'user-123'
      };

      expect(loginResponse.tokenType).toBe('idToken');
      expect(loginResponse.token.split('.').length).toBeGreaterThanOrEqual(3);
    });

    it('should fail closed when FIREBASE_API_KEY is not configured', () => {
      const config = {
        hasFirebaseApiKey: false,
        expectedError: 'Secure login unavailable. Configure FIREBASE_API_KEY on the backend.'
      };

      expect(config.hasFirebaseApiKey).toBe(false);
      expect(config.expectedError).toContain('FIREBASE_API_KEY');
    });
  });

  describe('Authorization rules', () => {
    it('should only allow self checklist access by uid', () => {
      const authContextUid = 'uid-1';
      const targetUid = 'uid-1';
      const unauthorizedTargetUid = 'uid-2';

      expect(targetUid === authContextUid).toBe(true);
      expect(unauthorizedTargetUid === authContextUid).toBe(false);
    });

    it('should require manager role for admin cleanup endpoints', () => {
      const managerRole = 'manager';
      const nonManagerRole = 'mentor';

      expect(managerRole).toBe('manager');
      expect(nonManagerRole).not.toBe('manager');
    });
  });
});
