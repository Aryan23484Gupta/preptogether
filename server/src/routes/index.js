import { Router } from 'express';
import {
  changeEmail,
  changePassword,
  deleteAccount,
  findAccount,
  findMyAccount,
  finishGuide,
  login,
  logout,
  signup,
} from '../controllers/authController.js';
import { chooseExam, listExams } from '../controllers/examController.js';
import { createInvite, getInvite, joinInvite, leavePartner } from '../controllers/partnerController.js';
import { deleteGoal, deletePlan, saveGoal, savePlan } from '../controllers/planController.js';
import {
  markDaily,
  markDifficult,
  markRevision,
  markTopic,
  undoDaily,
  undoDifficult,
  undoRevision,
  undoTopic,
} from '../controllers/progressController.js';
import { getState } from '../controllers/stateController.js';
import { requireExam, requireSignIn } from '../middleware/auth.js';
import { createLimits } from '../middleware/limits.js';
import { requireBody } from '../middleware/validate.js';

export function createRoutes() {
  const router = Router();
  const limits = createLimits();

  // A very small answer without the database. The server visits it to stay awake on Render.
  router.get('/health', (req, res) => res.json({ ok: true }));

  router.get('/exams', listExams);

  router.post('/auth/signup', requireBody, signup);
  router.post('/auth/login', requireBody, findAccount, limits.wrongPassword, login);
  router.post('/auth/logout', requireSignIn, logout);

  router.put('/me/exam', requireSignIn, requireBody, chooseExam);
  router.put('/me/email', requireSignIn, requireBody, findMyAccount, limits.wrongPassword, changeEmail);
  router.put('/me/password', requireSignIn, requireBody, findMyAccount, limits.wrongPassword, changePassword);
  // POST, because some networks drop the body of a DELETE request, and the password is in it.
  router.post('/me/delete', requireSignIn, requireBody, findMyAccount, limits.wrongPassword, deleteAccount);
  router.put('/me/guide', requireSignIn, finishGuide);
  router.put('/me/plan', requireSignIn, requireExam, requireBody, savePlan);
  router.delete('/me/plan', requireSignIn, deletePlan);
  router.put('/goal', requireSignIn, requireBody, saveGoal);
  router.delete('/goal', requireSignIn, deleteGoal);
  router.get('/state', requireSignIn, getState);

  router.put('/progress/:topicId', requireSignIn, requireExam, requireBody, markTopic);
  router.delete('/progress/:topicId', requireSignIn, requireExam, undoTopic);
  router.put('/revisions/:topicId', requireSignIn, requireExam, requireBody, markRevision);
  router.delete('/revisions/:topicId', requireSignIn, requireExam, undoRevision);
  router.put('/difficult/:topicId', requireSignIn, requireExam, markDifficult);
  router.delete('/difficult/:topicId', requireSignIn, requireExam, undoDifficult);
  router.put('/daily/:itemId', requireSignIn, requireExam, requireBody, markDaily);
  router.delete('/daily/:itemId', requireSignIn, requireExam, undoDaily);

  router.post('/invites', requireSignIn, requireExam, createInvite);
  router.get('/invites/:code', requireSignIn, limits.wrongInviteCode, getInvite);
  router.post('/invites/:code/join', requireSignIn, limits.wrongInviteCode, joinInvite);
  router.delete('/partner', requireSignIn, leavePartner);

  return router;
}
