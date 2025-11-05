'use server';

import {
  determineSafeSequence,
  type SafeSequenceInput,
} from '@/ai/flows/safe-sequence-determination';
import { cookies } from 'next/headers';
import { getCollection, type BankState, type Customer, type LoanEnquiry, type Admin } from '@/lib/mongodb';

// Add an explanation field to the output type for errors
export type SafeSequenceOutput = {
  isSafe: boolean;
  safeSequence: number[];
  explanation?: string;
};


export async function getSafeSequence(
  input: SafeSequenceInput
): Promise<SafeSequenceOutput> {
  try {
    const result = await determineSafeSequence(input);
    return result;
  } catch (error) {
    console.error('Error in getSafeSequence:', error);
    // Return a structured error to the client
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred.';
    return {
      isSafe: false,
      safeSequence: [],
      explanation: `An error occurred while processing the request: ${errorMessage}`,
    };
  }
}

// Auth/session helpers backed by httpOnly cookie
const LOGIN_COOKIE = 'banksim_login_id';
const USERNAME_COOKIE = 'banksim_username';

export async function login(username: string, password: string): Promise<{ ok: true; fullName: string; role: string } | { ok: false; error: string }> {
  try {
    if (!username || !password) {
      return { ok: false, error: 'Username and password are required' };
    }

    // Check admin credentials in MongoDB
    const adminsCol = await getCollection<Admin>('admins');
    
    console.log('🔍 Login attempt:', { 
      username, 
      usernameLength: username.length,
      passwordLength: password.length 
    });
    
    const admin = await adminsCol.findOne({ username });
    console.log('🔍 Admin found:', admin ? `Yes (${admin.username})` : 'No');

    if (!admin) {
      console.log('❌ Admin not found for username:', username);
      return { ok: false, error: 'Invalid username or password' };
    }

    // Check if admin is active
    if (!admin.isActive) {
      console.log('❌ Admin account is inactive');
      return { ok: false, error: 'Account is inactive. Please contact administrator.' };
    }

    // Check password (plain text for now - should be hashed in production)
    console.log('🔍 Password check:', { 
      provided: password, 
      stored: admin.password,
      match: admin.password === password 
    });
    
    if (admin.password !== password) {
      console.log('❌ Password mismatch');
      return { ok: false, error: 'Invalid username or password' };
    }
    
    console.log('✅ Login successful for:', admin.username);

    // Update last login time
    await adminsCol.updateOne(
      { _id: admin._id },
      { $set: { lastLogin: new Date() } }
    );

    // Set httpOnly cookies
    const cookieStore = await cookies();
    (cookieStore as any).set(LOGIN_COOKIE, admin._id.toString(), { 
      httpOnly: true, 
      sameSite: 'lax', 
      path: '/', 
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });
    (cookieStore as any).set(USERNAME_COOKIE, admin.username, { 
      httpOnly: true, 
      sameSite: 'lax', 
      path: '/', 
      maxAge: 60 * 60 * 24 * 7 
    });
    (cookieStore as any).set('banksim_role', admin.role, { 
      httpOnly: true, 
      sameSite: 'lax', 
      path: '/', 
      maxAge: 60 * 60 * 24 * 7 
    });

    return { ok: true, fullName: admin.fullName, role: admin.role };
  } catch (e) {
    console.error('Login error:', e);
    return { ok: false, error: 'Failed to start session' };
  }
}

export async function logout(): Promise<{ ok: true }> {
  const cookieStore = await cookies();
  (cookieStore as any).delete(LOGIN_COOKIE);
  (cookieStore as any).delete(USERNAME_COOKIE);
  (cookieStore as any).delete('banksim_role');
  return { ok: true };
}

export async function getSessionUser(): Promise<{ loginId: string; username: string; role: string } | null> {
  const cookieStore = await cookies();
  const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
  const username = (cookieStore as any).get(USERNAME_COOKIE)?.value as string | undefined;
  const role = (cookieStore as any).get('banksim_role')?.value as string | undefined;
  return (loginId && username && role) ? { loginId, username, role } : null;
}

