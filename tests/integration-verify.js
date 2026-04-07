#!/usr/bin/env node
/**
 * Integration Test: Local Environment Verification
 * 
 * This script verifies that the frontend and backend can:
 * 1. Start without errors
 * 2. Communicate over HTTP/CORS
 * 3. Validate API endpoints
 * 
 * Usage:
 *   node tests/integration-verify.js
 * 
 * Requires both services running:
 *   Terminal 1: cd backend && npm start
 *   Terminal 2: cd skyux-spa-otg-skyux && npm start
 */

import fetch from 'node-fetch';

const BACKEND_URL = 'http://localhost:3000';
const TESTS_PASSED = [];
const TESTS_FAILED = [];

async function test(name, fn) {
  try {
    await fn();
    TESTS_PASSED.push(name);
    console.log(`✅ ${name}`);
  } catch (error) {
    TESTS_FAILED.push(`${name}: ${error.message}`);
    console.log(`❌ ${name}: ${error.message}`);
  }
}

async function main() {
  console.log('\n🔍 OTG 2026 Integration Test\n');

  // Test 1: Backend Health
  await test('Backend health check', async () => {
    const res = await fetch(`${BACKEND_URL}/api/health`);
    if (!res.ok) throw new Error(`Expected 200, got ${res.status}`);
    const data = await res.json();
    if (data.status !== 'ok') throw new Error('Health status not ok');
  });

  // Test 2: Public supervisors endpoint
  await test('Public supervisors endpoint accessible', async () => {
    const res = await fetch(`${BACKEND_URL}/api/public/supervisors`);
    if (!res.ok) throw new Error(`Expected 200, got ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('Expected array response');
  });

  // Test 3: Protected users endpoint (should fail without auth)
  await test('Protected users endpoint requires auth', async () => {
    const res = await fetch(`${BACKEND_URL}/api/users`);
    if (res.status !== 401) throw new Error(`Expected 401, got ${res.status}`);
  });

  // Test 4: Login endpoint exists and accepts POST
  await test('Login endpoint available and accepts POST', async () => {
    const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'test' })
    });
    // Endpoint might reject (missing FIREBASE_API_KEY) but shouldn't return 404
    if (res.status === 404) throw new Error('Login endpoint not found');
  });

  // Test 5: Admin endpoints require manager role
  await test('Admin endpoints protected', async () => {
    const res = await fetch(`${BACKEND_URL}/api/admin/clear-test-users`, {
      method: 'POST'
    });
    // Should be 401 (no auth) or 403 (unauthorized), not 404
    if (res.status === 404) throw new Error('Admin endpoint not found');
    if (![401, 403].includes(res.status)) {
      throw new Error(`Expected 401 or 403, got ${res.status}`);
    }
  });

  // Test 6: CORS enabled
  await test('CORS headers present', async () => {
    const res = await fetch(`${BACKEND_URL}/api/health`);
    const corsHeader = res.headers.get('access-control-allow-origin');
    if (!corsHeader) throw new Error('CORS header missing');
  });

  console.log(`\n📊 Results:`);
  console.log(`  ✅ Passed: ${TESTS_PASSED.length}`);
  console.log(`  ❌ Failed: ${TESTS_FAILED.length}`);

  if (TESTS_FAILED.length > 0) {
    console.log(`\n❌ Failures:`);
    TESTS_FAILED.forEach(f => console.log(`  - ${f}`));
    process.exit(1);
  } else {
    console.log(`\n✅ All integration tests passed!\n`);
    process.exit(0);
  }
}

main().catch(err => {
  console.error('Test runner error:', err);
  process.exit(1);
});
