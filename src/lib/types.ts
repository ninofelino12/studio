import type { Timestamp } from "firebase/firestore";

export interface Photo {
  id: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  createdAt: string; // ISO8601 string format
}

export interface PhotoDocument {
  imageUrl: string;
  latitude: number;
  longitude: number;
  createdAt: Timestamp;
}