export async function checkIsSuperAdmin(): Promise<boolean> {
  const user = await getSessionUser();
  return user?.role === 'super-admin';
}

// Bank state persistence in MongoDB
export type SaveBankStateInput = {
  config: { numProcesses: number; numResources: number } | null;
  customers: Customer[];
  available: number[];
};

export async function getBankState(): Promise<BankState | null> {
  const cookieStore = await cookies();
  const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
  if (!loginId) return null;
  const col = await getCollection<BankState>('bank_states');
  const doc = await col.findOne({ loginId });
  return doc ?? null;
}

export async function saveBankState(payload: SaveBankStateInput): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const cookieStore = await cookies();
    const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
    if (!loginId) return { ok: false, error: 'Not authenticated' };
    const col = await getCollection<BankState>('bank_states');
    await col.updateOne(
      { loginId },
      {
        $set: {
          loginId,
          config: payload.config,
          customers: payload.customers,
          available: payload.available,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );
    return { ok: true };
  } catch (e) {
    console.error('saveBankState failed', e);
    return { ok: false, error: 'Failed to save data' };
  }
}

// Loan prediction feature
export type LoanPredictionInput = {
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
};

export type LoanPredictionResult = {
  success: true;
  prediction: 'Approved' | 'Rejected';
  approval_probability: number;
  rejection_probability: number;
  confidence: number;
} | {
  success: false;
  error: string;
};

export async function predictLoanApproval(input: LoanPredictionInput): Promise<LoanPredictionResult> {
  try {
    const response = await fetch('http://localhost:8000/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      return {
        success: false,
        error: errorData.detail || `API error: ${response.status}`,
      };
    }

    const data = await response.json();
    
    // API returns 'status' field, not 'prediction'
    const prediction = data.status as 'Approved' | 'Rejected';
    
    // Save enquiry to MongoDB
    const cookieStore = await cookies();
    const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
    
    if (loginId) {
      try {
        const col = await getCollection<LoanEnquiry>('loan_enquiries');
        await col.insertOne({
          loginId,
          ...input,
          prediction: prediction,
          approval_probability: data.approval_probability,
          rejection_probability: data.rejection_probability,
          confidence: data.confidence,
          enquiredAt: new Date(),
        });
      } catch (dbError) {
        console.error('Failed to save loan enquiry:', dbError);
        // Don't fail the prediction if DB save fails
      }
    }
    
    return {
      success: true,
      prediction: prediction,
      approval_probability: data.approval_probability,
      rejection_probability: data.rejection_probability,
      confidence: data.confidence,
    };
  } catch (error) {
    console.error('Loan prediction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect to loan prediction service',
    };
  }
}

// Loan statistics
export type LoanStatistics = {
  totalEnquiries: number;
  approvedCount: number;
  rejectedCount: number;
  averageApprovalProbability: number;
  averageCibilScore: number;
  averageLoanAmount: number;
  averageIncome: number;
  totalLoanAmountRequested: number;
  // By education
  graduateApprovalRate: number;
  nonGraduateApprovalRate: number;
  // By employment
  employedApprovalRate: number;
  selfEmployedApprovalRate: number;
  // Recent trends
  recentEnquiries: Array<{
    date: string;
    prediction: 'Approved' | 'Rejected';
    loan_amount: number;
    cibil_score: number;
  }>;
  // Distribution data for charts
  cibilScoreDistribution: Array<{ range: string; count: number }>;
  loanAmountDistribution: Array<{ range: string; count: number }>;
  approvalByMonth: Array<{ month: string; approved: number; rejected: number }>;
};

