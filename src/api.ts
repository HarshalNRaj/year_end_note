import type { AdminSettings, CapsuleData, CapsuleStatus, Friend, FriendPayload } from './types';

function authHeaders(token: string | null): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchStatus(): Promise<CapsuleStatus> {
  const res = await fetch('/api/status', { cache: 'no-store' });
  return parseResponse<CapsuleStatus>(res);
}

export async function fetchCapsule(token: string | null, preview = false): Promise<CapsuleData> {
  const query = preview ? '?preview=1' : '';
  const res = await fetch(`/api/capsule${query}`, {
    cache: 'no-store',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return parseResponse<CapsuleData>(res);
}

export async function setupAdminPasscode(passcode: string): Promise<{ token: string; authenticated: boolean }> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  return parseResponse(res);
}

export async function loginAdmin(passcode: string): Promise<{ token: string; authenticated: boolean }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  return parseResponse(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: authHeaders(token),
  }).catch(() => {});
}

export async function fetchAdminData(
  token: string
): Promise<{ friends: Friend[]; settings: AdminSettings }> {
  const res = await fetch('/api/admin/friends', {
    cache: 'no-store',
    headers: authHeaders(token),
  });
  return parseResponse(res);
}

export async function createFriend(token: string, payload: Partial<FriendPayload>): Promise<Friend> {
  const res = await fetch('/api/admin/friends', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{ friend: Friend }>(res);
  return data.friend;
}

export async function updateFriend(
  token: string,
  id: number,
  payload: Partial<FriendPayload>
): Promise<Friend> {
  const res = await fetch(`/api/admin/friends/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{ friend: Friend }>(res);
  return data.friend;
}

export async function deleteFriend(token: string, id: number): Promise<void> {
  const res = await fetch(`/api/admin/friends/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseResponse<{ ok: boolean }>(res);
}

export async function uploadFriendPhoto(token: string, dataUrl: string): Promise<string> {
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ dataUrl }),
  });
  const data = await parseResponse<{ photoUrl: string }>(res);
  return data.photoUrl;
}

export async function updateAdminSettings(
  token: string,
  payload: Partial<AdminSettings>
): Promise<AdminSettings & { unlocked: boolean; unlockEpochMs: number; unlockIso: string; unlockIst: string }> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}
