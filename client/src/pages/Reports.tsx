import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { FileText, FileSpreadsheet } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function Reports() {
  const { user } = useAuth();
  const [range, setRange] = useState('this_month');
  const [activeTab, setActiveTab] = useState('sales'); // sales, leads, agents
  const [data, setData] = useState({ deals: [], leads: [], agents: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [range]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reports/data?range=${range}`);
      setData(response.data);
    } catch (err) {
      console.error('Error fetching reports data', err);
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(`PropCRM Report - ${activeTab.toUpperCase()}`, 14, 15);
    
    let head = [[] as string[]];
    let body = [];

    if (activeTab === 'sales') {
        head = [['Title', 'Value', 'Stage', 'Agent', 'Client', 'Date']];
        body = data.deals.map((d: any) => [d.title, d.value, d.stage, d.agent, d.client, new Date(d.date).toLocaleDateString()]);
    } else if (activeTab === 'leads') {
        head = [['Name', 'Source', 'Status', 'Agent', 'Date']];
        body = data.leads.map((l: any) => [l.name, l.source, l.status, l.agent, new Date(l.date).toLocaleDateString()]);
    } else if (activeTab === 'agents') {
        head = [['Agent Name', 'Leads Assigned', 'Total Deals', 'Closed Deals', 'Revenue Generator']];
        body = data.agents.map((a: any) => [a.agentName, a.leadsAssigned, a.dealsTotal, a.dealsClosed, a.totalRevenue]);
    }

    autoTable(doc, {
      startY: 20,
      head: head,
      body: body,
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: [40, 44, 52] }
    });

    doc.save(`propcrm-${activeTab}-report.pdf`);
  };

  const exportExcel = () => {
    let wsData = [];
    if (activeTab === 'sales') {
        wsData = data.deals;
    } else if (activeTab === 'leads') {
        wsData = data.leads;
    } else if (activeTab === 'agents') {
        wsData = data.agents;
    }

    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `propcrm-${activeTab}-report.xlsx`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Reports Central</h1>
            <p className="text-slate-400 mt-1">Export deep-dive analytics and data logs.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
             <select 
               className="bg-slate-900 border border-slate-700 rounded-md px-3 py-2 outline-none focus:border-blue-500 min-w-[150px]"
               value={range}
               onChange={(e) => setRange(e.target.value)}
             >
                <option value="this_week">This Week</option>
                <option value="this_month">This Month</option>
                <option value="last_3_months">Last 3 Months</option>
             </select>

             <Button onClick={exportPDF} variant="outline" className="flex items-center gap-2 border-slate-700 hover:text-white bg-slate-900 hover:bg-slate-800 text-slate-200">
               <FileText size={16} /> PDF
             </Button>

             <Button onClick={exportExcel} variant="outline" className="flex items-center gap-2 border-slate-700 hover:text-white bg-slate-900 hover:bg-slate-800 text-slate-200">
               <FileSpreadsheet size={16} /> Excel
             </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-slate-800 pb-2">
            {['sales', 'leads', 'agents'].map(tab => (
                <button
                  key={tab}
                  className={`px-4 py-2 font-medium capitalize rounded-t-md transition-colors ${
                    activeTab === tab ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-950/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab} Report
                </button>
            ))}
        </div>

        {/* Data Table Area */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            {loading ? (
                <div className="p-8 text-center text-slate-400">Loading data...</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-950/50">
                            {activeTab === 'sales' && (
                                <tr>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Value</th>
                                    <th className="px-6 py-4">Stage</th>
                                    <th className="px-6 py-4">Agent</th>
                                    <th className="px-6 py-4">Client</th>
                                    <th className="px-6 py-4">Date</th>
                                </tr>
                            )}
                            {activeTab === 'leads' && (
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Source</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Agent</th>
                                    <th className="px-6 py-4">Date</th>
                                </tr>
                            )}
                            {activeTab === 'agents' && (
                                <tr>
                                    <th className="px-6 py-4">Agent Name</th>
                                    <th className="px-6 py-4">Leads Assigned</th>
                                    <th className="px-6 py-4">Total Deals</th>
                                    <th className="px-6 py-4">Closed Deals</th>
                                    <th className="px-6 py-4">Revenue Gen</th>
                                </tr>
                            )}
                        </thead>
                        <tbody>
                            {activeTab === 'sales' && data.deals.map((d: any) => (
                                <tr key={d.id} className="border-b border-slate-800/60 hover:bg-slate-800/40">
                                    <td className="px-6 py-4 font-medium text-white">{d.title}</td>
                                    <td className="px-6 py-4">${d.value.toLocaleString()}</td>
                                    <td className="px-6 py-4"><span className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-md text-xs">{d.stage}</span></td>
                                    <td className="px-6 py-4">{d.agent}</td>
                                    <td className="px-6 py-4">{d.client}</td>
                                    <td className="px-6 py-4">{new Date(d.date).toLocaleDateString()}</td>
                                </tr>
                            ))}
                            {activeTab === 'sales' && data.deals.length === 0 && (
                                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">No deals found for this range.</td></tr>
                            )}

                            {activeTab === 'leads' && data.leads.map((l: any) => (
                                <tr key={l.id} className="border-b border-slate-800/60 hover:bg-slate-800/40">
                                    <td className="px-6 py-4 font-medium text-white">{l.name}</td>
                                    <td className="px-6 py-4">{l.source}</td>
                                    <td className="px-6 py-4"><span className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-md text-xs">{l.status}</span></td>
                                    <td className="px-6 py-4">{l.agent}</td>
                                    <td className="px-6 py-4">{new Date(l.date).toLocaleDateString()}</td>
                                </tr>
                            ))}
                             {activeTab === 'leads' && data.leads.length === 0 && (
                                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No leads found for this range.</td></tr>
                            )}

                             {activeTab === 'agents' && data.agents.map((a: any, i: number) => (
                                <tr key={i} className="border-b border-slate-800/60 hover:bg-slate-800/40">
                                    <td className="px-6 py-4 font-medium text-white">{a.agentName}</td>
                                    <td className="px-6 py-4">{a.leadsAssigned}</td>
                                    <td className="px-6 py-4">{a.dealsTotal}</td>
                                    <td className="px-6 py-4">{a.dealsClosed}</td>
                                    <td className="px-6 py-4 text-green-400 font-medium">${a.totalRevenue.toLocaleString()}</td>
                                </tr>
                            ))}
                             {activeTab === 'agents' && data.agents.length === 0 && (
                                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No agents data found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

      </div>
    </div>
  );
}
