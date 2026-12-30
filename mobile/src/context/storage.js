import * as SecureStore from 'expo-secure-store';

// Small values, kept encrypted by the phone. A phone that cannot save them still
// works, but the student must sign in again next time.
export const readValue = (key) => SecureStore.getItemAsync(key).catch(() => null);

export function saveValue(key, value) {
  const saving = value === null ? SecureStore.deleteItemAsync(key) : SecureStore.setItemAsync(key, value);
  saving.catch(() => {});
}
