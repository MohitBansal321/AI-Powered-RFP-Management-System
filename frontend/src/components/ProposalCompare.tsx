import React from 'react';
import { CheckCircle, AlertCircle, BarChart2 } from 'lucide-react';

interface Comparison {
  recommendation: string;
  summary: string;
  scores: Record<string, number>;
}

interface ProposalCompareProps {
  comparison: Comparison | null;
  loading: boolean;
  onCompare: () => void;
  canCompare: boolean;
}

const ProposalCompare: React.FC<ProposalCompareProps> = ({ comparison, loading, onCompare, canCompare }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-900">AI Analysis</h2>
        <button
          onClick={onCompare}
          disabled={loading || !canCompare}
          className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 disabled:opacity-50 cursor-pointer"
        >
          <BarChart2 className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Analyzing...' : 'Run Comparison'}
        </button>
      </div>

      {comparison ? (
        <div className="space-y-6">
          <div className="bg-indigo-50 rounded-lg p-4">
            <h3 className="font-medium text-indigo-900 mb-2 flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              Recommendation
            </h3>
            <p className="text-indigo-800">{comparison.recommendation}</p>
          </div>
          
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Summary</h3>
            <p className="text-gray-600">{comparison.summary}</p>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-2">Scores</h3>
            <div className="space-y-2">
              {Object.entries(comparison.scores || {}).map(([vendor, score]) => (
                <div key={vendor} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{vendor}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900">{score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 flex flex-col items-center">
          <AlertCircle className="w-8 h-8 mb-2 text-gray-400" />
          <p>Run comparison to see AI insights</p>
        </div>
      )}
    </div>
  );
};

export default ProposalCompare;
