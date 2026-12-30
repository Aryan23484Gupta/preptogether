import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../components/Button.jsx';
import { Card, Row } from '../components/Card.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { Check, ErrorText, Field, PasswordField } from '../components/Field.jsx';
import { Page } from '../components/Page.jsx';
import { T } from '../components/Text.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { useStudy } from '../context/StudyContext.jsx';

export default function Account() {
  const { user, stream, openGuide, signOut } = useStudy();
  const facts = [['Name', user.name], ['Username', user.username], ['Email', user.email ?? 'Not added yet']];
  return (
    <Page title="Account" hasBack>
      <Card>
        {facts.map(([label, value]) => (
          <View key={label}>
            <T kind="small">{label}</T>
            <T kind="bold">{value}</T>
          </View>
        ))}
        <Row>
          {stream && (
            <Button
              kind="quiet"
              onPress={() => {
                router.dismissTo('/');
                openGuide();
              }}
            >
              Show the guide again
            </Button>
          )}
          <Button kind="quiet" onPress={signOut}>Log out</Button>
        </Row>
      </Card>
      <EmailForm />
      <PasswordForm />
      <DeleteAccount />
    </Page>
  );
}

function EmailForm() {
  const { user, changeEmail } = useStudy();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { submit, isBusy, error } = useSubmit(async () => {
    await changeEmail(email, password);
    setEmail('');
    setPassword('');
  });
  return (
    <Card title={user.email ? 'Change your email' : 'Add your email'}>
      <T kind="muted">You can log in with your username or your email. Your study partner does not see your email.</T>
      <Field
        label={user.email ? 'New email' : 'Email'}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <PasswordField label="Your password" value={password} onChangeText={setPassword} />
      <ErrorText>{error}</ErrorText>
      <Button onPress={() => submit()} isBusy={isBusy}>Save email</Button>
    </Card>
  );
}

function PasswordForm() {
  const { changePassword } = useStudy();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isShown, setIsShown] = useState(false);
  const { submit, isBusy, error } = useSubmit(async () => {
    await changePassword(oldPassword, newPassword);
    setOldPassword('');
    setNewPassword('');
    setIsShown(false);
  });
  return (
    <Card title="Change your password">
      <T kind="muted">You stay logged in here. Your other devices are logged out.</T>
      <PasswordField label="Old password" value={oldPassword} onChangeText={setOldPassword} />
      <PasswordField label="New password" hint="At least 8 characters." isNew isShown={isShown} value={newPassword} onChangeText={setNewPassword} />
      <Check label="Show new password" isOn={isShown} onChange={setIsShown} />
      <ErrorText>{error}</ErrorText>
      <Button onPress={() => submit()} isBusy={isBusy}>Save password</Button>
    </Card>
  );
}

function DeleteAccount() {
  const { partner, deleteAccount } = useStudy();
  const [isAsking, setIsAsking] = useState(false);
  const [password, setPassword] = useState('');
  const { submit, isBusy, error } = useSubmit(() => deleteAccount(password));
  return (
    <Card title="Delete your account">
      <T kind="muted">This removes your account and all your progress. You cannot get them back.</T>
      <Button kind="quiet" onPress={() => setIsAsking(true)}>Delete account</Button>
      {isAsking && (
        <ConfirmDialog
          title="Delete your account?"
          confirmLabel="Yes, delete"
          cancelLabel="Keep my account"
          isBusy={isBusy}
          error={error}
          onConfirm={() => submit()}
          onCancel={() => {
            setPassword('');
            setIsAsking(false);
          }}
        >
          <T>
            Your account and all your progress will be deleted for good.
            {partner && ` You will stop studying with ${partner.name}, who keeps their own progress.`}
          </T>
          <PasswordField label="Your password" value={password} onChangeText={setPassword} />
        </ConfirmDialog>
      )}
    </Card>
  );
}
