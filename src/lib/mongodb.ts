import { MongoClient, Db, Collection, type Document } from 'mongodb';

const uri = process.env.MONGO_URI;

if (!uri) {
  throw new Error('MONGO_URI is not set in environment variables');
}

// Cache the client across hot reloads in development and in serverless
let cachedClient: MongoClient | null = (global as any)._mongoClient || null;
let cachedDb: Db | null = (global as any)._mongoDb || null;

export async function getMongoClient(): Promise<MongoClient> {
  if (cachedClient) return cachedClient;
  const client = new MongoClient(uri!);
  await client.connect();
  cachedClient = client;
  (global as any)._mongoClient = client;
  return client;
}

export async function getDb(dbName = process.env.MONGO_DB || 'banksim'): Promise<Db> {
  if (cachedDb) return cachedDb;
  const client = await getMongoClient();
  const db = client.db(dbName);
  cachedDb = db;
  (global as any)._mongoDb = db;
  return db;
}

export async function getCollection<T extends Document = Document>(name: string): Promise<Collection<T>> {
  const db = await getDb();
  return db.collection<T>(name);
}

export type Customer = {
  id: number;
  name: string;
  accountNumber: string;
  branch: string;
  balance: number;
  allocation: number[];
  maxNeed: number[];
};

export type BankState = {
  _id?: any;
  loginId: string; // key by simple login identifier for demo purposes
  config: { numProcesses: number; numResources: number } | null;
  customers: Customer[];
  available: number[];
  updatedAt: Date;
};

export type LoanEnquiry = {
  _id?: any;
  loginId: string;
  // Applicant information
  no_of_dependents: number;
  education: 'Graduate' | 'Not Graduate';
  self_employed: 'Yes' | 'No';
  income_annum: number;
  loan_amount: number;
  loan_term: number;
  cibil_score: number;
  residential_assets_value: number;
  commercial_assets_value: number;
  luxury_assets_value: number;
  bank_asset_value: number;
  // Prediction results
  prediction: 'Approved' | 'Rejected';
  approval_probability: number;
  rejection_probability: number;
  confidence: number;
  // Metadata
  enquiredAt: Date;
};

export type Admin = {
  _id?: any;
  username: string;
  password: string; // In production, this should be hashed
  email: string;
  fullName: string;
  role: 'super-admin' | 'admin';
  isActive: boolean;
  createdAt: Date;
  createdBy?: string;
  lastLogin?: Date;
};
