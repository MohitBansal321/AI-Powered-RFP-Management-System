import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight, Calendar, DollarSign } from 'lucide-react';

interface Rfp {
  _id: string;
  title?: string;
  status: string;
  originalRequest: string;
  budget?: string;
  deadline?: string;
}

interface RfpCardProps {
  rfp: Rfp;
}

const RfpCard: React.FC<RfpCardProps> = ({ rfp }) => {
  return (
    <Link
      to={`/rfps/${rfp._id}`}
      className="block bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:border-indigo-500 hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 bg-indigo-50 rounded-lg">
          <FileText className="w-6 h-6 text-indigo-600" />
        </div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          rfp.status === 'Draft' ? 'bg-gray-100 text-gray-800' : 
          rfp.status === 'Sent' ? 'bg-blue-100 text-blue-800' :
          'bg-green-100 text-green-800'
        }`}>
          {rfp.status}
        </span>
      </div>
      <h3 className="text-base font-semibold text-gray-900 mb-2 line-clamp-1">
        {rfp.title || 'Untitled RFP'}
      </h3>
      <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">
        {rfp.originalRequest}
      </p>
      
      <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
        {rfp.budget && (
          <div className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" />
            {rfp.budget}
          </div>
        )}
        {rfp.deadline && (
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {rfp.deadline}
          </div>
        )}
      </div>

      <div className="flex items-center text-sm text-indigo-600 font-medium group">
        View Details
        <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
};

export default RfpCard;