export async function getLoanStatistics(): Promise<LoanStatistics | null> {
  try {
    const cookieStore = await cookies();
    const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
    if (!loginId) return null;

    const col = await getCollection<LoanEnquiry>('loan_enquiries');
    const enquiries = await col.find({ loginId }).sort({ enquiredAt: -1 }).toArray();

    if (enquiries.length === 0) {
      return {
        totalEnquiries: 0,
        approvedCount: 0,
        rejectedCount: 0,
        averageApprovalProbability: 0,
        averageCibilScore: 0,
        averageLoanAmount: 0,
        averageIncome: 0,
        totalLoanAmountRequested: 0,
        graduateApprovalRate: 0,
        nonGraduateApprovalRate: 0,
        employedApprovalRate: 0,
        selfEmployedApprovalRate: 0,
        recentEnquiries: [],
        cibilScoreDistribution: [],
        loanAmountDistribution: [],
        approvalByMonth: [],
      };
    }

    const totalEnquiries = enquiries.length;
    const approved = enquiries.filter(e => e.prediction === 'Approved');
    const rejected = enquiries.filter(e => e.prediction === 'Rejected');

    // Calculate averages
    const avgApprovalProb = enquiries.reduce((sum, e) => sum + e.approval_probability, 0) / totalEnquiries;
    const avgCibil = enquiries.reduce((sum, e) => sum + e.cibil_score, 0) / totalEnquiries;
    const avgLoanAmount = enquiries.reduce((sum, e) => sum + e.loan_amount, 0) / totalEnquiries;
    const avgIncome = enquiries.reduce((sum, e) => sum + e.income_annum, 0) / totalEnquiries;
    const totalLoanRequested = enquiries.reduce((sum, e) => sum + e.loan_amount, 0);

    // By education
    const graduates = enquiries.filter(e => e.education === 'Graduate');
    const graduateApproved = graduates.filter(e => e.prediction === 'Approved').length;
    const graduateApprovalRate = graduates.length > 0 ? (graduateApproved / graduates.length) * 100 : 0;

    const nonGraduates = enquiries.filter(e => e.education === 'Not Graduate');
    const nonGraduateApproved = nonGraduates.filter(e => e.prediction === 'Approved').length;
    const nonGraduateApprovalRate = nonGraduates.length > 0 ? (nonGraduateApproved / nonGraduates.length) * 100 : 0;

    // By employment
    const employed = enquiries.filter(e => e.self_employed === 'No');
    const employedApproved = employed.filter(e => e.prediction === 'Approved').length;
    const employedApprovalRate = employed.length > 0 ? (employedApproved / employed.length) * 100 : 0;

    const selfEmployed = enquiries.filter(e => e.self_employed === 'Yes');
    const selfEmployedApproved = selfEmployed.filter(e => e.prediction === 'Approved').length;
    const selfEmployedApprovalRate = selfEmployed.length > 0 ? (selfEmployedApproved / selfEmployed.length) * 100 : 0;

    // Recent enquiries (last 10)
    const recentEnquiries = enquiries.slice(0, 10).map(e => ({
      date: e.enquiredAt.toISOString(),
      prediction: e.prediction,
      loan_amount: e.loan_amount,
      cibil_score: e.cibil_score,
    }));

    // CIBIL score distribution
    const cibilRanges = [
      { range: '300-500', min: 300, max: 500 },
      { range: '501-650', min: 501, max: 650 },
      { range: '651-750', min: 651, max: 750 },
      { range: '751-850', min: 751, max: 850 },
      { range: '851-900', min: 851, max: 900 },
    ];
    const cibilScoreDistribution = cibilRanges.map(r => ({
      range: r.range,
      count: enquiries.filter(e => e.cibil_score >= r.min && e.cibil_score <= r.max).length,
    }));

    // Loan amount distribution (in lakhs)
    const loanRanges = [
      { range: '0-10L', min: 0, max: 1000000 },
      { range: '10-25L', min: 1000001, max: 2500000 },
      { range: '25-50L', min: 2500001, max: 5000000 },
      { range: '50L-1Cr', min: 5000001, max: 10000000 },
      { range: '1Cr+', min: 10000001, max: Infinity },
    ];
    const loanAmountDistribution = loanRanges.map(r => ({
      range: r.range,
      count: enquiries.filter(e => e.loan_amount >= r.min && e.loan_amount <= r.max).length,
    }));

    // Approval by month (last 6 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const approvalByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${monthNames[monthDate.getMonth()]} ${monthDate.getFullYear()}`;
      const monthEnquiries = enquiries.filter(e => {
        const eDate = new Date(e.enquiredAt);
        return eDate.getMonth() === monthDate.getMonth() && eDate.getFullYear() === monthDate.getFullYear();
      });
      approvalByMonth.push({
        month: monthKey,
        approved: monthEnquiries.filter(e => e.prediction === 'Approved').length,
        rejected: monthEnquiries.filter(e => e.prediction === 'Rejected').length,
      });
    }

    return {
      totalEnquiries,
      approvedCount: approved.length,
      rejectedCount: rejected.length,
      averageApprovalProbability: avgApprovalProb,
      averageCibilScore: avgCibil,
      averageLoanAmount: avgLoanAmount,
      averageIncome: avgIncome,
      totalLoanAmountRequested: totalLoanRequested,
      graduateApprovalRate,
      nonGraduateApprovalRate,
      employedApprovalRate,
      selfEmployedApprovalRate,
      recentEnquiries,
      cibilScoreDistribution,
      loanAmountDistribution,
      approvalByMonth,
    };
  } catch (error) {
    console.error('Failed to get loan statistics:', error);
    return null;
  }
}

