export type Session = {
  token: string;
  expiresAt: number;
  greeting: string;
  introduction: string;
  lyrics?: string;
  audio: string;
  download: string;
  background?: string;
  isPlaceholder: boolean;
};
