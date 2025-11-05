'use client';

import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getLoanStatistics, type LoanStatistics } from '@/app/actions';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  CreditCard,
  Building,
  CheckCircle,
  XCircle,
  BarChart3,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

const COLORS = {
  approved: 'hsl(var(--accent))',
  rejected: 'hsl(var(--destructive))',
  primary: 'hsl(var(--primary))',
  secondary: 'hsl(var(--secondary))',
};

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
  trend?: 'up' | 'down';
}) {
  return (
    <Card className="border-2 card-hover">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            {trend && (
              trend === 'up' ? (
                <TrendingUp className="h-3 w-3 text-accent" />
              ) : (
                <TrendingDown className="h-3 w-3 text-destructive" />
              )
            )}
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default function LoanStatisticsPage() {
  const [stats, setStats] = useState<LoanStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    setLoading(true);
    const data = await getLoanStatistics();
    setStats(data);
    setLoading(false);
  };

  const formatCurrency = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`;
    return `₹${value.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card>
          <CardHeader>
            <CardTitle>No Data Available</CardTitle>
            <CardDescription>Start making loan predictions to see statistics</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const approvalRate = stats.totalEnquiries > 0 
    ? ((stats.approvedCount / stats.totalEnquiries) * 100).toFixed(1) 
    : '0';

  const approvalPieData = [
    { name: 'Approved', value: stats.approvedCount, color: COLORS.approved },
    { name: 'Rejected', value: stats.rejectedCount, color: COLORS.rejected },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-bold font-headline tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            📊 Loan Statistics Dashboard
          </h1>
          <p className="text-muted-foreground text-sm lg:text-base">
            Comprehensive analytics of loan enquiries and predictions
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Enquiries"
          value={stats.totalEnquiries}
          icon={Users}
          description="All loan applications"
        />
        <StatCard
          title="Approved Applications"
          value={stats.approvedCount}
          icon={CheckCircle}
          description={`${approvalRate}% approval rate`}
          trend="up"
        />
        <StatCard
          title="Rejected Applications"
          value={stats.rejectedCount}
          icon={XCircle}
          description={`${(100 - parseFloat(approvalRate)).toFixed(1)}% rejection rate`}
          trend="down"
        />
        <StatCard
          title="Average CIBIL Score"
          value={stats.averageCibilScore.toFixed(0)}
          icon={CreditCard}
          description="Across all applications"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Loan Requested"
          value={formatCurrency(stats.totalLoanAmountRequested)}
          icon={DollarSign}
          description="Sum of all applications"
        />
        <StatCard
          title="Avg Loan Amount"
          value={formatCurrency(stats.averageLoanAmount)}
          icon={Building}
          description="Per application"
        />
        <StatCard
          title="Avg Annual Income"
          value={formatCurrency(stats.averageIncome)}
          icon={TrendingUp}
          description="Applicant income"
        />
        <StatCard
          title="Avg Approval Probability"
          value={`${stats.averageApprovalProbability.toFixed(1)}%`}
          icon={BarChart3}
          description="AI confidence score"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Approval Overview Pie Chart */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Approval Overview</CardTitle>
            <CardDescription>Distribution of approved vs rejected applications</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={approvalPieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {approvalPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* CIBIL Score Distribution */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>CIBIL Score Distribution</CardTitle>
            <CardDescription>Applicants grouped by credit score ranges</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.cibilScoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill={COLORS.primary} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loan Amount Distribution */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Loan Amount Distribution</CardTitle>
            <CardDescription>Applications by requested loan amount</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.loanAmountDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill={COLORS.approved} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Approval Trends by Month */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Approval Trends (Last 6 Months)</CardTitle>
            <CardDescription>Monthly breakdown of approvals and rejections</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.approvalByMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="approved" stroke={COLORS.approved} strokeWidth={2} />
                <Line type="monotone" dataKey="rejected" stroke={COLORS.rejected} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Demographic Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Approval by Education</CardTitle>
            <CardDescription>Success rate based on education level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">Graduate</span>
                  <span className="font-bold text-accent">{stats.graduateApprovalRate.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div
                    className="bg-accent h-3 rounded-full transition-all"
                    style={{ width: `${stats.graduateApprovalRate}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">Not Graduate</span>
                  <span className="font-bold text-primary">{stats.nonGraduateApprovalRate.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div
                    className="bg-primary h-3 rounded-full transition-all"
                    style={{ width: `${stats.nonGraduateApprovalRate}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>Approval by Employment</CardTitle>
            <CardDescription>Success rate based on employment status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">Employed</span>
                  <span className="font-bold text-accent">{stats.employedApprovalRate.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div
                    className="bg-accent h-3 rounded-full transition-all"
                    style={{ width: `${stats.employedApprovalRate}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">Self Employed</span>
                  <span className="font-bold text-primary">{stats.selfEmployedApprovalRate.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div
                    className="bg-primary h-3 rounded-full transition-all"
                    style={{ width: `${stats.selfEmployedApprovalRate}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Enquiries */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle>Recent Loan Enquiries</CardTitle>
          <CardDescription>Latest 10 loan applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {stats.recentEnquiries.map((enquiry, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  enquiry.prediction === 'Approved' 
                    ? 'bg-accent/5 border-accent/20' 
                    : 'bg-destructive/5 border-destructive/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  {enquiry.prediction === 'Approved' ? (
                    <CheckCircle className="h-5 w-5 text-accent" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                  <div>
                    <div className="font-medium">{enquiry.prediction}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(enquiry.date).toLocaleDateString()} at{' '}
                      {new Date(enquiry.date).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{formatCurrency(enquiry.loan_amount)}</div>
                  <div className="text-sm text-muted-foreground">CIBIL: {enquiry.cibil_score}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
