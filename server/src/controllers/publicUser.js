// The only student fields that ever leave the server, and only to that same student.
export function publicUser(user) {
  return {
    name: user.name,
    username: user.username,
    email: user.email ?? null,
    examId: user.examId,
    streamId: user.streamId,
    showGuide: user.showGuide === true,
  };
}
