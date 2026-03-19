import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './config';

/**
 * Upload a GPX/FIT file to Firebase Storage.
 * Returns the download URL.
 */
export async function uploadActivityFile(
  userId: string,
  activityId: string,
  file: File
): Promise<string> {
  const ext = file.name.split('.').pop() || 'gpx';
  const storageRef = ref(storage, `activities/${userId}/${activityId}.${ext}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/**
 * Upload a user avatar image.
 * Returns the download URL.
 */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const storageRef = ref(storage, `avatars/${userId}.${ext}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/**
 * Upload a club cover photo.
 * Returns the download URL.
 */
export async function uploadClubCover(clubId: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const storageRef = ref(storage, `clubs/${clubId}/cover.${ext}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/**
 * Delete a file from storage by its full path.
 */
export async function deleteFile(path: string): Promise<void> {
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
}
