import { useState } from 'react';
import { router } from 'expo-router';
import { useStudy } from '../context/StudyContext.jsx';
import { Button } from './Button.jsx';
import { Card, Row } from './Card.jsx';
import { Check, ErrorText, Field, PasswordField } from './Field.jsx';
import { Page } from './Page.jsx';
import { T } from './Text.jsx';
import { useSubmit } from './useSubmit.js';

export function SignInForm({ isNew = false }) {
  const { signUp, signIn } = useStudy();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [isShown, setIsShown] = useState(false);
  const set = (field) => (text) => setForm((old) => ({ ...old, [field]: text }));
  const { submit, isBusy, error } = useSubmit(() =>
    isNew ? signUp(form) : signIn({ username: form.username, password: form.password }),
  );
  const plain = { autoCapitalize: 'none', autoCorrect: false };

  return (
    <Page
      hasLogo
      hasBack
      title={isNew ? 'Create your account' : 'Log in'}
      lead={isNew ? 'Prepare for the same exam with a friend. Each topic you finish fills a circle, and you both see it.' : 'Your answer sheet is waiting.'}
    >
      <Card style={{ gap: 18 }}>
        {isNew && <Field label="Your name" hint="Your study partner will see this name." value={form.name} onChangeText={set('name')} autoComplete="name" maxLength={40} />}
        <Field
          {...plain}
          label={isNew ? 'Username' : 'Username or email'}
          hint={isNew ? '3 to 20 English letters, numbers, dots or underscores.' : undefined}
          value={form.username}
          onChangeText={set('username')}
          autoComplete={isNew ? 'username-new' : 'username'}
        />
        {isNew && (
          <Field {...plain} label="Email" hint="You can log in with it. Your study partner does not see it." value={form.email} onChangeText={set('email')} autoComplete="email" keyboardType="email-address" />
        )}
        <PasswordField
          label="Password"
          hint={isNew ? 'At least 8 characters.' : undefined}
          isNew={isNew}
          isShown={isShown}
          value={form.password}
          onChangeText={set('password')}
          onSubmitEditing={() => submit()}
        />
        <Check label="Show password" isOn={isShown} onChange={setIsShown} />
        <ErrorText>{error}</ErrorText>
        <Button onPress={() => submit()} isBusy={isBusy} style={{ alignSelf: 'stretch', minHeight: 54, borderRadius: 27 }}>{isNew ? 'Register' : 'Log in'}</Button>
      </Card>
      <Row style={{ justifyContent: 'center' }}>
        <T>{isNew ? 'Do you already have an account?' : 'Are you new here?'}</T>
        <Button kind="link" onPress={() => router.replace(isNew ? '/signin' : '/signup')}>{isNew ? 'Log in' : 'Register'}</Button>
      </Row>
    </Page>
  );
}
