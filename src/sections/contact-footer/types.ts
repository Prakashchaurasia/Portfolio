import type { ProfileSettings } from "@/lib/supabase/types";

export interface ContactFooterProps {
  profile: ProfileSettings;
  isModalOpen?: boolean;
  onOpenModal?: () => void;
  onCloseModal?: () => void;
  onReplayIntro?: () => void;
}
