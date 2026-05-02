import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getImageUrl = (path: string | null | undefined): string => {
  if (!path) return '';
  // Paths returned by backend already start with /uploads/...
  if (path.startsWith('http')) return path;
  return `http://localhost:8083${path}`;
};
