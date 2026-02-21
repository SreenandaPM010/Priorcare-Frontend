
import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Download, 
  Eye, 
  Share2, 
  Trash2, 
  ShieldCheck, 
  X, 
  FileUp, 
  Loader2,
  FileIcon
} from 'lucide-react';
import { User, MedicalRecord } from '../types';
import { storageService } from '../services/storageService';

interface MedicalRecordsProps {
  user: User;
}

const CATEGORIES = ['All Documents', 'Prescription', 'Lab Report', 'Scan Report', 'Discharge Summary', 'Other'];

const MedicalRecords: React.FC<MedicalRecordsProps> = ({ user }) => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Documents');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [newRecord, setNewRecord] = useState({
    title: '',
    category: 'Prescription' as MedicalRecord['category'],
    notes: ''
  });

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = () => {
    const data = storageService.getMedicalRecords(user.id);
    setRecords(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    setSelectedFile(file);
    if (!newRecord.title) {
      setNewRecord(prev => ({ ...prev, title: file.name.split('.')[0] }));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecord.title || !selectedFile) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const record: MedicalRecord = {
        id: Math.random().toString(36).substr(2, 9),
        patientId: user.id,
        title: newRecord.title,
        category: newRecord.category,
        notes: newRecord.notes,
        uploadDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      };
      
      storageService.saveMedicalRecord(record);
      loadRecords();
      setIsUploadOpen(false);
      setIsSubmitting(false);
      setSelectedFile(null);
      setNewRecord({ title: '', category: 'Prescription', notes: '' });
    }, 1200);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
      storageService.deleteMedicalRecord(id);
      loadRecords();
    }
  };

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All Documents' || r.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Medical Records</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Manage your private medical document vault securely.</p>
        </div>
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-2 px-6 py-3.5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Upload New Document
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center gap-4 text-blue-700">
        <ShieldCheck className="w-5 h-5 flex-shrink-0" />
        <p className="text-[10px] font-bold leading-relaxed uppercase tracking-widest">
          All records are encrypted and visible only to you unless explicitly shared with medical staff.
        </p>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="flex-1 w-full relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
          <input 
            type="text" 
            placeholder="Search documents by title..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all font-medium text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar w-full md:w-auto">
          {CATEGORIES.map((cat) => (
            <button 
              key={cat} 
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                selectedCategory === cat ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white border-slate-200 text-slate-400 hover:border-blue-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden">
        {filteredRecords.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Document Title</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{record.title}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{record.uploadDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100">
                        {record.category}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye className="w-4 h-4" /></button>
                        <button className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Download className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(record.id)} className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center space-y-6">
            <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mx-auto text-slate-200">
              <FileText className="w-8 h-8" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vault Empty</p>
              <p className="text-slate-500 font-medium text-xs max-w-xs mx-auto">Upload prescriptions or lab reports to build your health registry.</p>
            </div>
          </div>
        )}
      </div>

      {/* Upload Modal - Refined Sizing & Functionality */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-[2rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center shadow-lg shadow-blue-100">
                  <FileUp className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Secure Upload</h2>
              </div>
              <button onClick={() => setIsUploadOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Document Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Heart Rate Lab Report"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-600 outline-none font-bold text-sm transition-all"
                  value={newRecord.title}
                  onChange={e => setNewRecord({...newRecord, title: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Attachment</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`p-10 border-2 border-dashed rounded-[1.5rem] flex flex-col items-center justify-center gap-4 text-center transition-all cursor-pointer ${
                    isDragging ? 'border-blue-600 bg-blue-50/50' : selectedFile ? 'border-blue-400 bg-blue-50/20' : 'border-slate-200 bg-slate-50 hover:border-blue-400'
                  }`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    onChange={handleFileChange}
                  />
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${selectedFile ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-300'}`}>
                    {selectedFile ? <FileIcon className="w-6 h-6" /> : <FileUp className="w-6 h-6" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900">{selectedFile ? selectedFile.name : 'Click or Drag to Upload'}</h4>
                    <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest">PDF, JPG, PNG (Max 10MB)</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-600 outline-none font-bold text-sm appearance-none cursor-pointer"
                  value={newRecord.category}
                  onChange={e => setNewRecord({...newRecord, category: e.target.value as MedicalRecord['category']})}
                >
                  {CATEGORIES.slice(1).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="flex-1 py-3.5 bg-slate-100 text-slate-500 rounded-xl font-black uppercase tracking-widest text-[9px] hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting || !newRecord.title || !selectedFile}
                  className="flex-[2] py-3.5 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest text-[9px] shadow-xl shadow-blue-100 hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;
