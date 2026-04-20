
export const Table = ({ className, ...props }: any) => <div className="w-full overflow-auto"><table className={`w-full caption-bottom text-sm ${className}`} {...props} /></div>
export const TableHeader = ({ className, ...props }: any) => <thead className={`[&_tr]:border-b border-slate-800 ${className}`} {...props} />
export const TableBody = ({ className, ...props }: any) => <tbody className={`[&_tr:last-child]:border-0 ${className}`} {...props} />
export const TableRow = ({ className, ...props }: any) => <tr className={`border-b border-slate-800 transition-colors hover:bg-slate-800/50 data-[state=selected]:bg-slate-800 ${className}`} {...props} />
export const TableHead = ({ className, ...props }: any) => <th className={`h-12 px-4 text-left align-middle font-medium text-slate-400 ${className}`} {...props} />
export const TableCell = ({ className, ...props }: any) => <td className={`p-4 align-middle ${className}`} {...props} />