// Admin Management Actions
export type AdminCreateInput = {
  username: string;
  password: string;
  email: string;
  fullName: string;
  role: 'super-admin' | 'admin';
};

export type AdminListItem = {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'super-admin' | 'admin';
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
};

export async function createAdmin(input: AdminCreateInput): Promise<{ success: boolean; error?: string; adminId?: string }> {
  'use server';
  try {
    // Check if user is super-admin
    const isSuperAdmin = await checkIsSuperAdmin();
    if (!isSuperAdmin) {
      return { success: false, error: 'Unauthorized: Only super-admins can create admin accounts' };
    }

    // Check if username already exists
    const adminsCol = await getCollection<Admin>('admins');
    const existingAdmin = await adminsCol.findOne({ username: input.username });
    
    if (existingAdmin) {
      return { success: false, error: 'Username already exists' };
    }

    // Check if email already exists
    const existingEmail = await adminsCol.findOne({ email: input.email });
    if (existingEmail) {
      return { success: false, error: 'Email already exists' };
    }

    // Get current user (creator)
    const cookieStore = await cookies();
    const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;

    // Create new admin
    const result = await adminsCol.insertOne({
      username: input.username,
      password: input.password, // TODO: In production, hash this password
      email: input.email,
      fullName: input.fullName,
      role: input.role,
      isActive: true,
      createdAt: new Date(),
      createdBy: loginId,
    });

    return { success: true, adminId: result.insertedId.toString() };
  } catch (error) {
    console.error('Failed to create admin:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to create admin' };
  }
}

export async function getAllAdmins(): Promise<AdminListItem[]> {
  'use server';
  try {
    // Check if user is super-admin
    const isSuperAdmin = await checkIsSuperAdmin();
    if (!isSuperAdmin) {
      return [];
    }

    const adminsCol = await getCollection<Admin>('admins');
    const admins = await adminsCol.find({}).sort({ createdAt: -1 }).toArray();
    
    return admins.map(admin => ({
      id: admin._id.toString(),
      username: admin.username,
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role,
      isActive: admin.isActive,
      createdAt: admin.createdAt,
      lastLogin: admin.lastLogin,
    }));
  } catch (error) {
    console.error('Failed to get admins:', error);
    return [];
  }
}

export async function toggleAdminStatus(adminId: string): Promise<{ success: boolean; error?: string }> {
  'use server';
  try {
    // Check if user is super-admin
    const isSuperAdmin = await checkIsSuperAdmin();
    if (!isSuperAdmin) {
      return { success: false, error: 'Unauthorized: Only super-admins can modify admin accounts' };
    }

    const { ObjectId } = await import('mongodb');
    
    const adminsCol = await getCollection<Admin>('admins');
    const admin = await adminsCol.findOne({ _id: new ObjectId(adminId) });
    
    if (!admin) {
      return { success: false, error: 'Admin not found' };
    }

    await adminsCol.updateOne(
      { _id: new ObjectId(adminId) },
      { $set: { isActive: !admin.isActive } }
    );

    return { success: true };
  } catch (error) {
    console.error('Failed to toggle admin status:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to update admin' };
  }
}

