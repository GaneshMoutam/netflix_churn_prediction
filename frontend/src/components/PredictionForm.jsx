import React, { useState } from 'react';
import { predictSingle } from '../api';
import { motion } from 'framer-motion';
import { Gauge, CheckCircle, AlertTriangle } from 'lucide-react';

const PredictionForm = () => {
    const [formData, setFormData] = useState({
        Age: 30,
        Subscription_Type: 'Standard',
        Monthly_Bill: 15,
        Total_Usage_GB: 100,
        Favorite_Genre: 'Drama',
        Watch_Time_Hours: 10,
        Country: 'USA',
        Last_Login: new Date().toISOString().split('T')[0]
    });

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await predictSingle(formData);
            setResult(res);
        } catch (error) {
            console.error("Prediction failed", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col md:flex-row gap-8 bg-black/50 p-8 rounded-3xl backdrop-blur-xl border border-white/10 shadow-2xl">

            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-1 space-y-6"
            >
                <h2 className="text-2xl font-bold text-white mb-6">User Details</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-gray-400 text-sm">Age</label>
                        <input type="number" name="Age" value={formData.Age} onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-600 outline-none transition" />
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-400 text-sm">Subscription Plan</label>
                        <select name="Subscription_Type" value={formData.Subscription_Type} onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-600 outline-none transition [&>option]:bg-black">
                            <option value="Basic">Basic</option>
                            <option value="Standard">Standard</option>
                            <option value="Premium">Premium</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-400 text-sm">Monthly Bill ($)</label>
                        <input type="number" name="Monthly_Bill" value={formData.Monthly_Bill} onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-600 outline-none transition" />
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-400 text-sm">Total Usage (GB)</label>
                        <input type="number" name="Total_Usage_GB" value={formData.Total_Usage_GB} onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-600 outline-none transition" />
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-400 text-sm">Favorite Genre</label>
                        <select name="Favorite_Genre" value={formData.Favorite_Genre} onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-600 outline-none transition [&>option]:bg-black">
                            <option value="Drama">Drama</option>
                            <option value="Comedy">Comedy</option>
                            <option value="Documentary">Documentary</option>
                            <option value="Action">Action</option>
                            <option value="Sci-Fi">Sci-Fi</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-400 text-sm">Watch Time (Hrs)</label>
                        <input type="number" name="Watch_Time_Hours" value={formData.Watch_Time_Hours} onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-600 outline-none transition" />
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-400 text-sm">Last Login</label>
                        <input type="date" name="Last_Login" value={formData.Last_Login} onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-600 outline-none transition [color-scheme:dark]" />
                    </div>

                    <div className="col-span-full pt-4">
                        <button type="submit" disabled={loading}
                            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-red-600/30 transition-all transform hover:scale-[1.02]">
                            {loading ? "Analyzing..." : "Predict Churn Risk"}
                        </button>
                    </div>
                </form>
            </motion.div>


            <motion.div
                layout
                className="flex-1 bg-white/5 rounded-2xl p-6 border border-white/10 flex flex-col items-center justify-center min-h-[400px]"
            >
                {!result ? (
                    <div className="text-center text-gray-500">
                        <Gauge size={64} className="mx-auto mb-4 opacity-50" />
                        <p>Enter user details to see prediction</p>
                    </div>
                ) : (
                    <div className="w-full text-center space-y-6">
                        <div className="relative inline-block">
                            <Gauge size={120} className={result.churn_prediction === 1 ? "text-red-500" : "text-green-500"} />
                            <div className="absolute inset-0 flex items-center justify-center pt-4">
                                <span className="text-3xl font-bold text-white">{(result.churn_probability * 100).toFixed(0)}%</span>
                            </div>
                        </div>

                        <div>
                            <h3 className={`text-2xl font-bold ${result.churn_prediction === 1 ? "text-red-500" : "text-green-500"}`}>
                                {result.churn_prediction === 1 ? "High Churn Risk" : "Customer Safe"}
                            </h3>
                            <p className="text-gray-400 mt-2 text-sm">
                                {result.churn_prediction === 1 ? "Immediate retention strategy required." : "Customer is stable and engaged."}
                            </p>
                        </div>

                        {/* Key Factors */}
                        <div className="w-full text-left bg-black/40 rounded-xl p-4 mt-6">
                            <div className="flex justify-between items-center mb-3">
                                <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Actionable Insights</h4>
                                <span className="text-[10px] text-gray-500 border border-white/10 px-2 py-0.5 rounded">Explainable AI</span>
                            </div>
                            <p className="text-xs text-gray-500 mb-4">Top factors contributing to this prediction.</p>
                            <div className="space-y-3">
                                {result.key_factors.map((factor, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-sm">
                                        <span className="text-gray-400 capitalize">{factor.feature}</span>
                                        <span className={factor.value > 0 ? "text-red-400" : "text-green-400"}>
                                            {factor.value > 0 ? "+" : ""}{factor.value.toFixed(2)} Impact
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Impact Score Explanation */}
                        <div className="w-full text-left bg-zinc-900/80 rounded-xl p-4 mt-4 border border-white/5">
                            <h4 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">What is "Impact Score"?</h4>
                            <p className="text-xs text-gray-500 leading-relaxed">
                                Think of it as a <span className="text-white font-medium">"Vote"</span>:
                                <br />
                                <span className="text-red-400">• Positive (+)</span> votes for <span className="text-red-400">Churn</span> (Risk).
                                <br />
                                <span className="text-green-400">• Negative (-)</span> votes to <span className="text-green-400">Stay</span> (Safe).
                                <br />
                                <span className="italic opacity-70 mt-1 block">High positive = Bad. High negative = Good.</span>
                            </p>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default PredictionForm;
