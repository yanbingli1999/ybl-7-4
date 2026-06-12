import { useState } from 'react';
import { History, Play, Trash2, Check, ChevronDown, ChevronRight, FileText, Briefcase, Target, Crosshair } from 'lucide-react';
import type { SimulationResult } from '../../shared/types.js';
import { formatNumber, formatPercentage } from '../../shared/monteCarlo.js';

interface Props {
  simulations: SimulationResult[];
  currentId: string | null;
  onSelect: (sim: SimulationResult) => void;
  onDelete: (id: string) => void;
}

export default function SimulationHistory({ simulations, currentId, onSelect, onDelete }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <History className="w-5 h-5 text-monte-accent" />
        历史运行
        <span className="badge bg-monte-accent/20 text-monte-accent border border-monte-accent/30 ml-1">
          {simulations.length}
        </span>
      </h3>

      {simulations.length === 0 ? (
        <div className="text-center py-8 text-monte-muted text-sm">
          暂无历史记录，运行模拟后将自动保存
        </div>
      ) : (
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {simulations.map((sim, idx) => {
            const isActive = sim.id === currentId;
            const isLoss = sim.lossProbability > 0.3;
            const isExpanded = expandedId === sim.id;
            const hasAssumptions = sim.assumptions && (
              sim.assumptions.businessBackground ||
              sim.assumptions.scope ||
              sim.assumptions.decisionPurpose
            );
            return (
              <div
                key={sim.id}
                className={`rounded-xl border transition-all ${
                  isActive
                    ? 'bg-monte-accent/10 border-monte-accent/50 shadow-glow'
                    : 'bg-monte-bg/50 border-monte-border/50 hover:border-monte-accent/30 hover:bg-monte-bg'
                }`}
              >
                <div
                  onClick={() => onSelect(sim)}
                  className="p-3 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {hasAssumptions && (
                          <button
                            onClick={(e) => toggleExpand(e, sim.id)}
                            className="p-0.5 rounded text-monte-muted hover:text-monte-accent hover:bg-monte-accent/10 transition-colors flex-shrink-0"
                            title={isExpanded ? '收起假设说明' : '展开假设说明'}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        {!hasAssumptions && <div className="w-3.5 h-3.5 flex-shrink-0" />}
                        {isActive && <Check className="w-3.5 h-3.5 text-monte-accent flex-shrink-0" />}
                        <span className={`text-sm font-medium truncate ${isActive ? 'text-monte-accent' : 'text-white'}`}>
                          #{simulations.length - idx} {sim.runName}
                        </span>
                      </div>
                      <div className="text-xs text-monte-muted mb-2 flex items-center gap-3 flex-wrap">
                        <span>{new Date(sim.timestamp).toLocaleString('zh-CN')}</span>
                        <span className="font-mono">{formatNumber(sim.iterations, 0)} 次</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[11px]">
                        <div className="p-1.5 rounded-md bg-monte-card/60">
                          <span className="text-monte-muted">均值</span>
                          <span className={`ml-1 font-mono font-semibold ${sim.mean >= 0 ? 'text-monte-safe' : 'text-monte-danger'}`}>
                            {formatNumber(sim.mean, 0)}
                          </span>
                        </div>
                        <div className="p-1.5 rounded-md bg-monte-card/60">
                          <span className="text-monte-muted">P50</span>
                          <span className="ml-1 font-mono font-semibold text-monte-accent">
                            {formatNumber(sim.percentiles.p50, 0)}
                          </span>
                        </div>
                        <div className="p-1.5 rounded-md bg-monte-card/60">
                          <span className="text-monte-muted">亏损</span>
                          <span className={`ml-1 font-mono font-semibold ${isLoss ? 'text-monte-danger' : 'text-monte-safe'}`}>
                            {formatPercentage(sim.lossProbability, 0)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 flex-shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); onSelect(sim); }}
                        className={`p-1.5 rounded-md transition-colors ${
                          isActive
                            ? 'bg-monte-accent/20 text-monte-accent'
                            : 'text-monte-muted hover:text-monte-accent hover:bg-monte-accent/10'
                        }`}
                        title="查看结果"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(sim.id); }}
                        className="p-1.5 rounded-md text-monte-muted hover:text-monte-danger hover:bg-monte-danger/10 transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded && hasAssumptions && (
                  <div className="px-3 pb-3 pt-1 border-t border-monte-border/40">
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs text-monte-muted">
                        <FileText className="w-3 h-3" />
                        假设说明
                      </div>
                      <div className="space-y-2">
                        {sim.assumptions?.businessBackground && (
                          <div className="p-2 rounded-lg bg-monte-card/40 border border-monte-border/40">
                            <div className="text-[10px] text-monte-muted mb-1 flex items-center gap-1">
                              <Briefcase className="w-2.5 h-2.5" />
                              业务背景
                            </div>
                            <div className="text-xs text-white whitespace-pre-wrap">
                              {sim.assumptions.businessBackground}
                            </div>
                          </div>
                        )}
                        {sim.assumptions?.scope && (
                          <div className="p-2 rounded-lg bg-monte-card/40 border border-monte-border/40">
                            <div className="text-[10px] text-monte-muted mb-1 flex items-center gap-1">
                              <Target className="w-2.5 h-2.5" />
                              适用范围
                            </div>
                            <div className="text-xs text-white whitespace-pre-wrap">
                              {sim.assumptions.scope}
                            </div>
                          </div>
                        )}
                        {sim.assumptions?.decisionPurpose && (
                          <div className="p-2 rounded-lg bg-monte-card/40 border border-monte-border/40">
                            <div className="text-[10px] text-monte-muted mb-1 flex items-center gap-1">
                              <Crosshair className="w-2.5 h-2.5" />
                              决策目的
                            </div>
                            <div className="text-xs text-white whitespace-pre-wrap">
                              {sim.assumptions.decisionPurpose}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
