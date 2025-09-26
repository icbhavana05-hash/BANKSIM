import { BankersAlgorithmSimulator } from '@/components/dashboard/bankers-algorithm-simulator';

export default function DashboardPage() {
  return (
    <>
      <div className="flex items-center mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold font-headline tracking-tight">
          Banker's Algorithm Simulator
        </h1>
      </div>
      <BankersAlgorithmSimulator />
    </>
  );
}
