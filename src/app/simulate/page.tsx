import SimulationForm from '@/components/simulate/SimulationForm';
import SimulationResult from '@/components/simulate/SimulationResult';

export default function SimulatePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">투자 시뮬레이터</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <SimulationForm />
        <SimulationResult />
      </div>
    </div>
  );
}
