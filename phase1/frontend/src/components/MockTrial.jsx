import { useState } from 'react';
import { startMockTrial, respondToMockTrial, endMockTrial } from '../api/pythonApi';

const MockTrial = ({ tenantId }) => {
    const [step, setStep] = useState('setup'); // setup, trial, report
    const [loading, setLoading] = useState(false);
    const [trialId, setTrialId] = useState(null);
    const [formData, setFormData] = useState({
        tenant_id: tenantId,
        case_id: '',
        case_type: '',
        facts: '',
        charges: '',
        evidence: '',
        arguments_planned: ''
    });

    const [chatHistory, setChatHistory] = useState([]);
    const [lawyerInput, setLawyerInput] = useState('');

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const renderMessageContent = (content) => {
        try {
            // Clean up code blocks if present
            let cleanContent = content;
            if (typeof content === 'string') {
                cleanContent = content.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
            }

            const data = typeof cleanContent === 'string' ? JSON.parse(cleanContent) : cleanContent;

            // Check for our specific schema keys
            if (data && typeof data === 'object' && (data.response || data.new_objections || data.procedural_flags)) {
                return (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                        {data.response && (
                            <div className="text-gray-900 leading-relaxed font-serif text-lg border-l-4 border-gray-300 pl-4 py-1 italic bg-white p-3 rounded shadow-sm">
                                "{data.response}"
                            </div>
                        )}

                        {data.new_objections?.length > 0 && (
                            <div className="bg-red-50 p-4 rounded-lg border border-red-100 shadow-sm">
                                <h4 className="text-red-800 font-bold text-xs tracking-wider mb-2 flex items-center gap-2">
                                    <span className="text-xl">⚔️</span> LEGAL OBJECTIONS
                                </h4>
                                <ul className="space-y-2">
                                    {data.new_objections.map((obj, i) => (
                                        <li key={i} className="text-red-900 text-sm font-medium flex items-start gap-2">
                                            <span className="text-red-400 mt-1">•</span>
                                            {obj}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {data.procedural_flags?.length > 0 && (
                            <div className="bg-amber-50 p-4 rounded-lg border border-amber-100 shadow-sm">
                                <h4 className="text-amber-800 font-bold text-xs tracking-wider mb-2 flex items-center gap-2">
                                    <span className="text-xl">🚩</span> PROCEDURAL FLAWS
                                </h4>
                                <ul className="space-y-2">
                                    {data.procedural_flags.map((flag, i) => (
                                        <li key={i} className="text-amber-900 text-sm font-medium flex items-start gap-2">
                                            <span className="text-amber-400 mt-1">•</span>
                                            {flag}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                );
            }
        } catch (e) {
            // Not JSON or schema match, return plain text
        }
        return <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{content}</p>;
    };

    const handleStartTrial = async () => {
        setLoading(true);
        try {
            const payload = {
                ...formData,
                charges: formData.charges.split(',').map(s => s.trim()),
                evidence: formData.evidence.split(',').map(s => s.trim()),
                arguments_planned: formData.arguments_planned.split(',').map(s => s.trim())
            };

            const res = await startMockTrial(payload);
            setTrialId(res.mock_trial_id);
            setChatHistory([
                { role: 'opposition', content: res.opposition_opening }
            ]);
            setStep('trial');
        } catch (err) {
            alert('Failed to start mock trial. Check console.');
        } finally {
            setLoading(false);
        }
    };

    const handleSendArgument = async () => {
        if (!lawyerInput.trim()) return;

        const currentInput = lawyerInput;
        setChatHistory(prev => [...prev, { role: 'lawyer', content: currentInput }]);
        setLawyerInput('');
        setLoading(true);

        try {
            const res = await respondToMockTrial(trialId, currentInput);
            setChatHistory(prev => [...prev, { role: 'opposition', content: res.opposition_reply }]);
        } catch (err) {
            alert('Error communicating with AI opposition.');
        } finally {
            setLoading(false);
        }
    };

    const handleEndTrial = async () => {
        setLoading(true);
        try {
            const blob = await endMockTrial(trialId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `mock_trial_${trialId}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            setStep('setup'); // Reset or go to a 'finished' state
        } catch (err) {
            alert('Failed to generate report.');
        } finally {
            setLoading(false);
        }
    };

    if (step === 'setup') {
        return (
            <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h2 className="mb-4 text-xl font-bold">Start New Mock Trial</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Case ID</label>
                        <input name="case_id" value={formData.case_id} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="e.g. CASE-2024-001" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Case Type</label>
                        <input name="case_type" value={formData.case_type} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="e.g. Civil, Criminal, Family" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Facts of the Case</label>
                        <textarea name="facts" value={formData.facts} onChange={handleInputChange} className="w-full p-2 border rounded h-32" placeholder="Describe the incident..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Charges (comma separated)</label>
                            <input name="charges" value={formData.charges} onChange={handleInputChange} className="w-full p-2 border rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Arguments Planned (comma separated)</label>
                            <input name="arguments_planned" value={formData.arguments_planned} onChange={handleInputChange} className="w-full p-2 border rounded" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Evidence (comma separated)</label>
                        <textarea name="evidence" value={formData.evidence} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="List key evidence..." />
                    </div>

                    <button
                        onClick={handleStartTrial}
                        disabled={loading}
                        className="btn btn-primary w-full mt-4"
                    >
                        {loading ? 'Initializing Simulation...' : 'Commence Mock Trial'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mock-trial-room h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-red-700">⚔️ Courtroom Simulation (vs AI Opposition)</h2>
                <button onClick={handleEndTrial} className="btn bg-gray-800 text-white hover:bg-black">
                    End Trial & Generate Report
                </button>
            </div>

            <div className="trial-log flex-1 overflow-y-auto bg-gray-50 border rounded-lg p-4 mb-4 space-y-4" style={{ maxHeight: '60vh' }}>
                {chatHistory.map((msg, idx) => (
                    <div key={idx} className={`p-4 rounded-lg ${msg.role === 'opposition' ? 'bg-red-50 border-l-4 border-red-500' : 'bg-blue-50 border-l-4 border-blue-500 ml-12'}`}>
                        <div className="font-bold text-xs mb-1 uppercase tracking-wider">
                            {msg.role === 'opposition' ? '⚠️ Opposition Counsel' : '⚖️ Your Argument'}
                        </div>
                        {renderMessageContent(msg.content)}
                    </div>
                ))}
            </div>

            <div className="argument-input flex gap-2">
                <textarea
                    value={lawyerInput}
                    onChange={(e) => setLawyerInput(e.target.value)}
                    className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Type your counter-argument here..."
                    rows={3}
                />
                <button
                    onClick={handleSendArgument}
                    disabled={loading}
                    className="btn btn-primary px-8 self-end"
                >
                    {loading ? 'Thinking...' : 'Object / Argue'}
                </button>
            </div>
        </div>
    );
};

export default MockTrial;
