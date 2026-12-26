/**
 * 전체 순위 보기 모달 (항목 3)
 * 탭1: 이번달 실시간 전체 순위(9명) + 전일 대비 순위변동 화살표(항목4)
 * 탭2: 보이스 그랑프리(연간 누적) 랭킹
 * 탭3: 지난 달들의 확정 챔피언 아카이브(항목9)
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, TrendingUp, TrendingDown, Minus, Trophy, Crown, History } from "lucide-react";
import { CONTESTANTS, getContestant } from "./contestData";

interface RankingModalProps {
  monthHearts: Record<string, number>;
  monthLabel: string;
  rankChange?: Record<string, number | null>;
  onClose: () => void;
}

type Tab = "month" | "grandprix" | "archive";

function RankChangeBadge({ change }: { change: number | null | undefined }) {
  if (change === null || change === undefined || change === 0) {
    return (
      <span className="t7 flex items-center gap-0.5 text-[rgba(240,239,233,0.80)]">
        <Minus size={10} /> -
      </span>
    );
  }
  if (change > 0) {
    return (
      <span className="t8 flex items-center gap-0.5 text-[#5BBCB4]">
        <TrendingUp size={10} /> {change}
      </span>
    );
  }
  return (
    <span className="t8 flex items-center gap-0.5 text-[#ff7a8a]">
      <TrendingDown size={10} /> {Math.abs(change)}
    </span>
  );
}

export default function RankingModal({ monthHearts, monthLabel, rankChange, onClose }: RankingModalProps) {
  const [tab, setTab] = useState<Tab>("month");
  const [grandprix, setGrandprix] = useState<{ year: number; ranking: { name: string; hearts: number }[] } | null>(null);
  const [archive, setArchive] = useState<{ monthStamp: string; monthLabel: string; name: string; hearts: number }[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tab === "grandprix" && !grandprix) {
      setLoading(true);
      fetch("/api/grandprix")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => data && setGrandprix(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
    if (tab === "archive" && !archive) {
      setLoading(true);
      fetch("/api/champions")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => data && setArchive(data.archive))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab, grandprix, archive]);

  const monthRanking = CONTESTANTS.map((c) => ({ name: c.name, hearts: monthHearts[c.name] || 0 })).sort(
    (a, b) => b.hearts - a.hearts
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm px-0 sm:px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#16171C] border border-[rgba(240,239,233,0.10)] p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <p className="t7 text-[#F0EFE9]">VOV 전체 순위</p>
          <button type="button" onClick={onClose} aria-label="닫기" className="text-[rgba(240,239,233,0.80)] hover:text-[#F0EFE9]">
            <X size={18} />
          </button>
        </div>

        <div className="flex items-center gap-1.5 mb-4 bg-white/[0.04] rounded-full p-1">
          {[
            { key: "month" as Tab, label: `${monthLabel} 순위` },
            { key: "grandprix" as Tab, label: "연간 그랑프리" },
            { key: "archive" as Tab, label: "지난달 챔피언" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`t8 flex-1 py-2 rounded-full transition-colors ${
                tab === t.key ? "bg-[#5BBCB4] text-black text-[#0D0E12]" : "text-[#0D0E12] hover:text-[#0D0E12]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "month" && (
          <div className="space-y-1.5">
            {monthRanking.map((row, i) => {
              const data = getContestant(row.name);
              return (
                <div key={row.name} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.03]">
                  <span
                    className={`t8 w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${
                      i === 0 ? "bg-[#5BBCB4] text-black" : "bg-white/10 text-white/80"
                    }`}
                  >
                    {i + 1}
                  </span>
                  {data && (
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                      <img src={data.image} alt={row.name} className="w-full h-full object-cover object-top" />
                    </div>
                  )}
                  <span className="t7 flex-1 text-[#F0EFE9] truncate">{row.name}</span>
                  <RankChangeBadge change={rankChange?.[row.name]} />
                  <span className="t7 text-[rgba(240,239,233,0.80)] tabular-nums shrink-0 w-14 text-right">
                    {row.hearts.toLocaleString()}♥
                  </span>
                </div>
              );
            })}
            <p className="t7 text-[rgba(240,239,233,0.80)] text-center pt-2">전일 대비(자정 기준) 순위 변동입니다.</p>
          </div>
        )}

        {tab === "grandprix" && (
          <div className="space-y-1.5">
            {loading && !grandprix && <p className="t7 text-center text-[rgba(240,239,233,0.80)] py-8">불러오는 중...</p>}
            {grandprix && (
              <>
                <p className="t7 text-[rgba(240,239,233,0.80)] flex items-center gap-1 mb-2">
                  <Trophy size={11} className="text-[#C9A96E]" /> {grandprix.year}년 연간 누적 하트
                </p>
                {grandprix.ranking.map((row, i) => {
                  const data = getContestant(row.name);
                  return (
                    <div key={row.name} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.03]">
                      <span
                        className={`t8 w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${
                          i === 0 ? "bg-[#C9A96E] text-black" : "bg-white/10 text-white/80"
                        }`}
                      >
                        {i + 1}
                      </span>
                      {data && (
                        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                          <img src={data.image} alt={row.name} className="w-full h-full object-cover object-top" />
                        </div>
                      )}
                      <span className="t7 flex-1 text-[#F0EFE9] truncate">{row.name}</span>
                      <span className="t7 text-[rgba(240,239,233,0.80)] tabular-nums shrink-0">
                        {row.hearts.toLocaleString()}♥
                      </span>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {tab === "archive" && (
          <div className="space-y-1.5">
            {loading && !archive && <p className="t7 text-center text-[rgba(240,239,233,0.80)] py-8">불러오는 중...</p>}
            {archive && archive.length === 0 && (
              <p className="t7 text-center text-[rgba(240,239,233,0.80)] py-8">아직 확정된 지난 달 챔피언이 없어요.</p>
            )}
            {archive?.map((row) => (
              <div key={row.monthStamp} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03]">
                <Crown size={14} className="text-[#C9A96E] shrink-0" />
                <span className="t7 text-[rgba(240,239,233,0.80)] w-16 shrink-0">{row.monthLabel}</span>
                <span className="t7 flex-1 text-[#F0EFE9] truncate">{row.name}</span>
                <span className="t7 text-[rgba(240,239,233,0.80)] tabular-nums shrink-0">{row.hearts.toLocaleString()}♥</span>
              </div>
            ))}
            <p className="t7 text-[rgba(240,239,233,0.80)] text-center pt-2 flex items-center justify-center gap-1">
              <History size={10} /> 매월 확정된 VOTE ON VOICE 기록입니다.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
