export const RATINGS = [1, 2, 3, 4, 5] as const;

export type Rating = (typeof RATINGS)[number];

export interface Feedback {
  userName: string;
  email: string;
  phone: string | null;
  rating: Rating;
  usagePlace: string | null;
  comment: string | null;
  consent: boolean;
}
