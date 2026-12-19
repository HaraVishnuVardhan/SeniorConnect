const API_ROOT = process.env.API_URL || 'http://127.0.0.1:5000/api';

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(path, { token, method = 'GET', body } = {}) {
  const response = await fetch(`${API_ROOT}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => ({}));
  return { response, payload };
}

const login = async (rollNumber) => {
  const result = await request('/auth/login', {
    method: 'POST',
    body: { rollNumber, password: 'seniorconnect-demo' },
  });
  expect(result.response.ok, `Login failed for ${rollNumber}: ${result.payload.message}`);
  return result.payload;
};

async function run() {
  const app = await fetch(API_ROOT.replace(/\/api$/, '/'));
  expect(app.ok, 'The production server did not serve the built React application.');
  const health = await request('/health');
  expect(health.response.ok, 'Health endpoint did not respond.');

  const session = await login('AM.EN.U4ELC24049');
  const { token, user } = session;
  expect(user.department === 'ELC' && user.batchYear === 2024, 'Roster identity was not preserved at login.');

  const directory = await request('/users/directory', { token });
  expect(directory.response.ok, `Directory failed: ${directory.payload.message}`);
  expect(directory.payload.groups.seniors.length === 4, 'A 2024 student should see the four seeded 2022/2023 seniors.');
  expect(directory.payload.groups.juniors.length === 2, 'A 2024 student should see the two seeded 2025 juniors.');

  const accepted = directory.payload.groups.seniors.find((person) => person.relationship === 'accepted');
  expect(accepted, 'Seed data did not include an accepted connection.');
  const thread = await request(`/messages/${accepted.id}`, { token });
  expect(thread.response.ok && Array.isArray(thread.payload.messages), 'Accepted connections should be able to open a message thread.');

  const unconnected = directory.payload.groups.seniors.find((person) => person.name === 'Meera Iyer' && person.relationship === 'none');
  expect(unconnected, 'Seed data did not include the expected unconnected senior.');
  const pending = await request(`/connections/${unconnected.id}/request`, { token, method: 'POST' });
  expect(pending.response.status === 201, `Connection request failed: ${pending.payload.message}`);
  const lockedThread = await request(`/messages/${unconnected.id}`, { token });
  expect(lockedThread.response.status === 403, 'Messages must stay locked while a request is pending.');

  const recipientSession = await login('AM.EN.U4EEE22001');
  const block = await request(`/connections/${pending.payload.connection.id}`, {
    token: recipientSession.token,
    method: 'PATCH',
    body: { action: 'block' },
  });
  expect(block.response.ok, `Blocking failed: ${block.payload.message}`);
  const afterBlock = await request('/users/directory', { token });
  expect(![...afterBlock.payload.groups.seniors, ...afterBlock.payload.groups.peers, ...afterBlock.payload.groups.juniors].some((person) => person.id === unconnected.id), 'Blocked students must be excluded from discovery.');

  const upload = await request('/resources', {
    token,
    method: 'POST',
    body: {
      title: 'Smoke-test authorized notes',
      description: 'A test-only approved-link upload.',
      type: 'Notes',
      subject: 'Circuit Analysis',
      semester: 4,
      branchScope: 'Both',
      externalUrl: 'https://example.com/seniorconnect-smoke-notes',
    },
  });
  expect(upload.response.status === 201, `Resource submission failed: ${upload.payload.message}`);
  expect(upload.payload.resource.moderationStatus === 'pending', 'New resources must start in moderation.');

  const queue = await request('/admin/resources?status=pending', { token });
  expect(queue.response.ok, 'Admin should be able to view the pending resource queue.');
  const uploaded = queue.payload.resources.find((resource) => resource._id === upload.payload.resource._id);
  expect(uploaded, 'New resource was absent from the pending moderation queue.');
  const approval = await request(`/admin/resources/${uploaded._id}/moderation`, { token, method: 'PATCH', body: { status: 'approved' } });
  expect(approval.response.ok, `Resource approval failed: ${approval.payload.message}`);

  const library = await request('/resources', { token });
  expect(library.response.ok && library.payload.resources.some((resource) => resource._id === uploaded._id), 'Approved resource did not appear in the shared library.');
  console.log('SeniorConnect smoke test passed: production serving, roster, cohorts, gated chat, blocking, and moderation are working.');
}

run().catch((error) => {
  console.error(`SeniorConnect smoke test failed: ${error.message}`);
  process.exit(1);
});
