export interface Agent {
  id: string;
  name: string;
  initial: string;
  license: string;
  propertiesCount: number;
  email: string;
  phone: string;
  isTopTier: boolean;
  isPremium: boolean;
  image: string;
}

export type PropertyType = 'House' | 'Apartment' | 'Commercial';
export type CityName = 'Lahore' | 'Islamabad';

export interface Property {
  id: string;
  title: string;
  priceRaw: number; // in PKR, e.g. 125000000
  priceFormatted: string; // e.g. "125M PKR" or "Rs. 85,000,000"
  type: PropertyType;
  address: string;
  city: CityName;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  image: string;
  isPremium: boolean;
  agentId: string;
  interestedUsersCount: number;
  hasUserShowedInterest?: boolean;
}

export interface RecentTransaction {
  id: string;
  buyer: string;
  seller: string;
  property: string;
  date: string;
  status: 'Available' | 'Sold' | 'Pending';
}

export interface RecentPayment {
  invoiceNumber: string;
  entity: string;
  amount: string;
  method: string;
  processingDate: string;
  iconType: 'apartment' | 'person';
}

export type ActiveScreen =
  | 'Home'
  | 'Properties'
  | 'PropertyDetail'
  | 'Agents'
  | 'AddProperty'
  | 'AdminDashboard'
  | 'Login';
