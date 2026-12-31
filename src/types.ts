export interface Friend {
  id: number;
  slug: string;
  name: string;
  star_x: number;
  star_y: number;
  star_size: number;
  photo_url: string;
  polaroid_caption: string;
  greeting: string;
  quote: string;
  letter: string;
  wish: string;
  sort_order: number;
}

export interface CapsuleStatus {
  unlocked: boolean;
  timezone: string;
  serverNowMs: number;
  serverNowIst: string;
  unlockEpochMs: number;
  unlockIso: string;
  unlockIst: string;
  totalFriends: number;
  capsuleTitle: string;
  adminConfigured: boolean;
  envAdminOverride: boolean;
}

export interface CapsuleData {
  unlocked: boolean;
  preview: boolean;
  timezone: string;
  serverNowMs: number;
  unlockEpochMs: number;
  unlockIso: string;
  totalFriends: number;
  capsuleTitle: string;
  mainWish: string | null;
  senderSignature: string | null;
  friends: Friend[];
}

export interface AdminSettings {
  unlock_iso: string;
  default_unlock_iso: string;
  main_wish: string;
  sender_signature: string;
  capsule_title: string;
}

export type FriendPayload = Omit<Friend, 'id' | 'slug'>;
