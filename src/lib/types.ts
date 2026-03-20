export type FlyerSize = {
  id: string;
  name: string;
  width: number;
  height: number;
  unit: string;
  aspectRatio: string;
};

export type BrandProfile = {
  id: string;
  name: string;
  url: string;
  colors: string[];
  fonts: string[];
  logoUrl?: string;
  createdAt: number;
};

export type FlyerContent = {
  headline: string;
  subheadline: string;
  body: string;
  cta: string;
  images: string[]; // base64 encoded
};

export type GeneratedFlyer = {
  id: string;
  imageData: string; // base64
  prompt: string;
};

export type CommentPin = {
  id: string;
  x: number; // percentage
  y: number; // percentage
  text: string;
  resolved: boolean;
};

export type FlyerProject = {
  size: FlyerSize;
  content: FlyerContent;
  brand?: BrandProfile;
  flyers: GeneratedFlyer[];
  selectedFlyer?: string;
  comments: CommentPin[];
};
