export interface Ran {
  output: { stream: 'stdout' | 'stderr'; text: string }[];
  exit_code: number;
}

export interface CheckRequest {
  id: number;
  files: Record<string, string>;
}

export type RunReply =
  | { id: number; diagnostics: string; run: Ran | null; failure?: undefined }
  | { id: number; failure: string; diagnostics?: undefined };
