// Every call to the server is in this file.

const TIMEOUT_MS = 12000;

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }

  // True when the server could not be reached at all.
  get isNetwork() {
    return this.status === 0;
  }
}

async function request(method, path, { token, body } = {}) {
  let response;
  let data = null;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const raw = await response.text();
    data = raw ? parse(raw) : null;
  } catch {
    throw new ApiError(0, 'network', 'No internet connection. Check your internet and try again.');
  }
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error?.code ?? 'server_error',
      data?.error?.message ?? 'We cannot reach the server right now. Please try again soon.',
    );
  }
  return data;
}

function parse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null; // for example an error page from the hosting site
  }
}

const id = encodeURIComponent;

export const api = {
  signUp: (body) => request('POST', '/auth/signup', { body }),
  signIn: (body) => request('POST', '/auth/login', { body }),
  signOut: (token) => request('POST', '/auth/logout', { token }),

  getExams: () => request('GET', '/exams'),
  chooseExam: (token, examId, streamId) => request('PUT', '/me/exam', { token, body: { examId, streamId } }),
  changeEmail: (token, email, password) => request('PUT', '/me/email', { token, body: { email, password } }),
  changePassword: (token, password, newPassword) =>
    request('PUT', '/me/password', { token, body: { password, newPassword } }),
  finishGuide: (token) => request('PUT', '/me/guide', { token }),
  deleteAccount: (token, password) => request('POST', '/me/delete', { token, body: { password } }),
  savePlan: (token, targetDay, day) => request('PUT', '/me/plan', { token, body: { targetDay, day } }),
  removePlan: (token) => request('DELETE', '/me/plan', { token }),
  saveGoal: (token, topics) => request('PUT', '/goal', { token, body: { topics } }),
  removeGoal: (token) => request('DELETE', '/goal', { token }),
  getState: (token, day) => request('GET', `/state?day=${day}`, { token }),

  setTopic: (token, topicId, done, day) =>
    done
      ? request('PUT', `/progress/${id(topicId)}`, { token, body: { day } })
      : request('DELETE', `/progress/${id(topicId)}`, { token }),
  setRevision: (token, topicId, done, day) =>
    done
      ? request('PUT', `/revisions/${id(topicId)}`, { token, body: { day } })
      : request('DELETE', `/revisions/${id(topicId)}?day=${day}`, { token }),
  setDifficult: (token, topicId, isDifficult) =>
    request(isDifficult ? 'PUT' : 'DELETE', `/difficult/${id(topicId)}`, { token }),
  setDaily: (token, itemId, done, day) =>
    done
      ? request('PUT', `/daily/${id(itemId)}`, { token, body: { day } })
      : request('DELETE', `/daily/${id(itemId)}?day=${day}`, { token }),

  createInvite: (token) => request('POST', '/invites', { token }),
  getInvite: (token, code) => request('GET', `/invites/${id(code)}`, { token }),
  joinInvite: (token, code) => request('POST', `/invites/${id(code)}/join`, { token }),
  stopPartner: (token) => request('DELETE', '/partner', { token }),
};