export async function deleteAdmin(adminId: string): Promise<{ success: boolean; error?: string }> {
  'use server';
  try {
    // Check if user is super-admin
    const isSuperAdmin = await checkIsSuperAdmin();
    if (!isSuperAdmin) {
      return { success: false, error: 'Unauthorized: Only super-admins can delete admin accounts' };
    }

    const { ObjectId } = await import('mongodb');
    
    const adminsCol = await getCollection<Admin>('admins');
    const result = await adminsCol.deleteOne({ _id: new ObjectId(adminId) });
    
    if (result.deletedCount === 0) {
      return { success: false, error: 'Admin not found' };
    }

    return { success: true };
  } catch (error) {
    console.error('Failed to delete admin:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to delete admin' };
  }
}

// Database Management Actions
export type DatabaseStats = {
  collections: Array<{
    name: string;
    count: number;
    size: number;
  }>;
  totalDocuments: number;
};

export async function getDatabaseStats(): Promise<DatabaseStats | null> {
  'use server';
  try {
    // Check if user is super-admin
    const isSuperAdmin = await checkIsSuperAdmin();
    if (!isSuperAdmin) {
      return null;
    }

    const { getDb } = await import('@/lib/mongodb');
    const db = await getDb();
    
    const collections = await db.listCollections().toArray();
    const stats: DatabaseStats = {
      collections: [],
      totalDocuments: 0,
    };
    
    for (const collectionInfo of collections) {
      const collection = db.collection(collectionInfo.name);
      const count = await collection.countDocuments();
      const collStats = await db.command({ collStats: collectionInfo.name });
      
      stats.collections.push({
        name: collectionInfo.name,
        count,
        size: collStats.size || 0,
      });
      stats.totalDocuments += count;
    }
    
    return stats;
  } catch (error) {
    console.error('Failed to get database stats:', error);
    return null;
  }
}

export async function wipeDatabase(confirmationText: string): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
  'use server';
  try {
    // Check if user is super-admin
    const isSuperAdmin = await checkIsSuperAdmin();
    if (!isSuperAdmin) {
      return { success: false, error: 'Unauthorized: Only super-admins can wipe database' };
    }

    // Security check - require exact confirmation text
    if (confirmationText !== 'WIPE ALL DATA') {
      return { success: false, error: 'Invalid confirmation text' };
    }

    const { getDb } = await import('@/lib/mongodb');
    const db = await getDb();
    
    const collections = await db.listCollections().toArray();
    let totalDeleted = 0;
    
    // Drop all collections
    for (const collectionInfo of collections) {
      const collection = db.collection(collectionInfo.name);
      const count = await collection.countDocuments();
      await collection.drop();
      totalDeleted += count;
      console.log(`🗑️  Dropped collection: ${collectionInfo.name} (${count} documents)`);
    }
    
    console.log(`✅ Database wiped successfully. Deleted ${totalDeleted} documents from ${collections.length} collections.`);
    
    return { success: true, deletedCount: totalDeleted };
  } catch (error) {
    console.error('Failed to wipe database:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to wipe database' };
  }
}

export async function wipeCollection(collectionName: string, confirmationText: string): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
  'use server';
  try {
    // Check if user is super-admin
    const isSuperAdmin = await checkIsSuperAdmin();
    if (!isSuperAdmin) {
      return { success: false, error: 'Unauthorized: Only super-admins can wipe collections' };
    }

    // Security check
    if (confirmationText !== `DELETE ${collectionName.toUpperCase()}`) {
      return { success: false, error: 'Invalid confirmation text' };
    }

    const { getDb } = await import('@/lib/mongodb');
    const db = await getDb();
    
    const collection = db.collection(collectionName);
    const count = await collection.countDocuments();
    const result = await collection.deleteMany({});
    
    console.log(`🗑️  Wiped collection: ${collectionName} (${result.deletedCount} documents)`);
    
    return { success: true, deletedCount: result.deletedCount };
  } catch (error) {
    console.error(`Failed to wipe collection ${collectionName}:`, error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to wipe collection' };
  }
}
