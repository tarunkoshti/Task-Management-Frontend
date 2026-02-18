import React from 'react';

const Table = ({ headers, data, onRowClick, selectedId, renderRow }) => {
    return (
        <div className="w-full overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            {headers.map((header, index) => {
                                const label = typeof header === 'string' ? header : header.label;
                                const align = typeof header === 'object' && header.align ? `text-${header.align}` : 'text-left';
                                return (
                                    <th key={index} className={`px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider ${align}`}>
                                        {label}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {data.map((item, index) => (
                            <tr
                                key={item.id || index}
                                className={`transition-colors cursor-pointer hover:bg-gray-50 ${selectedId === item.id ? 'bg-indigo-50' : 'bg-white'}`}
                                onClick={() => onRowClick && onRowClick(item)}
                            >
                                {renderRow(item)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Table;
