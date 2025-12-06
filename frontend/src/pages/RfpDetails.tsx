import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { rfpApi, vendorApi, proposalApi } from '../services/api';
import { Mail, RefreshCw, X, Calendar, DollarSign, FileText } from 'lucide-react';
import ProposalCompare from '../components/ProposalCompare';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const RfpDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [rfp, setRfp] = useState<any>(null);
  const [vendors, setVendors] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [rfpRes, vendorsRes, proposalsRes] = await Promise.all([
        rfpApi.findOne(id!),
        vendorApi.findAll(),
        proposalApi.findByRfpId(id!),
      ]);
      setRfp(rfpRes.data);
      if (rfpRes.data.comparisonAnalysis) {
        setComparison(rfpRes.data.comparisonAnalysis);
      }
      setVendors(vendorsRes.data);
      setProposals(proposalsRes.data);
    } catch (error) {
      console.error('Failed to load data', error);
    }
  };

  const refreshProposals = async () => {
    setLoading(true);
    try {
      const response = await proposalApi.findByRfpId(id!);
      setProposals(response.data);
    } catch (error) {
      console.error('Failed to refresh proposals', error);
    } finally {
      setLoading(false);
    }
  };



  const handleSendToVendors = async () => {
    if (selectedVendors.length === 0) return;
    
    setSending(true);
    try {
      await rfpApi.send(id!, selectedVendors);
      setShowVendorModal(false);
      setSelectedVendors([]);
      setSuccessMessage('RFP sent to selected vendors successfully!');
      setTimeout(() => setSuccessMessage(null), 5000);
      loadData(); // Reload to update status
    } catch (error) {
      console.error('Failed to send RFP', error);
      alert('Failed to send RFP');
    } finally {
      setSending(false);
    }
  };

  const handleCheckEmails = async () => {
    setLoading(true);
    try {
      await proposalApi.checkEmails();
      loadData();
    } catch (error) {
      console.error('Failed to check emails', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async () => {
    setLoading(true);
    try {
      const response = await proposalApi.compare(id!);
      setComparison(response.data);
    } catch (error) {
      console.error('Failed to compare proposals', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleVendor = (vendorId: string) => {
    setSelectedVendors(prev => 
      prev.includes(vendorId) 
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  if (!rfp) return <div className="flex justify-center p-10">Loading...</div>;

  return (
    <div className="space-y-8 relative">
      {successMessage && (
        <div className="fixed top-24 right-8 z-50 animate-in slide-in-from-right-10 fade-in duration-300">
          <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3">
            <div className="bg-green-100 p-1 rounded-full">
              <RefreshCw className="w-4 h-4 text-green-600" /> 
            </div>
            <p className="font-medium">{successMessage}</p>
            <button onClick={() => setSuccessMessage(null)} className="ml-2 text-green-600 hover:text-green-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <Card className="p-8">
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                rfp.status === 'Draft' ? 'bg-gray-100 text-gray-800' : 
                rfp.status === 'Sent' ? 'bg-blue-100 text-blue-800' :
                'bg-green-100 text-green-800'
              }`}>
                {rfp.status}
              </span>
              <span className="text-sm text-gray-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Created {new Date().toLocaleDateString()}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{rfp.title || 'Untitled RFP'}</h1>
            <p className="text-gray-600 text-lg leading-relaxed">{rfp.originalRequest}</p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Button
              onClick={() => setShowVendorModal(true)}
              variant="primary"
              leftIcon={<Mail className="w-4 h-4" />}
            >
              Send to Vendors
            </Button>
            <Button
              onClick={handleCheckEmails}
              disabled={loading}
              variant="outline"
              leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
            >
              Check Responses
            </Button>
          </div>
        </div>

        {/* Structured Data */}
        <div className="mt-8 pt-8 border-t border-gray-100">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Structured Requirements
          </h3>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Budget Card */}
            <div className="bg-green-50 rounded-xl p-5 border border-green-100">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                  <DollarSign className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-green-800">Budget</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {rfp.structuredData?.budget || 'Not specified'}
              </p>
            </div>

            {/* Deadline Card */}
            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                  <Calendar className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-blue-800">Deadline</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {rfp.structuredData?.deadline || rfp.structuredData?.timeline || 'Not specified'}
              </p>
            </div>

            {/* Items Count Card */}
            <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-indigo-800">Items</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(rfp.structuredData?.items) ? rfp.structuredData.items.length : 0}
              </p>
            </div>
          </div>

          {/* Detailed Items List */}
          {rfp.structuredData?.items && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Required Items</h4>
              <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-100">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specs/Details</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {Array.isArray(rfp.structuredData.items) ? (
                      rfp.structuredData.items.map((item: any, index: number) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name || item.item}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.quantity || 'N/A'}</td>
                          <td className="px-6 py-4 text-sm text-gray-500">{item.specs || item.description || '-'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-6 py-4 text-sm text-gray-500">No specific items listed.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          
          {/* Other Requirements */}
          {rfp.structuredData?.requirements && (
             <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Additional Requirements</h4>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 text-sm text-gray-700">
                {Array.isArray(rfp.structuredData.requirements) ? (
                  <ul className="list-disc list-inside space-y-1">
                    {rfp.structuredData.requirements.map((req: string, i: number) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{rfp.structuredData.requirements}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Proposals & Comparison */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Proposals List */}
        <Card className="p-6 h-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Received Proposals</h2>
            <div className="flex items-center gap-3">
              <span className="bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full text-sm font-medium">
                {proposals.length}
              </span>
              <button 
                onClick={refreshProposals} 
                disabled={loading}
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                title="Refresh Proposals"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            {proposals.map((proposal) => (
              <div key={proposal._id} className="group border border-gray-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-md transition-all duration-200 bg-white">
                <div className="flex justify-between items-start mb-3">
                  <span className="font-semibold text-gray-900 text-lg">{proposal.vendor?.name || 'Unknown Vendor'}</span>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                    {new Date(proposal.receivedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-500 text-xs mb-1">Price</p>
                    <p className="font-medium text-gray-900 flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      {proposal.parsedData?.price || 'N/A'}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-500 text-xs mb-1">Timeline</p>
                    <p className="font-medium text-gray-900 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {proposal.parsedData?.timeline || 'N/A'}
                    </p>
                  </div>
                </div>
                {proposal.parsedData?.additionalNotes && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Additional Notes</p>
                    <p className="text-sm text-gray-700 italic">"{proposal.parsedData.additionalNotes}"</p>
                  </div>
                )}
              </div>
            ))}
            {proposals.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                <p className="text-gray-500">No proposals received yet.</p>
              </div>
            )}
          </div>
        </Card>

        {/* AI Comparison */}
        <ProposalCompare 
          comparison={comparison} 
          loading={loading} 
          onCompare={handleCompare} 
          canCompare={proposals.length > 0}
        />
      </div>

      {/* Vendor Selection Modal */}
      {showVendorModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <Card className="max-w-md w-full max-h-[80vh] flex flex-col shadow-2xl border-0">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Select Vendors</h3>
              <button onClick={() => setShowVendorModal(false)} className="text-gray-400 hover:text-gray-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              {vendors.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No vendors available.</p>
              ) : (
                <div className="space-y-3">
                  {vendors.map(vendor => {
                    const isAlreadySent = rfp.vendors?.some((v: any) => (v._id || v) === vendor._id);
                    return (
                      <label 
                        key={vendor._id} 
                        className={`flex items-center p-4 border rounded-xl transition-all ${
                          isAlreadySent 
                            ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed' 
                            : 'border-gray-200 hover:bg-gray-50 hover:border-indigo-200 cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-all disabled:opacity-50"
                          checked={selectedVendors.includes(vendor._id) || isAlreadySent}
                          onChange={() => !isAlreadySent && toggleVendor(vendor._id)}
                          disabled={isAlreadySent}
                        />
                        <div className="ml-4 flex-1 flex justify-between items-center">
                          <div>
                            <p className="text-sm font-bold text-gray-900">{vendor.name}</p>
                            <p className="text-xs text-gray-500">{vendor.email}</p>
                          </div>
                          {isAlreadySent && (
                            <span className="text-xs font-medium bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                              Sent
                            </span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50 rounded-b-xl">
              <Button
                variant="ghost"
                onClick={() => setShowVendorModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendToVendors}
                disabled={sending || selectedVendors.length === 0}
                isLoading={sending}
              >
                Send to {selectedVendors.length} Vendors
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default RfpDetails;
