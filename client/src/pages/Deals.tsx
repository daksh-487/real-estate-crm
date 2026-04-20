import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { api } from '@/lib/axios';
import { formatIndianPrice } from '@/lib/formatPrice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Plus, X, TrendingUp, DollarSign, CheckCircle2, Calendar,
  Building2, User, Clock, Calculator, FileText, Upload, Trash2,
  Phone, Mail, MessageSquare, StickyNote, ChevronDown,
  ArrowRight, Sparkles, Target, BarChart3, ExternalLink,
} from 'lucide-react';

/* ───────────────────────── constants ───────────────────────── */

const STAGES = ['INQUIRY', 'SITE_VISIT', 'NEGOTIATION', 'AGREEMENT', 'REGISTRATION', 'CLOSED', 'LOST'] as const;

const stageConfig: Record<string, {
  label: string; color: string; bg: string; border: string;
  gradient: string; glow: string; dotColor: string;
}> = {
  INQUIRY:      { label: 'Inquiry',      color: 'text-slate-300',   bg: 'bg-slate-500/10',    border: 'border-slate-500/30',  gradient: 'from-slate-600 to-slate-800',    glow: 'shadow-slate-500/20',  dotColor: '#94a3b8' },
  SITE_VISIT:   { label: 'Site Visit',   color: 'text-blue-400',    bg: 'bg-blue-500/10',     border: 'border-blue-500/30',   gradient: 'from-blue-600 to-blue-800',      glow: 'shadow-blue-500/20',   dotColor: '#60a5fa' },
  NEGOTIATION:  { label: 'Negotiation',  color: 'text-amber-400',   bg: 'bg-amber-500/10',    border: 'border-amber-500/30',  gradient: 'from-amber-600 to-amber-800',    glow: 'shadow-amber-500/20',  dotColor: '#fbbf24' },
  AGREEMENT:    { label: 'Agreement',    color: 'text-purple-400',  bg: 'bg-purple-500/10',   border: 'border-purple-500/30', gradient: 'from-purple-600 to-purple-800',  glow: 'shadow-purple-500/20', dotColor: '#c084fc' },
  REGISTRATION: { label: 'Registration', color: 'text-indigo-400',  bg: 'bg-indigo-500/10',   border: 'border-indigo-500/30', gradient: 'from-indigo-600 to-indigo-800',  glow: 'shadow-indigo-500/20', dotColor: '#818cf8' },
  CLOSED:       { label: 'Closed',       color: 'text-emerald-400', bg: 'bg-emerald-500/10',  border: 'border-emerald-500/30',gradient: 'from-emerald-600 to-emerald-800',glow: 'shadow-emerald-500/20',dotColor: '#34d399' },
  LOST:         { label: 'Lost',         color: 'text-red-400',     bg: 'bg-red-500/10',      border: 'border-red-500/30',    gradient: 'from-red-600 to-red-800',        glow: 'shadow-red-500/20',    dotColor: '#f87171' },
};

const activityIcons: Record<string, any> = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: MessageSquare,
  NOTE: StickyNote,
};

/* ───────────────────────── AnimatedCounter ───────────────────────── */

function AnimatedCounter({ value, prefix = '', suffix = '' }: { value: string | number; prefix?: string; suffix?: string }) {
  return (
    <span className="tabular-nums">
      {prefix}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}{suffix}
    </span>
  );
}

/* ───────────────────────── DealCard ───────────────────────── */

