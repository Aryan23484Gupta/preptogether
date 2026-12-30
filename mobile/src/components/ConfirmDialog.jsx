import { KeyboardAvoidingView, Modal, StyleSheet, View } from 'react-native';
import { colors } from '../theme.js';
import { Button } from './Button.jsx';
import { Row } from './Card.jsx';
import { ErrorText } from './Field.jsx';
import { T } from './Text.jsx';

export function ConfirmDialog({ title, children, confirmLabel, cancelLabel, isBusy, error, onConfirm, onCancel }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView style={styles.back} behavior="padding">
        <View style={styles.box} accessibilityViewIsModal>
          <T kind="h2">{title}</T>
          {children}
          <ErrorText>{error}</ErrorText>
          <Row>
            <Button kind="quiet" onPress={onCancel}>{cancelLabel}</Button>
            <Button kind="danger" onPress={onConfirm} isBusy={isBusy}>{confirmLabel}</Button>
          </Row>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: 'rgba(25,29,58,0.55)' },
  box: { gap: 16, width: '100%', maxWidth: 440, alignSelf: 'center', padding: 20, borderRadius: 20, backgroundColor: colors.card },
});
