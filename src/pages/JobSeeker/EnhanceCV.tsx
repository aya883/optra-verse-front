import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Search, Star, Zap, Shield, Clock, FileText, TrendingUp, Award, AlertCircle, CheckCircle, Loader2, Copy, Check } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from '@/i18n';
import { useContext, useState } from "react";
import { LanguageContext } from '@/i18n';
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import api from "@/services/apiClients";

export default function EnhanceCV() {
  const { t } = useTranslation();
  const { language: currentLanguage } = useContext(LanguageContext);
  const isRTL = currentLanguage === 'ar';

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('upload');
  const [copied, setCopied] = useState(false);

  const features = [
    { icon: Zap,    title: "AI-Powered Analysis",    description: "Advanced algorithms analyze your CV for improvements",            color: "text-sky-500" },
    { icon: Shield, title: "ATS Optimized",           description: "Ensure your CV passes through applicant tracking systems",       color: "text-amber-500" },
    { icon: Star,   title: "Skill Gap Detection",     description: "Identify missing skills to close the gap with your target role", color: "text-primary" },
    { icon: Clock,  title: "Quick Results",           description: "Get detailed analysis and suggestions in minutes",               color: "text-green-500" },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setError(''); }
  };

  const analyzeCV = async () => {
    if (!file) { setError('Please upload a CV file (PDF or DOCX)'); return; }
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/cv/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      const d = response.data;
      setResults({
        original_score:   d.originalCvScore  ?? 0,
        optimized_score:  d.optimizedCvScore  ?? 0,
        optimized_cv:     d.optimizedCvText   ?? '',
        skill_gaps:       d.skillGaps         ?? [],
        improvements:     d.improvements      ?? [],
        ats_keywords:     d.atsKeywords        ?? [],
      });
      setActiveTab('results');
    } catch (err: any) {
      setError(err.response?.data?.message ?? err.message ?? 'Analysis failed. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!results?.optimized_cv) return;
    navigator.clipboard.writeText(results.optimized_cv);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    if (!results?.optimized_cv) return;
    const blob = new Blob([results.optimized_cv], { type: 'text/plain; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'enhanced_cv.txt';
    document.body.appendChild(a); a.click();
    URL.revokeObjectURL(url); document.body.removeChild(a);
  };

  const ScoreCircle = ({ score, label }: { score: number; label: string }) => {
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (score / 100) * circumference;
    const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#0ea5e9';
    return (
      <div className="flex flex-col items-center">
        <div className="relative w-32 h-32">
          <svg className="transform -rotate-90 w-32 h-32">
            <circle cx="64" cy="64" r="45" stroke="currentColor" strokeWidth="8" fill="none" className="text-border" />
            <circle cx="64" cy="64" r="45" stroke={color} strokeWidth="8" fill="none"
              strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
              className="transition-all duration-1000 ease-out" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          </div>
        </div>
        <p className="mt-2 text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }}>
              <Card className="backdrop-blur-sm h-full hover:shadow-lg transition-all duration-300 border-t-2 border-t-primary/30">
                <CardContent className="p-4 text-center">
                  <div className={`w-12 h-12 ${feature.color} bg-muted rounded-lg flex items-center justify-center mx-auto mb-3`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-border">
        {[
          { id: 'upload',  label: 'Upload CV',  icon: Upload },
          { id: 'results', label: 'Results',    icon: TrendingUp, disabled: !results },
        ].map(tab => (
          <button key={tab.id} onClick={() => !tab.disabled && setActiveTab(tab.id)}
            disabled={tab.disabled}
            className={`px-4 py-2 font-medium transition-all border-b-2 flex items-center gap-2 ${
              activeTab === tab.id && !tab.disabled
                ? 'border-primary text-primary'
                : tab.disabled
                  ? 'border-transparent text-muted-foreground cursor-not-allowed opacity-50'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}>
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Upload Tab */}
      {activeTab === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card className="border-t-2 border-t-primary rounded-2xl shadow-lg h-full hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Upload className="w-6 h-6 mr-3 text-primary" />
                    {t('dashboard.uploadCV')}
                  </div>
                  <Badge className="bg-primary text-primary-foreground">Recommended</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Upload your CV (PDF, DOCX)</label>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" id="file-upload" />
                  <label htmlFor="file-upload"
                    className="flex items-center justify-center w-full px-6 py-8 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                    <div className="text-center">
                      <FileText className="w-12 h-12 mx-auto mb-3 text-primary/60" />
                      {file ? (
                        <p className="text-sm text-foreground">
                          <CheckCircle className="w-4 h-4 inline text-green-500 mr-1" />
                          {file.name}
                        </p>
                      ) : (
                        <>
                          <p className="text-sm text-muted-foreground mb-1">Click to upload or drag and drop</p>
                          <p className="text-xs text-muted-foreground/60">PDF, DOCX (Max 10MB)</p>
                        </>
                      )}
                    </div>
                  </label>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-xl mt-4">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                <Button onClick={analyzeCV} disabled={loading} className="w-full mt-6 rounded-xl py-3 shadow-lg">
                  {loading ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing…</>
                  ) : (
                    <><Search className="w-4 h-4 mr-2" />{t('dashboard.analyzeNow')}</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card className="border-t-2 border-t-secondary rounded-2xl shadow-lg h-full hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center text-foreground">
                  <Search className="w-6 h-6 mr-3 text-secondary" />
                  {t('dashboard.aiAnalysis')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6 leading-relaxed">{t('dashboard.aiAnalysisDesc')}</p>
                <div className="space-y-4 mb-6">
                  {['Keyword Optimization', 'Formatting Score', 'ATS Compatibility'].map(label => (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-semibold text-muted-foreground/60">—</span>
                      </div>
                      <Progress value={0} className="h-2" />
                    </div>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>✓ AI-powered content analysis</p>
                  <p>✓ Skill gap identification</p>
                  <p>✓ ATS keyword optimization</p>
                  <p>✓ Improvement suggestions</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Results Tab */}
      {activeTab === 'results' && results && (
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="rounded-2xl p-8 border-0 bg-gradient-to-r from-primary/10 to-secondary/10">
              <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Performance Scores</h2>
              <div className="flex justify-around items-center">
                <ScoreCircle score={results.original_score}  label="Original CV" />
                <div className="text-4xl text-muted-foreground/40">→</div>
                <ScoreCircle score={results.optimized_score} label="Optimized CV" />
              </div>
              {results.optimized_score > results.original_score && (
                <div className="mt-6 text-center">
                  <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-4 py-2 rounded-full">
                    <TrendingUp className="w-5 h-5" />
                    <span className="font-semibold">+{results.optimized_score - results.original_score} points improvement</span>
                  </div>
                </div>
              )}
            </Card>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Optimized CV text */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <Card className="rounded-2xl border-t-2 border-t-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-6 h-6 text-primary" /> Optimized CV
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted rounded-xl p-6 border border-border max-h-96 overflow-y-auto">
                    <pre className="whitespace-pre-wrap font-sans text-sm text-foreground leading-relaxed">
                      {results.optimized_cv || 'No optimized text returned.'}
                    </pre>
                  </div>
                  <div className="mt-4 flex gap-3">
                    <Button onClick={copyToClipboard} variant="outline" className="flex-1">
                      {copied ? <><Check className="w-4 h-4 mr-2 text-green-500" />Copied!</> : <><Copy className="w-4 h-4 mr-2" />Copy Text</>}
                    </Button>
                    <Button onClick={downloadTxt} className="flex-1">
                      <FileText className="w-4 h-4 mr-2" />Download TXT
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Skill Gaps */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <Card className="rounded-2xl border-t-2 border-t-secondary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-secondary" /> Skills to Develop
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {results.skill_gaps.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No skill gaps identified.</p>
                  ) : (
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {results.skill_gaps.map((gap: any, index: number) => (
                        <div key={index} className="bg-muted/50 border border-border rounded-xl p-4">
                          <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                            <div className={`px-2 py-0.5 rounded text-xs font-bold ${
                              gap.priority === 'high'   ? 'bg-destructive/20 text-destructive' :
                              gap.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' :
                                                          'bg-primary/10 text-primary'
                            }`}>{gap.priority}</div>
                            {gap.skill}
                          </h3>
                          <p className="text-muted-foreground text-sm">{gap.suggestion}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ATS Keywords */}
                  {results.ats_keywords?.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-foreground mb-2">ATS Keywords</p>
                      <div className="flex flex-wrap gap-2">
                        {results.ats_keywords.map((kw: string, i: number) => (
                          <span key={i} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-center">
            <Button onClick={() => { setActiveTab('upload'); setResults(null); setFile(null); }} variant="outline" className="rounded-xl py-3 px-8">
              Analyze New CV
            </Button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
