import { getModel } from './providers/registry';

export function estimateTokens(text: string): number {
  // Rough estimation: ~4 chars per token for English
  return Math.ceil(text.length / 4);
}

export function estimateCost(
  providerId: string,
  modelId: string,
  inputTokens: number,
  outputTokens: number
): { inputCost: number; outputCost: number; totalCost: number } | null {
  const model = getModel(providerId, modelId);
  if (!model?.costPer1kInput || !model?.costPer1kOutput) return null;

  const inputCost = (inputTokens / 1000) * model.costPer1kInput;
  const outputCost = (outputTokens / 1000) * model.costPer1kOutput;

  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export function formatCost(cost: number): string {
  if (cost < 0.001) return `$${(cost * 100).toFixed(4)}¢`;
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(3)}`;
}
