/**
 * Which pre-registered nowcast/forecast evaluations (data/local/validation/forecasts.json) stand
 * behind each Models & validation entry, and the one status the entry's badge shows. Pure.
 */
import type { ValidationStatus } from '../data/modelRegister';

export const REGISTER_FORECAST_IDS: Record<string, string[]> = {
  gdp_nowcast: ['gdp_nowcast'],
  app_forecasts: ['cpi_nowcast', 'gdp_forecast', 'cpi_forecast', 'policy_rate_forecast', 'debt_forecast'],
  debt_fan: ['debt_fan_coverage', 'debt_fan_imf_errors'],
  fx_vol_garch: ['fx_vol_garch'],
  penalized_nowcast: ['gdp_nowcast_ridge', 'gdp_nowcast_lasso'],
  arma_forecasts: ['gdp_forecast_arma', 'cpi_forecast_arma'],
  dfm_nowcast: ['gdp_nowcast_dfm'],
  forest_nowcast: ['gdp_nowcast_forest'],
  gap_model_estimated: ['cpi_gap_model'],
  quantile_bands: ['gdp_forecast_quantile'],
  realtime_forecasts: ['gdp_forecast_realtime', 'cpi_forecast_realtime', 'gdp_weo_realtime', 'cpi_weo_realtime', 'gdp_weo_vs_imf', 'cpi_weo_vs_imf', 'cpi_weo_log_vs_imf', 'gdp_weo_pooled_vs_imf', 'cpi_weo_pooled_vs_imf', 'gdp_forecast_realtime_oecd', 'cpi_forecast_realtime_oecd'],
  imf_based_forecasts: ['gdp_imf_adjusted', 'cpi_imf_adjusted', 'gdp_imf_combined', 'cpi_imf_combined', 'gdp_year_nowcast_vs_imf', 'gdp_imf_adjusted_combined', 'cpi_imf_adjusted_combined', 'gdp_imf_nowcast_adjusted'],
  // Currency factor tests (docs/validation/signals/, npm run signals:evaluate) use the same verdict shape.
  fx_carry: ['fx_carry'],
  fx_value: ['fx_value'],
  fx_momentum: ['fx_momentum'],
};

export interface ForecastVerdict {
  id: string;
  status: 'passed' | 'failed' | 'too_few_cases';
  verdict: string;
  specVersion: number;
  specHash: string;
  ranAt: string;
  /** Currency factor tests: how the strategy lost when it lost (src/utils/fxFactors.ts crashSentence). */
  crash?: string;
  /** Forecast evaluations: per-horizon scores, read for the "also reported" line. */
  horizons?: Array<{ h: number; alsoAgainst?: Array<{ benchmark: string; relRmse: number; cases?: number }>; distribution?: { crps: number; crpsRatio: number; intervalScore90: number; pinball: number } | null }>;
}

const OTHER_BENCH: Record<string, string> = { naive: 'last value', mean: 'historical mean', drift: 'random walk with drift', seasonal_naive: 'seasonal naive', imf: "the IMF's projection in the same edition", equal: 'the equal-weight average of the same parts', ar: "the plain AR on the country's own years", nowcast: 'the plain nowcast of the year' };

/**
 * One plain line of what the evaluation also reports beside its verdict (never part of it): the
 * relative RMSE against the other simple benchmarks and how good the model's band is (CRPS ratio:
 * below 1 means the band beats the benchmark's single number). Empty for older result files.
 */
export function alsoReported(v: ForecastVerdict): string {
  const parts: string[] = [];
  for (const h of v.horizons || []) {
    const bits: string[] = [];
    const also = (h.alsoAgainst || []).map((a) => `${OTHER_BENCH[a.benchmark] || a.benchmark} ${a.relRmse}${a.cases ? ` (${a.cases} cases)` : ''}`);
    if (also.length) bits.push(`relative RMSE against ${also.join(', ')}`);
    if (h.distribution) bits.push(`band CRPS ratio ${h.distribution.crpsRatio}, 90% interval score ${h.distribution.intervalScore90}`);
    if (bits.length) parts.push(`${h.h} ahead: ${bits.join('; ')}`);
  }
  return parts.length ? `Also reported (not part of the verdict): ${parts.join('. ')}.` : '';
}

/** Passed only when every evaluation behind the entry passed; failed when any failed; else none. */
export function forecastRegisterStatus(entryId: string, results: Record<string, ForecastVerdict> | undefined): ValidationStatus | undefined {
  const ids = REGISTER_FORECAST_IDS[entryId];
  if (!ids || !results) return undefined;
  const got = ids.map((id) => results[id]).filter((r): r is ForecastVerdict => Boolean(r));
  if (!got.length) return undefined;
  if (got.some((r) => r.status === 'failed')) return 'failed';
  if (got.length === ids.length && got.every((r) => r.status === 'passed')) return 'passed';
  return got.some((r) => r.status === 'too_few_cases') ? 'too_few_cases' : undefined;
}

export function forecastVerdicts(entryId: string, results: Record<string, ForecastVerdict> | undefined): ForecastVerdict[] {
  return (REGISTER_FORECAST_IDS[entryId] || []).map((id) => results?.[id]).filter((r): r is ForecastVerdict => Boolean(r));
}

/** The n series with the highest relative RMSE (model against benchmark), worst first. */
export function worstSeries<T extends { where: string; relRmse: number }>(bySeries: T[], n: number): T[] {
  return bySeries.slice().sort((a, b) => b.relRmse - a.relRmse).slice(0, n);
}