function DealCard({ deal, onClick }: { deal: any; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: deal.id });
  const style = transform ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 999 } : undefined;
  const daysSinceStageChange = Math.floor((Date.now() - new Date(deal.stageChangedAt).getTime()) / (1000 * 60 * 60 * 24));
  const cfg = stageConfig[deal.stage];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`group relative bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-xl p-4 cursor-grab active:cursor-grabbing space-y-3 transition-all duration-200 hover:border-slate-600 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 ${isDragging ? 'opacity-40 shadow-2xl scale-105 rotate-2' : ''}`}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      {/* Subtle top accent line */}
      <div className={`absolute top-0 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r ${cfg.gradient} opacity-60`} />

      <div className="flex justify-between items-start gap-2">
        <h4 className="font-semibold text-sm text-white leading-tight flex-1 line-clamp-2">{deal.title}</h4>
        <span className="text-xs font-bold text-emerald-400 font-mono whitespace-nowrap bg-emerald-500/10 px-2 py-0.5 rounded-md">
          {formatIndianPrice(deal.dealValue)}
        </span>
      </div>

      {deal.property && (
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Building2 className="w-3 h-3 shrink-0" /><span className="truncate">{deal.property.title}</span>
        </div>
      )}
      {deal.client && (
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <User className="w-3 h-3 shrink-0" /><span className="truncate">{deal.client.name}</span>
        </div>
      )}
      {deal.expectedCloseDate && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Calendar className="w-3 h-3 shrink-0" />
          <span>Close: {new Date(deal.expectedCloseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-slate-700/40">
        <div className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full ${daysSinceStageChange > 14 ? 'bg-red-500/10 text-red-400' : daysSinceStageChange > 7 ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-500'}`}>
          <Clock className="w-3 h-3" />{daysSinceStageChange}d in stage
        </div>
        {deal.agent && (
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-200 border border-slate-600 ring-2 ring-slate-900 shadow-md" title={deal.agent.name}>
            {deal.agent.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── DragOverlayCard ───────────────────────── */

function DragOverlayCard({ deal }: { deal: any }) {
  return (
    <div className="bg-slate-800 border-2 border-primary/50 rounded-xl p-4 shadow-2xl shadow-primary/20 space-y-2 w-72 rotate-3 scale-105">
      <div className="flex justify-between items-start gap-2">
        <h4 className="font-semibold text-sm text-white leading-tight flex-1">{deal.title}</h4>
        <span className="text-xs font-bold text-emerald-400 font-mono">{formatIndianPrice(deal.dealValue)}</span>
      </div>
      {deal.property && <p className="text-xs text-slate-400 flex items-center gap-1"><Building2 className="w-3 h-3" />{deal.property.title}</p>}
      {deal.client && <p className="text-xs text-slate-400 flex items-center gap-1"><User className="w-3 h-3" />{deal.client.name}</p>}
    </div>
  );
}

/* ───────────────────────── StageColumn ───────────────────────── */

function StageColumn({ stage, deals, onDealClick, stageValue }: { stage: string; deals: any[]; onDealClick: (d: any) => void; stageValue: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const cfg = stageConfig[stage];

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-[280px] flex flex-col rounded-xl border transition-all duration-300 ${isOver ? `${cfg.border} ${cfg.bg} shadow-lg ${cfg.glow}` : 'border-slate-800/80 bg-slate-900/40'}`}
    >
      {/* Column Header */}
      <div className="p-4 border-b border-slate-800/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cfg.dotColor, boxShadow: `0 0 8px ${cfg.dotColor}60` }} />
            <span className={`font-semibold text-sm ${cfg.color}`}>{cfg.label}</span>
          </div>
          <span className={`text-xs font-mono px-2 py-0.5 rounded-md ${cfg.bg} ${cfg.color} font-bold`}>{deals.length}</span>
        </div>
        <p className="text-[10px] text-slate-500 font-mono">{formatIndianPrice(stageValue)}</p>
      </div>

      {/* Cards */}
      <div className="p-2.5 space-y-2.5 flex-1 overflow-y-auto max-h-[calc(100vh-380px)] custom-scrollbar">
        {deals.map((d) => (
          <DealCard key={d.id} deal={d} onClick={() => onDealClick(d)} />
        ))}
        {deals.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-slate-700">
            <Target className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-xs">No deals</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── DocumentUploadSection ───────────────────────── */

function DocumentUploadSection({ dealId, documents, onUpdate }: { dealId: string; documents: string[]; onUpdate: () => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('documents', f));
      await api.post(`/deals/${dealId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUpdate();
    } catch (err) { console.error(err); }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const handleRemove = async (url: string) => {
    try {
      await api.delete(`/deals/${dealId}/documents`, { data: { url } });
      onUpdate();
    } catch (err) { console.error(err); }
  };

  const getFileName = (url: string) => {
    const parts = url.split('/');
    const full = parts[parts.length - 1];
    // Remove timestamp prefix for cleaner display
    const ext = full.substring(full.lastIndexOf('.'));
    return full.length > 30 ? `...${full.slice(-25)}` : full;
  };

  const getFileIcon = (url: string) => {
    if (url.endsWith('.pdf')) return '📄';
    if (url.endsWith('.doc') || url.endsWith('.docx')) return '📝';
    if (url.endsWith('.xls') || url.endsWith('.xlsx')) return '📊';
    if (url.match(/\.(jpg|jpeg|png|webp)$/)) return '🖼️';
    return '📎';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-400" />
          <h4 className="text-sm font-bold text-slate-300">Documents</h4>
          <span className="text-[10px] font-mono bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded">{documents.length}</span>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/20"
        >
          <Upload className="w-3 h-3" />
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {documents.length > 0 ? (
        <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
          {documents.map((doc, i) => (
            <div key={i} className="flex items-center justify-between bg-slate-800/60 border border-slate-700/40 rounded-lg px-3 py-2 group hover:border-slate-600 transition-colors">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="text-sm">{getFileIcon(doc)}</span>
                <span className="text-xs text-slate-400 truncate">{getFileName(doc)}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0 ml-2">
                <a
                  href={`http://localhost:5000${doc}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded hover:bg-slate-700 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-slate-500 hover:text-slate-300" />
                </a>
                <button onClick={() => handleRemove(doc)} className="p-1 rounded hover:bg-red-500/20 transition-colors">
                  <Trash2 className="w-3 h-3 text-slate-600 hover:text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-slate-700/50 rounded-lg p-6 text-center cursor-pointer hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all" onClick={() => fileInputRef.current?.click()}>
          <Upload className="w-6 h-6 text-slate-700 mx-auto mb-2" />
          <p className="text-xs text-slate-600">Drop files or click to upload</p>
          <p className="text-[10px] text-slate-700 mt-1">PDF, DOC, XLS, Images — up to 25MB</p>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── ActivityTimeline ───────────────────────── */

function ActivityTimeline({ dealId }: { dealId: string }) {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/deals/${dealId}/activities`);
        setActivities(res.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [dealId]);

  if (loading) return <div className="flex justify-center py-6"><div className="w-5 h-5 border-2 border-slate-700 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-purple-400" />
        <h4 className="text-sm font-bold text-slate-300">Activity Timeline</h4>
      </div>

      {activities.length > 0 ? (
        <div className="relative pl-5 space-y-4">
          {/* Timeline line */}
          <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-slate-700 via-slate-800 to-transparent" />

          {activities.map((act, i) => {
            const Icon = activityIcons[act.type] || StickyNote;
            return (
              <div key={act.id} className="relative flex gap-3">
                {/* Dot */}
                <div className="absolute -left-5 top-0.5 w-3.5 h-3.5 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                </div>
                <div className="flex-1 bg-slate-800/40 border border-slate-700/40 rounded-lg p-3 hover:border-slate-600/60 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-3 h-3 text-slate-500" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{act.type}</span>
                    {act.user && <span className="text-[10px] text-slate-600">by {act.user.name}</span>}
                  </div>
                  {act.notes && <p className="text-xs text-slate-400 leading-relaxed">{act.notes}</p>}
                  <p className="text-[10px] text-slate-600 mt-1.5">{new Date(act.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-6 text-slate-700">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-xs">No activities recorded yet</p>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── DealDetailSlideOver ───────────────────────── */

function DealDetailSlideOver({ deal, onClose, onUpdate }: { deal: any; onClose: () => void; onUpdate: () => void }) {
  const [calcValue, setCalcValue] = useState(deal.dealValue?.toString() || '');
  const [calcPct, setCalcPct] = useState(deal.commissionPercent?.toString() || '2');
  const [activeTab, setActiveTab] = useState<'details' | 'documents' | 'timeline'>('details');
  const cfg = stageConfig[deal.stage];
  const daysSinceStageChange = Math.floor((Date.now() - new Date(deal.stageChangedAt).getTime()) / (1000 * 60 * 60 * 24));

  const calcResult = useMemo(() => {
    const v = parseFloat(calcValue);
    const p = parseFloat(calcPct);
    if (isNaN(v) || isNaN(p)) return 0;
    return (v * p) / 100;
  }, [calcValue, calcPct]);

  const tabs = [
    { id: 'details' as const, label: 'Details', icon: BarChart3 },
    { id: 'documents' as const, label: 'Documents', icon: FileText, count: deal.documents?.length || 0 },
    { id: 'timeline' as const, label: 'Timeline', icon: Clock },
  ];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity" onClick={onClose} />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 w-full md:w-[560px] bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/80 shrink-0">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1 mr-4">
              <h2 className="text-xl font-bold text-white leading-tight">{deal.title}</h2>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={`${cfg.bg} ${cfg.color} ${cfg.border} text-xs`}>
                  {cfg.label}
                </Badge>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${daysSinceStageChange > 14 ? 'bg-red-500/10 text-red-400' : daysSinceStageChange > 7 ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-500'}`}>
                  {daysSinceStageChange}d in stage
                </span>
              </div>
            </div>
            <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0 border border-slate-700 bg-slate-800/50 hover:bg-slate-700 shrink-0">
              <X className="w-4 h-4 text-slate-300" />
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-slate-800/50 p-1 rounded-lg">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-2 px-3 rounded-md transition-all ${activeTab === tab.id ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <tab.icon className="w-3 h-3" />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="text-[9px] bg-slate-600 px-1 rounded">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {activeTab === 'details' && (
            <div className="p-5 space-y-5">
              {/* Value & Commission Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-4 rounded-xl border border-emerald-500/20">
                  <p className="text-[10px] font-bold text-emerald-500/70 uppercase tracking-widest mb-1">Deal Value</p>
                  <p className="text-xl font-bold text-emerald-400 font-mono">{formatIndianPrice(deal.dealValue)}</p>
                </div>
                <div className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 p-4 rounded-xl border border-amber-500/20">
                  <p className="text-[10px] font-bold text-amber-500/70 uppercase tracking-widest mb-1">Commission ({deal.commissionPercent}%)</p>
                  <p className="text-xl font-bold text-amber-400 font-mono">{formatIndianPrice(deal.commissionAmount)}</p>
                </div>
              </div>

              {/* Stage Progress */}
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/40">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Stage Progress</p>
                <div className="flex items-center gap-1">
                  {STAGES.filter(s => s !== 'LOST').map((s, i) => {
                    const isCurrent = s === deal.stage;
                    const isPast = STAGES.indexOf(s) < STAGES.indexOf(deal.stage) && deal.stage !== 'LOST';
                    const sc = stageConfig[s];
                    return (
                      <div key={s} className="flex items-center flex-1">
                        <div className={`h-2 flex-1 rounded-full transition-all ${isCurrent ? `bg-gradient-to-r ${sc.gradient} shadow-sm` : isPast ? 'bg-slate-600' : 'bg-slate-800'}`} title={sc.label} />
                        {i < 5 && <ArrowRight className="w-2.5 h-2.5 text-slate-700 shrink-0 mx-0.5" />}
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between mt-1.5">
                  {STAGES.filter(s => s !== 'LOST').map((s) => (
                    <span key={s} className={`text-[8px] font-medium ${s === deal.stage ? stageConfig[s].color : 'text-slate-700'}`}>
                      {stageConfig[s].label.substring(0, 3)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Relations */}
              <div className="space-y-2">
                {deal.property && (
                  <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/40 flex items-center gap-3 hover:border-slate-600 transition-colors">
                    <div className="p-2 rounded-lg bg-blue-500/10"><Building2 className="w-4 h-4 text-blue-400" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Property</p>
                      <p className="font-medium text-sm text-white truncate">{deal.property.title}</p>
                    </div>
                  </div>
                )}
                {deal.client && (
                  <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/40 flex items-center gap-3 hover:border-slate-600 transition-colors">
                    <div className="p-2 rounded-lg bg-purple-500/10"><User className="w-4 h-4 text-purple-400" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Client</p>
                      <p className="font-medium text-sm text-white truncate">{deal.client.name}</p>
                      {deal.client.phone && <p className="text-xs text-slate-500">{deal.client.phone}</p>}
                    </div>
                  </div>
                )}
                {deal.agent && (
                  <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/40 flex items-center gap-3 hover:border-slate-600 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-indigo-500/20">
                      {deal.agent.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Agent</p>
                      <p className="font-medium text-sm text-white truncate">{deal.agent.name}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/40">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Expected Close</p>
                  <p className="text-sm font-medium text-white">{deal.expectedCloseDate ? new Date(deal.expectedCloseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</p>
                </div>
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/40">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Actual Close</p>
                  <p className={`text-sm font-medium ${deal.actualCloseDate ? 'text-emerald-400' : 'text-white'}`}>{deal.actualCloseDate ? new Date(deal.actualCloseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</p>
                </div>
              </div>

              {/* Notes */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Notes</h4>
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/40 min-h-16 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {deal.notes || <span className="text-slate-600 italic">No notes recorded.</span>}
                </div>
              </div>

              {/* Commission Calculator */}
              <div className="bg-gradient-to-br from-amber-500/5 to-orange-500/5 p-5 rounded-xl border border-amber-500/20">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-1.5 rounded-lg bg-amber-500/10"><Calculator className="w-4 h-4 text-amber-400" /></div>
                  <h4 className="text-sm font-bold text-slate-200">Commission Calculator</h4>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Deal Value (₹)</label>
                    <Input type="number" placeholder="Enter value" className="bg-slate-900/80 border-slate-700 text-white text-sm h-9" value={calcValue} onChange={(e: any) => setCalcValue(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Commission %</label>
                    <Input type="number" step="0.1" placeholder="%" className="bg-slate-900/80 border-slate-700 text-white text-sm h-9" value={calcPct} onChange={(e: any) => setCalcPct(e.target.value)} />
                  </div>
                </div>
                {calcResult > 0 && (
                  <div className="mt-3 text-center py-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                    <p className="text-[10px] text-amber-400/80 uppercase tracking-wider font-bold">Estimated Commission</p>
                    <p className="text-2xl font-bold text-amber-400 font-mono mt-0.5">{formatIndianPrice(calcResult)}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="p-5">
              <DocumentUploadSection
                dealId={deal.id}
                documents={deal.documents || []}
                onUpdate={onUpdate}
              />
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="p-5">
              <ActivityTimeline dealId={deal.id} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/* ───────────────────────── CreateDealModal ───────────────────────── */

function CreateDealModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    title: '', dealValue: '', commissionPercent: '2', expectedCloseDate: '', notes: '',
    propertyId: '', clientId: '', agentId: '',
  });
  const [properties, setProperties] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const [pRes, aRes] = await Promise.all([
          api.get('/properties'),
          api.get('/auth/users').catch(() => ({ data: [] })),
        ]);
        setProperties(pRes.data || []);
        setAgents(aRes.data || []);
      } catch (e) { console.error(e); }
    };
    fetchLookups();
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/deals', {
        ...form,
        propertyId: form.propertyId || undefined,
        clientId: form.clientId || undefined,
        agentId: form.agentId || undefined,
      });
      onCreated();
      onClose();
    } catch (err) { console.error(err); }
    finally { setSubmitting(false); }
  };

  const calcCommission = useMemo(() => {
    const v = parseFloat(form.dealValue);
    const p = parseFloat(form.commissionPercent);
    if (isNaN(v) || isNaN(p)) return 0;
    return (v * p) / 100;
  }, [form.dealValue, form.commissionPercent]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-xl bg-slate-900 border-slate-800 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-indigo-500/20">
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Create New Deal</h2>
              <p className="text-xs text-slate-500">Add a deal to your pipeline</p>
            </div>
          </div>
          <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0 border border-slate-700 hover:bg-slate-700">
            <X className="w-4 h-4 text-slate-400" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Deal Title <span className="text-red-400">*</span></label>
              <Input required className="bg-slate-950 border-slate-800 text-white" placeholder="e.g. 3BHK Sale — Whitefield" value={form.title} onChange={(e: any) => setForm({ ...form, title: e.target.value })} />
            </div>

            {/* Value & Commission */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400">Deal Value (₹) <span className="text-red-400">*</span></label>
                <Input required type="number" className="bg-slate-950 border-slate-800 text-white" placeholder="5000000" value={form.dealValue} onChange={(e: any) => setForm({ ...form, dealValue: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400">Commission %</label>
                <Input type="number" step="0.1" className="bg-slate-950 border-slate-800 text-white" value={form.commissionPercent} onChange={(e: any) => setForm({ ...form, commissionPercent: e.target.value })} />
              </div>
            </div>

            {/* Live Commission Preview */}
            {calcCommission > 0 && (
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                <Calculator className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs text-amber-300">Commission: <strong className="font-mono">{formatIndianPrice(calcCommission)}</strong></span>
              </div>
            )}

            {/* Property Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Property</label>
              <div className="relative">
                <select
                  className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-md px-3 py-2 appearance-none focus:outline-none focus:ring-2 focus:ring-primary"
                  value={form.propertyId}
                  onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                >
                  <option value="">Select property (optional)</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>{p.title} — {p.city || 'N/A'} — {formatIndianPrice(p.price)}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* Agent Select */}
            {agents.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400">Agent</label>
                <div className="relative">
                  <select
                    className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-md px-3 py-2 appearance-none focus:outline-none focus:ring-2 focus:ring-primary"
                    value={form.agentId}
                    onChange={(e) => setForm({ ...form, agentId: e.target.value })}
                  >
                    <option value="">Select agent (optional)</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                </div>
              </div>
            )}

            {/* Expected Close Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Expected Close Date</label>
              <Input type="date" className="bg-slate-950 border-slate-800 text-white" value={form.expectedCloseDate} onChange={(e: any) => setForm({ ...form, expectedCloseDate: e.target.value })} />
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Notes</label>
              <textarea
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-md p-3 text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary placeholder-slate-600"
                placeholder="Any additional notes about this deal..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="p-5 border-t border-slate-800 flex justify-end gap-3 bg-slate-950/50 rounded-b-xl shrink-0">
            <Button type="button" variant="ghost" onClick={onClose} className="border border-slate-700 hover:bg-slate-800">Cancel</Button>
            <Button type="submit" disabled={submitting} className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-500/20">
              {submitting ? (
                <span className="flex items-center gap-2"><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</span>
              ) : (
                <span className="flex items-center gap-2"><Plus className="w-4 h-4" /> Create Deal</span>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

/* ───────────────────────── Main: Deals Page ───────────────────────── */

export default function Deals() {
  const [deals, setDeals] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ activeDeals: 0, pipelineValue: 0, closedThisMonth: 0, totalCommission: 0, stageCounts: {} });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [dRes, sRes] = await Promise.all([api.get('/deals'), api.get('/deals/stats')]);
      setDeals(dRes.data);
      setStats(sRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Refresh selected deal after data refresh
  useEffect(() => {
    if (selected) {
      const updated = deals.find((d) => d.id === selected.id);
      if (updated) setSelected(updated);
    }
  }, [deals]);

  const handleDragStart = (event: any) => {
    setActiveDragId(event.active.id);
  };

  const handleDragEnd = async (event: any) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (!over || !active) return;
    const dealId = active.id;
    const newStage = over.id;
    const deal = deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === newStage) return;

    // Optimistic update
    setDeals((prev) => prev.map((d) => d.id === dealId ? { ...d, stage: newStage, stageChangedAt: new Date().toISOString() } : d));
    try {
      await api.put(`/deals/${dealId}/stage`, { stage: newStage });
      fetchData();
    } catch (e) {
      console.error(e);
      fetchData();
    }
  };

  const filteredDeals = useMemo(() => {
    if (!searchQuery.trim()) return deals;
    const q = searchQuery.toLowerCase();
    return deals.filter((d) =>
      d.title.toLowerCase().includes(q) ||
      d.property?.title?.toLowerCase()?.includes(q) ||
      d.client?.name?.toLowerCase()?.includes(q) ||
      d.agent?.name?.toLowerCase()?.includes(q)
    );
  }, [deals, searchQuery]);

  const dealsByStage = useCallback((stage: string) => filteredDeals.filter((d) => d.stage === stage), [filteredDeals]);
  const stageValue = useCallback((stage: string) => {
    return dealsByStage(stage).reduce((sum, d) => sum + (d.dealValue || 0), 0);
  }, [dealsByStage]);

  const activeDragDeal = activeDragId ? deals.find((d) => d.id === activeDragId) : null;

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* ─── Top Bar ─── */}
      <div className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/60">
        <div className="max-w-[1800px] mx-auto px-6 py-4 space-y-4">

          {/* Header Row */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/20">
                <BarChart3 className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400">Deal Pipeline</h1>
                <p className="text-xs text-slate-500 mt-0.5">Track and manage your sales lifecycle</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Input
                  placeholder="Search deals..."
                  className="bg-slate-900/80 border-slate-800 text-white text-sm w-56 pl-9 h-9"
                  value={searchQuery}
                  onChange={(e: any) => setSearchQuery(e.target.value)}
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <Button onClick={() => setIsAddOpen(true)} className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold h-9 shadow-lg shadow-purple-500/20">
                <Plus className="w-4 h-4 mr-1.5" /> New Deal
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Active Deals',        value: stats.activeDeals,                       icon: TrendingUp,   color: 'text-blue-400',    bg: 'from-blue-500/10 to-blue-500/5',     border: 'border-blue-500/15' },
              { label: 'Pipeline Value',       value: formatIndianPrice(stats.pipelineValue),  icon: DollarSign,   color: 'text-emerald-400', bg: 'from-emerald-500/10 to-emerald-500/5',border: 'border-emerald-500/15' },
              { label: 'Closed This Month',    value: stats.closedThisMonth,                   icon: CheckCircle2, color: 'text-purple-400',  bg: 'from-purple-500/10 to-purple-500/5', border: 'border-purple-500/15' },
              { label: 'Commission Earned',    value: formatIndianPrice(stats.totalCommission), icon: DollarSign,  color: 'text-amber-400',   bg: 'from-amber-500/10 to-amber-500/5',   border: 'border-amber-500/15' },
            ].map((s, i) => (
              <div key={i} className={`bg-gradient-to-br ${s.bg} rounded-xl border ${s.border} p-4 transition-all hover:scale-[1.02]`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{s.label}</p>
                    <p className="text-xl font-bold mt-1 font-mono text-white">
                      <AnimatedCounter value={s.value} />
                    </p>
                  </div>
                  <div className={`p-2 rounded-lg bg-slate-900/50`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Kanban Board ─── */}
      <div className="max-w-[1800px] mx-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-2 border-slate-800 border-t-purple-500 rounded-full animate-spin" />
              <p className="text-xs text-slate-600">Loading pipeline...</p>
            </div>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
              {STAGES.map((stage) => (
                <StageColumn
                  key={stage}
                  stage={stage}
                  deals={dealsByStage(stage)}
                  onDealClick={(d) => setSelected(d)}
                  stageValue={stageValue(stage)}
                />
              ))}
            </div>

            <DragOverlay dropAnimation={null}>
              {activeDragDeal ? <DragOverlayCard deal={activeDragDeal} /> : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>

      {/* ─── Deal Detail Slide-over ─── */}
      {selected && (
        <DealDetailSlideOver
          deal={selected}
          onClose={() => setSelected(null)}
          onUpdate={fetchData}
        />
      )}

      {/* ─── Create Deal Modal ─── */}
      {isAddOpen && (
        <CreateDealModal
          onClose={() => setIsAddOpen(false)}
          onCreated={fetchData}
        />
      )}

      {/* Global scrollbar styling */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }

        @keyframes slide-in-from-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-in.slide-in-from-right { animation: slide-in-from-right 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .animate-in.zoom-in-95 { animation: zoom-in 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes zoom-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }

        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>
    </div>
  );
}
