import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { apiGet, apiPost } from '../lib/api';

interface ScenarioState {
  scenario: string;
  label: string;
}

export function DemoScenarioPanel() {
  const [scenario, setScenario] = useState<ScenarioState | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiGet<ScenarioState>('/demo/scenario', true)
      .then(setScenario)
      .catch(() => {
        setScenario({ scenario: 'normal', label: 'Normal Traffic' });
      });
  }, []);

  async function activateScenario(path: '/demo/scenario/normal' | '/demo/scenario/delay') {
    try {
      setLoading(true);
      const data = await apiPost<ScenarioState & { message: string }>(path, undefined, true);
      setScenario(data);
      toast.success(data.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to change scenario');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-amber-900">Demo Scenario Controls</h3>
          <p className="text-xs text-amber-800">
            Current: {scenario?.label || 'Loading...'}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          size="sm"
          disabled={loading}
          onClick={() => activateScenario('/demo/scenario/normal')}
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <CheckCircle2 className="mr-2 h-4 w-4" />
          Normal Traffic
        </Button>
        <Button
          size="sm"
          disabled={loading}
          onClick={() => activateScenario('/demo/scenario/delay')}
          className="bg-amber-600 text-white hover:bg-amber-700"
        >
          <AlertTriangle className="mr-2 h-4 w-4" />
          Traffic Jam
        </Button>
      </div>
    </div>
  );
}
