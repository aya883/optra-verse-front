import type { FootprintScanRequest, FootprintScanResponse } from '@/models/JobMatcher';
import api from '../apiClients';

// Stores the analysisId from the last CV analysis so matchCVToJobs can use it
let lastAnalysisId: number | null = null;

// Transform backend CvAnalysisResponseDto → frontend CVAnalysis shape
const transformCVAnalysis = (data: any) => ({
  success: true,
  analysisId: data.analysisId,
  overall_match_score: data.matchScore ?? data.originalCvScore ?? 0,
  ats_score: data.originalCvScore ?? 0,
  optimized_score: data.optimizedCvScore ?? 0,
  matched_skills: data.atsKeywords ?? [],
  missing_skills: (data.skillGaps ?? []).map((g: any) => g.skill),
  strengths: data.improvements ?? [],
  weaknesses: [],
  suggestions: (data.skillGaps ?? []).map((g: any) => g.suggestion),
  skill_gaps: data.skillGaps ?? [],
  overall_feedback: data.optimizedCvText ?? '',
  optimized_cv: data.optimizedCvText ?? '',
  recommendation: data.optimizedCvScore
    ? `Optimized score: ${data.optimizedCvScore}`
    : '',
  original_score: data.originalCvScore ?? 0,
  optimized_score_val: data.optimizedCvScore ?? 0,
  timestamp: data.analyzedAt ?? new Date().toISOString(),
  originalFileName: data.originalFileName,
});

// Transform backend FootprintResponseDto → frontend FootprintScanResponse shape
const transformFootprint = (data: any): FootprintScanResponse => ({
  success: true,
  overall_footprint_score: data.overall_score ?? 0,
  results: {
    github: data.github
      ? {
          username: data.github.username,
          public_repos: data.github.public_repos ?? 0,
          followers: data.github.followers ?? 0,
          following: data.github.following ?? 0,
          total_stars: data.github.stars_received ?? 0,
          top_languages: data.github.top_languages ?? [],
          profile_url: `https://github.com/${data.github.username}`,
          activity_score: data.github.github_score ?? 0,
        }
      : undefined,
    stackoverflow: data.stackoverflow
      ? {
          user_id: data.stackoverflow.user_id,
          reputation: data.stackoverflow.reputation ?? 0,
          gold_badges: data.stackoverflow.badge_counts?.gold ?? 0,
          silver_badges: data.stackoverflow.badge_counts?.silver ?? 0,
          bronze_badges: data.stackoverflow.badge_counts?.bronze ?? 0,
          profile_url: `https://stackoverflow.com/users/${data.stackoverflow.user_id}`,
        }
      : undefined,
  },
  scanned_at: new Date().toISOString(),
});

// Transform backend JobMatchDto → frontend JobMatch shape
const transformJobMatch = (data: any) => ({
  id: String(data.matchId),
  title: data.job?.title ?? '',
  company: data.job?.company ?? '',
  location: data.job?.location ?? '',
  salary_min: 0,
  salary_max: 0,
  match_score: data.similarityPercent ?? Math.round((data.similarityScore ?? 0) * 100),
  skills_match: [],
  description: data.job?.description ?? '',
  url: data.job?.url ?? '',
  source: data.job?.source ?? '',
  posted_date: data.job?.postedAt ?? '',
  is_remote: false,
});

// Transform backend Job → frontend LiveJob shape
const transformLiveJob = (data: any) => ({
  id: String(data.id),
  title: data.title ?? '',
  company: data.company ?? '',
  location: data.location ?? '',
  description: data.description ?? '',
  url: data.url ?? '',
  source: data.source ?? '',
  posted_date: data.postedAt ?? '',
});

export const analyzeCV = async (formData: FormData): Promise<any> => {
  const response = await api.post('/cv/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  const transformed = transformCVAnalysis(response.data);
  lastAnalysisId = response.data.analysisId;
  return transformed;
};

export const matchCVToJobs = async (file: File, _options: any = {}): Promise<any> => {
  if (!lastAnalysisId) {
    const fd = new FormData();
    fd.append('file', file);
    await analyzeCV(fd);
  }
  const formData = new FormData();
  formData.append('file', file);
  formData.append('analysisId', String(lastAnalysisId));
  const response = await api.post('/matching/match', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  return (response.data ?? []).map(transformJobMatch);
};

export const searchLiveJobs = async (request: {
  keywords: string;
  location?: string;
  max_results?: number;
}): Promise<any> => {
  const params = new URLSearchParams({
    keywords: request.keywords,
    location: request.location ?? 'Tunisia',
    maxPerSource: String(request.max_results ?? 10),
  });
  const response = await api.post(`/scraping/scrape?${params.toString()}`, null, {
    timeout: 60000,
  });
  return { jobs: (response.data ?? []).map(transformLiveJob) };
};

export const scanDigitalFootprint = async (
  request: FootprintScanRequest
): Promise<FootprintScanResponse> => {
  const body: any = {};
  if (request.github_username) body.githubUsername = request.github_username;
  if (request.stackoverflow_id) body.stackoverflowUserId = request.stackoverflow_id;

  const response = await api.post('/footprint/scan', body, { timeout: 30000 });
  return transformFootprint(response.data);
};

export const generateCareerInsights = async (_file: File): Promise<any> => {
  return {
    success: false,
    _placeholder: true,
    insights: {
      career_summary: '',
      market_competitiveness: '',
      salary_insights: { range: '', factors: [] },
      growth_opportunities: [],
      recommended_actions: [],
      industry_trends: [],
      skill_gaps: [],
    },
    generated_at: new Date().toISOString(),
  };
};

// Legacy exports kept for compatibility
export const getHealthStatus = async (): Promise<any> => ({ status: 'ok' });
export const extractSkills = async (_file: File) => ({ skills: [], total_skills: 0 });
export const batchAnalyze = async () => ({});
