import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

export interface PickPhotoResult {
  uri: string | null;
  cancelled?: boolean;
  permissionDenied?: boolean;
}

/**
 * Prompts the user to choose a square profile image from their library/files
 * and shrinks it into a compact JPEG data URI (~10-20 KB) so it renders
 * offline and syncs reliably to Firestore without separate file storage.
 */
export async function pickProfilePhoto(isTamil = false): Promise<PickPhotoResult> {
  if (Platform.OS !== 'web') {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        isTamil ? 'அனுமதி தேவை' : 'Permission Needed',
        isTamil
          ? 'சுயவிவரப் படத்தைத் தேர்ந்தெடுக்க புகைப்பட அணுகல் அனுமதி தேவை.'
          : 'Please allow photo library access in your device settings to set a profile photo.'
      );
      return { uri: null, permissionDenied: true };
    }
  }

  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.75,
    base64: true,
  });

  if (picked.canceled || !picked.assets || picked.assets.length === 0) {
    return { uri: null, cancelled: true };
  }

  const asset = picked.assets[0];
  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: 240, height: 240 } }],
      {
        compress: 0.72,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );

    if (manipulated.base64) {
      return { uri: `data:image/jpeg;base64,${manipulated.base64}` };
    }
    if (manipulated.uri) {
      return { uri: manipulated.uri };
    }
  } catch {
    // Fallback to raw picker output if manipulator fails on a platform edge case
  }

  if (asset.base64) {
    const mime = asset.mimeType || 'image/jpeg';
    return { uri: `data:${mime};base64,${asset.base64}` };
  }

  return { uri: asset.uri || null };
}
