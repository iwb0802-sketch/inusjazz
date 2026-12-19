/**
 * 이달의 VOTE ON VOICE 배너 - 저번달 확정 챔피언 + 이번달 실시간 순위
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Crown, TrendingUp, TrendingDown, Minus, ExternalLink, Play, ListOrdered, Clock } from "lucide-react";
import { getContestant, trackEvent } from "./contestData";
import ProfileModal from "./ProfileModal";
import VideoModal from "./VideoModal";
import RankingModal from "./RankingModal";
import { deadlineLabel } from "../../../../shared/contestMonth";

interface LastMonthChampion {
  name: string;
  hearts: number;
  monthLabel: string;
}

interface VoiceKingBannerProps {
  monthHearts: Record<string, number>;
  monthLabel: string;
  lastMonthChampion: LastMonthChampion | null;
  rankChange?: Record<string, number | null>;
  updatedAt?: string;
}

function RankArrow({ change }: { change: number | null | undefined }) {
  if (change === null || change === undefined || change === 0) {
    return <Minus size={10} className="text-[#8A8B93]" />;
  }
  if (change > 0) {
    return (
      <span className="flex items-center text-[#5BBCB4]">
        <TrendingUp size={10} />
      </span>
    );
  }
  return (
    <span className="flex items-center text-[#ff7a8a]">
      <TrendingDown size={10} />
    </span>
  );
}

function formatUpdatedAt(iso?: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Seoul" });
  } catch {
    return "";
  }
}

export default function VoiceKingBanner({ monthHearts, monthLabel, lastMonthChampion, rankChange, updatedAt }: VoiceKingBannerProps) {
  const [showProfile, setShowProfile] = useState(false);
  const [videoTarget, setVideoTarget] = useState<string | null>(null);
  const [showRankingModal, setShowRankingModal] = useState(false);
  const ranking = Object.entries(monthHearts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // 동점자는 공동 순위로 처리 (예: 1,1,3,4...)
  const rankNumbers: number[] = [];
  ranking.forEach(([, hearts], i) => {
    if (i === 0) {
      rankNumbers.push(1);
    } else {
      const prevHearts = ranking[i - 1][1];
      rankNumbers.push(hearts === prevHearts ? rankNumbers[i - 1] : i + 1);
    }
  });

  const leader = ranking[0];
  const lastChampion = lastMonthChampion ? getContestant(lastMonthChampion.name) : undefined;

  return (
    <div className="w-full max-w-3xl mx-auto grid sm:grid-cols-2 gap-3">
      {/* 지난달 확정 */}
      <div className="rounded-2xl border border-[rgba(240,239,233,0.10)] bg-black/30 px-5 py-4 flex items-center gap-4">
        {lastMonthChampion ? (
          <>
            <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 ring-2 ring-[rgba(240,239,233,0.10)]">
              {lastChampion && (
                <img src={lastChampion.image} alt={lastChampion.name} className="w-full h-full object-cover object-top" />
              )}
            </div>
            <div className="flex-1">
              <p className="t8 caps text-[#5BBCB4] uppercase">
                {lastMonthChampion.monthLabel} 확정 VOTE ON VOICE
              </p>
              <p className="flex items-center gap-1.5 mt-1">
                <Crown size={18} className="text-[#C9A96E]" />
                <span className="t3 en text-[#F0EFE9]">
                  {lastMonthChampion.name}
                </span>
              </p>
              <p className="t7 text-[#C9A96E] mt-1">
                누적 <span className="font-semibold">{lastMonthChampion.hearts.toLocaleString()}</span> 하트
              </p>
            </div>
            {lastChampion && (
              <button
                type="button"
                onClick={() => setShowProfile(true)}
                className="t8 flex items-center gap-1 text-[#5BBCB4]/80 border border-[rgba(240,239,233,0.10)] rounded-full px-2.5 py-1.5 hover:bg-[#5BBCB4]/10 hover:text-[#5BBCB4] transition-colors shrink-0"
              >
                <ExternalLink size={11} /> 프로필 보기
              </button>
            )}
          </>
        ) : (
          <p className="t7 text-[rgba(240,239,233,0.70)]">지난달 VOTE ON VOICE 집계 중입니다.</p>
        )}
      </div>
      {showProfile && lastChampion && (
        <ProfileModal url={lastChampion.profileUrl} onClose={() => setShowProfile(false)} />
      )}
      {videoTarget && getContestant(videoTarget)?.videoId && (
        <VideoModal
          videoId={getContestant(videoTarget)!.videoId}
          name={videoTarget}
          onClose={() => setVideoTarget(null)}
        />
      )}

      {/* 이번달 실시간 */}
      <div className="rounded-2xl border border-[rgba(240,239,233,0.10)] bg-black/30 px-5 py-4">
        <div className="flex items-center justify-between mb-1.5 gap-2">
          <p className="t8 caps flex items-center gap-1.5 text-[#5BBCB4]/80 uppercase">
            <TrendingUp size={12} />
            {monthLabel} 월간 실시간 순위
          </p>
          <button
            type="button"
            onClick={() => {
              trackEvent("full_ranking_view");
              setShowRankingModal(true);
            }}
            className="t8 flex items-center gap-1 text-[rgba(240,239,233,0.70)] border border-[rgba(240,239,233,0.10)] rounded-full px-2.5 py-1 hover:text-[#F0EFE9] hover:border-white/35 transition-colors shrink-0"
          >
            <ListOrdered size={11} /> 전체 순위
          </button>
        </div>
        <p className="t7 flex items-center gap-1 text-[rgba(240,239,233,0.70)] mb-2.5">
          <Clock size={10} />
          {updatedAt ? `${formatUpdatedAt(updatedAt)} 기준 업데이트` : "실시간 업데이트"} · {deadlineLabel()}
        </p>
        {ranking.length === 0 ? (
          <p className="t7 text-[rgba(240,239,233,0.70)]">아직 하트가 없어요. 지금 투표에 참여해 보세요!</p>
        ) : (
          <div className="space-y-1.5">
            {ranking.map(([name, hearts], i) => {
              const rank = rankNumbers[i];
              const isTied = ranking.filter((_, j) => rankNumbers[j] === rank).length > 1;
              const contestant = getContestant(name);
              return (
              <motion.div
                key={name}
                layout
                className="t7 flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 text-[#F0EFE9] min-w-0">
                  <span
                    className={`t8 w-5 h-5 flex items-center justify-center rounded-full shrink-0 ${
                      rank === 1 ? "bg-[#5BB5A2] text-black" : "bg-white/10 text-white/65"
                    }`}
                  >
                    {rank}
                  </span>
                  <span className="truncate">{name}</span>
                  {rank === 1 && (
                    <span className="t7 text-[#5BBCB4] shrink-0">{isTied ? "공동 1위" : "현재 1위"}</span>
                  )}
                  {rank !== 1 && isTied && (
                    <span className="t7 text-[rgba(240,239,233,0.70)] shrink-0">공동 {rank}위</span>
                  )}
                  <RankArrow change={rankChange?.[name]} />
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  <motion.span
                    key={hearts}
                    initial={{ scale: 1.3, color: "#5BBCB4" }}
                    animate={{ scale: 1, color: "#ffffffcc" }}
                    className="tabular-nums font-medium"
                  >
                    {hearts.toLocaleString()}♥
                  </motion.span>
                  {contestant?.videoId && (
                    <button
                      type="button"
                      onClick={() => setVideoTarget(name)}
                      aria-label={`${name} 사회자 영상 재생`}
                      className="w-6 h-6 flex items-center justify-center rounded-full bg-[#5BBCB4]/15 text-[#5BBCB4] hover:bg-[#5BBCB4]/15 transition-colors"
                    >
                      <Play size={11} fill="currentColor" />
                    </button>
                  )}
                </span>
              </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {showRankingModal && (
        <RankingModal
          monthHearts={monthHearts}
          monthLabel={monthLabel}
          rankChange={rankChange}
          onClose={() => setShowRankingModal(false)}
        />
      )}
    </div>
  );
}
