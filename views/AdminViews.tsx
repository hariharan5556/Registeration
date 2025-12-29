import React, { useState, useEffect } from 'react';
import { Lock, LayoutDashboard, Search, Check, X, Sparkles, LogOut, Trash2 } from 'lucide-react';
import { Button, Input, Card } from '../components/UI';
import { getRegistrations, updateRegistrationStatus, clearAllRegistrations, deleteRegistrations } from '../services/storage.supabase';
import { generateRegistrationReport } from '../services/gemini';
import { StudentRegistration, RegistrationStatus } from '../types';

export const AdminLogin = ({ onLogin, onBack }: { onLogin: () => void, onBack: () => void }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'SANSAC@CSDA') {
      onLogin();
    } else {
      setError('Invalid Access Key');
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-primary mb-4">
          <Lock size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Admin Portal</h2>
        <p className="text-gray-600 mt-2">Secure access for event organizers only.</p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Admin Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            required
            icon={Lock}
            error={error}
          />
          <div className="flex gap-3">
             <Button type="button" variant="secondary" onClick={onBack} className="w-full">
                Cancel
             </Button>
             <Button type="submit" className="w-full">
                Authenticate
             </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export const AdminDashboard = ({ onLogout }: { onLogout: () => void }) => {
  const [registrations, setRegistrations] = useState<StudentRegistration[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Load data on mount
  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    (async () => {
      const regs = await getRegistrations();
      setRegistrations(regs);
    })();
  };

  const handleStatusUpdate = (id: string, status: RegistrationStatus) => {
    (async () => {
      await updateRegistrationStatus(id, status);
      const regs = await getRegistrations();
      setRegistrations(regs);
    })();
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    setAiReport(null);
    const report = await generateRegistrationReport(registrations);
    setAiReport(report);
    setIsGeneratingReport(false);
  };

  // --- Deletion Logic Start ---

  // 1. Clear All Data (Database Wipe)
  const handleClearData = () => {
    const confirmMessage = "⚠️ CRITICAL WARNING: This action will PERMANENTLY DELETE ALL DATA from the database.\n\nThis cannot be undone. Are you absolutely sure?";
    if (window.confirm(confirmMessage)) {
      (async () => {
        await clearAllRegistrations();
        setRegistrations([]);
        setSelectedIds(new Set());
      })();
    }
  };

  // 2. Delete Selected Rows
  const handleDeleteSelected = () => {
    const count = selectedIds.size;
    if (count === 0) return;
    
    if (window.confirm(`Are you sure you want to PERMANENTLY DELETE the ${count} selected records from the database?`)) {
      // Delete specific IDs from storage
      (async () => {
        await deleteRegistrations(Array.from(selectedIds));
        const regs = await getRegistrations();
        setRegistrations(regs);
        setSelectedIds(new Set());
      })();
    }
  };

  // 3. Delete Individual Row
  const handleDeleteOne = (id: string) => {
    if (window.confirm("Are you sure you want to PERMANENTLY DELETE this record from the database?")) {
      // Delete specific ID from storage
      (async () => {
        await deleteRegistrations([id]);
        const regs = await getRegistrations();
        setRegistrations(regs);
        if (selectedIds.has(id)) {
          const newSelected = new Set(selectedIds);
          newSelected.delete(id);
          setSelectedIds(newSelected);
        }
      })();
    }
  };
  
  // --- Deletion Logic End ---

  // Filter Logic
  const filtered = registrations.filter(r => 
    r.collegeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.participant1?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.participant2?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.paymentReference?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Selection Logic
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(filtered.map(r => r.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  return (
    <div className="max-w-[90rem] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <LayoutDashboard className="text-primary" /> Admin Dashboard
          </h2>
          <p className="text-gray-500 mt-1">Manage {registrations.length} team registrations</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleGenerateReport} isLoading={isGeneratingReport} icon={Sparkles}>
            AI Insights
          </Button>
          <Button variant="danger" onClick={handleClearData} icon={Trash2}>
            Clear All Data
          </Button>
          <Button variant="secondary" onClick={onLogout} icon={LogOut}>
            Logout
          </Button>
        </div>
      </div>

      {/* AI Report Section */}
      {aiReport && (
        <div className="mb-8 animate-fade-in">
          <Card className="p-6 bg-gradient-to-r from-indigo-50 to-white border-indigo-100">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-indigo-900 flex items-center gap-2">
                <Sparkles size={18} /> Gemini Analysis Report
              </h3>
              <button onClick={() => setAiReport(null)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            <div className="prose prose-sm max-w-none text-gray-700">
               <pre className="whitespace-pre-wrap font-sans text-sm">{aiReport}</pre>
            </div>
          </Card>
        </div>
      )}

      {/* Table Section */}
      <Card className="flex flex-col h-[700px]">
        {/* Toolbar */}
        <div className="p-4 border-b flex items-center gap-4 bg-gray-50">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={16} />
            </div>
            <input 
              type="text" 
              placeholder="Search by team, payment ref, or participant..." 
              className="w-full pl-9 pr-3 py-2 border border-black rounded-md focus:ring-1 focus:ring-primary focus:border-primary text-sm bg-cyan-50"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          {/* Delete Selected Button - Appears only when items are selected */}
          {selectedIds.size > 0 && (
            <Button variant="danger" onClick={handleDeleteSelected} className="ml-auto animate-fade-in" icon={Trash2}>
              Delete Selected ({selectedIds.size})
            </Button>
          )}
        </div>

        {/* Responsive Table */}
        <div className="flex-1 overflow-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0 shadow-sm z-10">
              <tr>
                <th className="px-6 py-3 text-left w-12">
                   <input 
                      type="checkbox" 
                      className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                      onChange={handleSelectAll}
                      checked={filtered.length > 0 && selectedIds.size === filtered.length && filtered.length > 0}
                      title="Select All"
                   />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">Team Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">College</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Participant 1</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Participant 2</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Payment Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.length > 0 ? (
                filtered.map((reg) => (
                  <tr key={reg.id} className={`hover:bg-gray-50 transition-colors ${selectedIds.has(reg.id) ? 'bg-blue-50' : ''}`}>
                    <td className="px-6 py-4">
                       <input 
                          type="checkbox" 
                          className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                          checked={selectedIds.has(reg.id)}
                          onChange={() => handleSelectOne(reg.id)}
                       />
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-indigo-700">{reg.teamCode}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{reg.collegeName}</div>
                      <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                        {reg.participatingIn}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{reg.participant1?.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5 flex flex-col gap-0.5">
                         <span>{reg.participant1?.phone}</span>
                         <span className="text-indigo-600 truncate max-w-[150px]">{reg.participant1?.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{reg.participant2?.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5 flex flex-col gap-0.5">
                         <span>{reg.participant2?.phone}</span>
                         <span className="text-indigo-600 truncate max-w-[150px]">{reg.participant2?.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2">
                        <div className="text-xs font-mono bg-gray-100 p-1 rounded text-gray-700 break-all">
                          Ref: {reg.paymentReference || 'N/A'}
                        </div>
                        {reg.imageUrl ? (
                          <button 
                            onClick={() => setViewingImage(reg.imageUrl)}
                            className="text-indigo-600 hover:text-indigo-900 text-xs font-bold uppercase tracking-wide underline flex items-center gap-1"
                          >
                            View Screenshot
                          </button>
                        ) : (
                          <span className="text-red-400 text-xs italic">Proof Missing</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        reg.status === RegistrationStatus.APPROVED ? 'bg-green-100 text-green-800' :
                        reg.status === RegistrationStatus.REJECTED ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {reg.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                       {reg.status !== RegistrationStatus.APPROVED && (
                         <button 
                            onClick={() => handleStatusUpdate(reg.id, RegistrationStatus.APPROVED)}
                            className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded"
                            title="Approve"
                         >
                            <Check size={18} />
                         </button>
                       )}
                       {reg.status !== RegistrationStatus.REJECTED && (
                         <button 
                            onClick={() => handleStatusUpdate(reg.id, RegistrationStatus.REJECTED)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Reject"
                         >
                            <X size={18} />
                         </button>
                       )}
                       <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteOne(reg.id); }}
                          className="text-gray-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded transition-colors"
                          title="Delete Permanently"
                       >
                          <Trash2 size={18} />
                       </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No registrations found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      
      {/* Image Modal */}
      {viewingImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4" onClick={() => setViewingImage(null)}>
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-lg bg-white p-2">
             <img src={viewingImage} alt="Proof" className="max-w-full max-h-[85vh] object-contain" />
             <button className="absolute top-2 right-2 bg-gray-800 text-white rounded-full p-2 hover:bg-gray-700" onClick={() => setViewingImage(null)}>
               <X size={24} />
             </button>
          </div>
        </div>
      )}
    </div>
  );
};