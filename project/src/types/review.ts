import type { Rating } from './feedback.js';

export interface Review {
  readonly id: string;
  itemId: string;
  userName: string;
  rating: Rating;
  comment: string;
  createdAt: string;
}
