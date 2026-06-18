import axios, { AxiosInstance } from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "/api/v1";

export const api: AxiosInstance = axios.create({ baseURL: API_BASE });

// Attach access token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Transparently refresh the access token on 401 once.
let refreshing = false;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !refreshing) {
      original._retry = true;
      const refresh = localStorage.getItem("refresh_token");
      if (refresh) {
        try {
          refreshing = true;
          const resp = await axios.post(`${API_BASE}/auth/refresh`, { refresh_token: refresh });
          localStorage.setItem("access_token", resp.data.access_token);
          localStorage.setItem("refresh_token", resp.data.refresh_token);
          original.headers.Authorization = `Bearer ${resp.data.access_token}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = "/login";
        } finally {
          refreshing = false;
        }
      }
    }
    return Promise.reject(error);
  }
);

// ----------------------------- Types ----------------------------- //
export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

export interface AnalysisJob {
  id: string;
  symbol: string;
  timeframe: string;
  indicators: string[];
  status: string;
  error?: string;
  created_at: string;
}

export interface TradeSetup {
  entry?: number;
  stop_loss?: number;
  target_1?: number;
  target_2?: number;
  risk_reward?: string;
}

export interface NewsItem {
  title: string;
  url: string;
  source: string;
  published_at: string;
}

export interface SnapshotInfo {
  price?: number;
  technical_summary?: string;
  indicators?: Record<string, unknown>;
  scraped_at?: string;
  support_levels?: number[];
  resistance_levels?: number[];
}

export interface ReportContent {
  executive_summary: string;
  technical_analysis: string;
  risk_analysis: string;
  ai_reasoning: string;
  why_bias?: string;
  key_drivers?: string[];
  sentiment_score?: number;
  sentiment_rationale?: string;
  news?: NewsItem[];
  snapshot?: SnapshotInfo;
  trade_setup: TradeSetup;
  support: number[];
  resistance: number[];
  trend: string;
  sentiment: string;
  candlestick_patterns: string[];
  confidence: number;
  analysis_as_of?: string;
  disclaimer: string;
}

export interface Report {
  id: string;
  job_id: string;
  symbol: string;
  timeframe: string;
  trend?: string;
  confidence?: number;
  summary?: string;
  content: ReportContent;
  pdf_path?: string;
  created_at: string;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  exchange: string;
  timeframe: string;
  note: string;
  created_at: string;
}

export interface Schedule {
  id: string;
  symbol: string;
  timeframe: string;
  indicators: string[];
  interval: string;
  is_active: boolean;
  last_run_at?: string;
  next_run_at?: string;
  created_at: string;
}

export interface DashboardSummary {
  total_jobs: number;
  completed_jobs: number;
  failed_jobs: number;
  total_reports: number;
  active_schedules: number;
  watchlist_count: number;
  recent_reports: Report[];
}

// ----------------------------- Endpoints ----------------------------- //
export const AuthAPI = {
  register: (email: string, password: string, full_name: string) =>
    api.post("/auth/register", { email, password, full_name }),
  login: (email: string, password: string) =>
    api.post("/auth/login/json", { email, password }),
  me: () => api.get<UserProfile>("/auth/me"),
  updateMe: (data: { full_name?: string; password?: string }) => api.patch("/auth/me", data),
  forgot: (email: string) => api.post("/auth/forgot-password", { email }),
  reset: (token: string, new_password: string) =>
    api.post("/auth/reset-password", { token, new_password }),
  setTvCreds: (tv_username: string, tv_password: string) =>
    api.put("/auth/me/tradingview-credentials", { tv_username, tv_password }),
};

export const TradingAPI = {
  runAnalysis: (symbol: string, timeframe: string, indicators: string[], asOf?: string) =>
    api.post<AnalysisJob>("/analysis/run", { symbol, timeframe, indicators, as_of: asOf }),
  history: () => api.get<AnalysisJob[]>("/analysis/history"),
  job: (id: string) => api.get<AnalysisJob>(`/analysis/${id}`),
  jobReport: (id: string) => api.get<Report>(`/analysis/${id}/report`),
  watchlist: () => api.get<WatchlistItem[]>("/watchlist"),
  addWatch: (symbol: string, timeframe: string) => api.post("/watchlist", { symbol, timeframe }),
  removeWatch: (id: string) => api.delete(`/watchlist/${id}`),
  schedules: () => api.get<Schedule[]>("/schedule"),
  createSchedule: (symbol: string, timeframe: string, indicators: string[], interval: string) =>
    api.post("/schedule", { symbol, timeframe, indicators, interval }),
  toggleSchedule: (id: string) => api.patch(`/schedule/${id}/toggle`),
  deleteSchedule: (id: string) => api.delete(`/schedule/${id}`),
  reports: (params?: Record<string, string | number>) => api.get<Report[]>("/reports", { params }),
  report: (id: string) => api.get<Report>(`/reports/${id}`),
  pdfUrl: (id: string) => `${API_BASE}/reports/${id}/pdf`,
  // Download the PDF as an authenticated blob (anchors can't send the Bearer token).
  downloadPdf: async (id: string, filename: string) => {
    const resp = await api.get(`/reports/${id}/pdf`, { responseType: "blob" });
    const url = URL.createObjectURL(resp.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
  snapshotUrl: (jobId: string) => `${API_BASE}/dashboard/snapshot/${jobId}/image`,
  snapshotBlobUrl: async (jobId: string): Promise<string> => {
    const resp = await api.get(`/dashboard/snapshot/${jobId}/image`, { responseType: "blob" });
    return URL.createObjectURL(resp.data);
  },
  summary: () => api.get<DashboardSummary>("/dashboard/summary"),
};
