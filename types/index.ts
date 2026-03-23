export interface Channel {
  id: number;
  name: string;
  streamUrl: string;
  logoUrl?: string;
  category?: string;
  sortOrder?: number;
}

export interface VodItem {
  id: number;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  category?: string;
  duration?: number;
  year?: number;
}

export interface HotelService {
  id: number;
  name: string;
  description?: string;
  price?: number;
  category?: string;
  imageUrl?: string;
}

export interface RadioStation {
  id: number;
  name: string;
  streamUrl: string;
  genre?: string;
  logoUrl?: string;
  sortOrder?: number;
}

export interface HotelInfoItem {
  id: number;
  title: string;
  content: string;
  icon?: string;
  imageUrl?: string;
  sortOrder?: number;
}

export interface Promotion {
  id: number;
  title: string;
  description?: string;
  imageUrl?: string;
  validFrom?: string;
  validTo?: string;
}

export interface BillingCharge {
  id: number;
  roomName: string;
  description: string;
  amount: number;
  chargedAt?: string;
  status: string;
}

export interface FlightInfo {
  id: number;
  airline: string;
  flightNo: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  flightDate: string;
  status: string;
}

export interface Message {
  id: number;
  title: string;
  content: string;
  sentAt?: string;
  read: boolean;
}

export interface Ticker {
  id: number;
  content: string;
}

export interface SyncData {
  hotelName: string;
  welcomeMessage: string;
  roomName: string;
  guestName?: string | null;
  backgroundImageUrl?: string;
  hotelLogoUrl?: string;
  hotelLocation?: string;
  currency?: string;
  channels: Channel[];
  vodItems: VodItem[];
  hotelServices: HotelService[];
  radioStations: RadioStation[];
  hotelInfo: HotelInfoItem[];
  promotions: Promotion[];
  billing: BillingCharge[];
  flights: FlightInfo[];
  messages: Message[];
  tickers: Ticker[];
  serviceBackgrounds?: Record<string, string>;
  enabledCards?: string[] | null;
}

export interface AuthData {
  token: string;
  userId: number;
  username: string;
  roomName: string;
  hotelName: string;
  welcomeMessage: string;
  guestName?: string | null;
  backgroundImageUrl?: string;
  hotelLogoUrl?: string;
  hotelLocation?: string;
  serverUrl: string;
}
