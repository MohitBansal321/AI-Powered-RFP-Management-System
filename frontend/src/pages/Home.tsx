import React, { useState, useEffect } from 'react';
import { rfpApi } from '../services/api';
import { Send, Sparkles, CheckCircle } from 'lucide-react';
import RfpCard from '../components/RfpCard';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const Home = () => {
  const [request, setRequest] = useState('');
  const [loading, setLoading] = useState(false);
  const [rfps, setRfps] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadRfps();
  }, []);

  const loadRfps = async () => {
    try {
      const response = await rfpApi.findAll();
      const sortedRfps = response.data.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setRfps(sortedRfps);
    } catch (error) {
      console.error('Failed to load RFPs', error);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request.trim()) return;

    setLoading(true);
    setSuccess(false);
    try {
      await rfpApi.create(request);
      setRequest('');
      setSuccess(true);
      loadRfps();
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error('Failed to create RFP', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Hero / Create Section */}
      <div className="relative overflow-hidden rounded-3xl bg-indigo-600 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/90 to-purple-700/90 backdrop-blur-sm"></div>
        
        <div className="relative p-10 md:p-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/20 shadow-lg">
              <Sparkles className="w-6 h-6 text-yellow-300" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">AI Procurement Assistant</h1>
          </div>
          
          <p className="text-indigo-100 mb-10 text-lg max-w-2xl leading-relaxed">
            Transform your procurement needs into professional RFPs instantly. Just describe what you need, and our AI will handle the rest—parsing requirements, budget, and timeline automatically.
          </p>

          <form onSubmit={handleSubmit} className="relative max-w-4xl bg-white/10 p-2 rounded-2xl backdrop-blur-md border border-white/20 shadow-xl transition-all focus-within:bg-white/20 focus-within:border-white/40">
            <textarea
              rows={3}
              className="w-full bg-transparent border-none text-white placeholder:text-indigo-200 focus:ring-0 text-lg resize-none p-4"
              placeholder="E.g., I need 20 high-performance laptops for our engineering team. Budget is $40k. Need delivery by next month."
              value={request}
              onChange={(e) => setRequest(e.target.value)}
            />
            <div className="flex justify-between items-center px-4 pb-2">
              <span className="text-xs text-indigo-200 font-medium">Press Enter to generate</span>
              <Button
                type="submit"
                disabled={loading || !request.trim()}
                isLoading={loading}
                variant="secondary"
                className="shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                leftIcon={!loading && <Send className="w-4 h-4" />}
              >
                Generate RFP
              </Button>
            </div>
          </form>

          {success && (
            <div className="mt-4 p-4 bg-green-500/20 backdrop-blur-md border border-green-500/30 rounded-xl flex items-center gap-3 text-green-50 animate-in fade-in slide-in-from-top-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <p className="font-medium">RFP created successfully! You can view it in the list below.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent RFPs Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recent Projects</h2>
            <p className="text-gray-500 text-sm mt-1">Manage and track your procurement requests</p>
          </div>

        </div>
        
        {fetching ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : rfps.length === 0 ? (
          <Card className="text-center py-16 border-dashed border-2 bg-gray-50/50">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No RFPs created yet</h3>
            <p className="text-gray-500 max-w-sm mx-auto mt-2">Start by describing your needs in the AI assistant above to create your first Request for Proposal.</p>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rfps.map((rfp) => (
              <RfpCard key={rfp._id} rfp={rfp} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
