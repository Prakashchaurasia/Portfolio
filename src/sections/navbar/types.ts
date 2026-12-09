export interface NavItem {
  label: string;
  href: string;
  id: string;
}

export interface NavbarProps {
  monogram: string;
  fullName: string;
  onOpenContact?: () => void;
  onOpenCommandPalette?: () => void;
}
