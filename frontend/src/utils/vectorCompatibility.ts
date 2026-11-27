import { AXIS_IDS_V2, scorePairArraysV2, scoreVectorsPolusV2, type MatchScoringOptions } from './spatialMatcher';

export { AXIS_IDS_V2, scoreVectorsPolusV2, type MatchScoringOptions };

export function scorePairArrays(first: number[], second: number[], axisIds: readonly string[] = AXIS_IDS_V2): number {
  return scorePairArraysV2(first, second, axisIds);
}
