import React, { useState } from 'react';
import { predictBatch } from '../api';
import { motion } from 'framer-motion';
import { Upload, FileText, Check, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

const BatchUpload = () => {
    const [file, setFile] = useState(null);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 100;

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        setLoading(true);
        try {
            const res = await predictBatch(file);
            setResults(res);
            setCurrentPage(1); // Reset to first page on new upload
        } catch (error) {
            console.error("Upload failed", error);
        } finally {
            setLoading(false);
        }
    };

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = results ? results.results.slice(indexOfFirstItem, indexOfLastItem) : [];
    const totalPages = results ? Math.ceil(results.results.length / itemsPerPage) : 1;

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-white/5 p-8 min-h-[400px]">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <h2 className="text-2xl font-bold mb-2">Batch Prediction</h2>
                <p className="text-gray-400 text-sm mb-6">Analyze 1000+ users instantly to identify at-risk segments.</p>

                {/* Upload Zone */}
                <div className="border-2 border-dashed border-white/10 rounded-xl p-10 hover:border-red-500/50 transition-colors cursor-pointer relative group">
                    <input type="file" accept=".csv" onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <Upload className="mx-auto text-gray-500 group-hover:text-red-500 transition-colors mb-4" size={48} />
                    <p className="text-gray-400 group-hover:text-white transition-colors">
                        {file ? file.name : "Drag & Drop CSV file here or Click to Browse"}
                    </p>
                </div>

                {file && (
                    <button onClick={handleUpload} disabled={loading}
                        className="mt-6 bg-white text-black font-bold py-3 px-8 rounded-full hover:bg-gray-200 transition-colors">
                        {loading ? "Processing..." : "Run Analysis"}
                    </button>
                )}

                {/* Results Table */}
                {results && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 text-left">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-xl font-bold">Impact Assessment</h3>
                                <p className="text-xs text-gray-400">Predicted outcomes for uploaded dataset.</p>
                            </div>
                            <div className="flex gap-4 text-sm">
                                <span className="text-gray-400">Total: <span className="text-white">{results.summary.total_users.toLocaleString()}</span></span>
                                <span className="text-gray-400">High Risk: <span className="text-red-500">{results.summary.high_risk_users.toLocaleString()}</span></span>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-200 uppercase bg-black/40">
                                    <tr>
                                        <th className="px-6 py-3">User ID</th>
                                        <th className="px-6 py-3">Name</th>
                                        <th className="px-6 py-3">Age</th>
                                        <th className="px-6 py-3">Country</th>
                                        <th className="px-6 py-3">Plan</th>
                                        <th className="px-6 py-3">Watch Time</th>
                                        <th className="px-6 py-3">Churn Prob</th>
                                        <th className="px-6 py-3">Risk Level</th>
                                        <th className="px-6 py-3">Prediction</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentItems.map((row, idx) => (
                                        <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="px-6 py-4">{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                                            <td className="px-6 py-4">{row.Name || row.name || "N/A"}</td>
                                            <td className="px-6 py-4">{row.Age}</td>
                                            <td className="px-6 py-4">{row.Country}</td>
                                            <td className="px-6 py-4">{row.Subscription_Type}</td>
                                            <td className="px-6 py-4">{row.Watch_Time_Hours}h</td>
                                            <td className="px-6 py-4">{(row.Churn_Probability * 100).toFixed(1)}%</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs ${row.Risk_Level === 'High' ? 'bg-red-500/20 text-red-400' :
                                                    row.Risk_Level === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                        'bg-green-500/20 text-green-400'
                                                    }`}>
                                                    {row.Risk_Level}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-white">{row.Predicted_Churn === 1 ? "Churn" : "Retain"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex justify-between items-center mt-6 border-t border-white/5 pt-4">
                                <p className="text-xs text-gray-500">
                                    Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, results.results.length)} of {results.results.length}
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => paginate(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <span className="flex items-center px-4 bg-black/20 rounded-lg text-sm text-gray-300">
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <button
                                        onClick={() => paginate(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default BatchUpload;

