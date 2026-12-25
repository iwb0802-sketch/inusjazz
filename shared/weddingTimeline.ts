// 고객 전용 응답에 허용되는 정보만 정의합니다. 내부 메모·금액·연락처는 포함하지 않습니다.
export type WeddingReservation = {
  date: string;
  contractDate?: string;
  time: string;
  venue: string;
  arrangement: string;
  groomName: string;
  brideName: string;
  hasEmcee: boolean;
  companyEmceeChecked: boolean;
  companyFinalCallDone: boolean;
};

export type WeddingStep = {
  id: string;
  title: string;
  description: string;
  status: "done" | "scheduled" | "needs-check" | "pending" | "elapsed";
  note?: string;
  dateLabel?: string;
  next?: boolean;
};

const DAY = 86400000;
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function parseWeddingDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? parsed : null;
}

export function koreanToday(now = new Date()): string {
  return new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10);
}

export function shortWeddingDate(date: Date): string {
  return `${String(date.getUTCMonth() + 1).padStart(2, "0")}.${String(date.getUTCDate()).padStart(2, "0")} (${DAYS[date.getUTCDay()]})`;
}

export function longWeddingDate(value: string): string {
  const d = parseWeddingDate(value);
  return d ? `${d.getUTCFullYear()}. ${String(d.getUTCMonth() + 1).padStart(2, "0")}. ${String(d.getUTCDate()).padStart(2, "0")} (${DAYS[d.getUTCDay()]})` : value;
}

export function buildWeddingTimeline(reservation: WeddingReservation, todayText: string): WeddingStep[] {
  const wedding = parseWeddingDate(reservation.date);
  const today = parseWeddingDate(todayText);
  if (!wedding || !today) throw new Error("예식 날짜를 확인할 수 없습니다.");
  const weekday = wedding.getUTCDay();
  const monday = new Date(wedding.getTime() - ((weekday + 6) % 7) * DAY);
  const companyTuesday = new Date(monday.getTime() + DAY);
  // 월요일 예식에는 예식 이후 화요일을 연락 예정일로 표시하지 않습니다.
  const companyDay = companyTuesday <= wedding ? companyTuesday : null;
  const companyOverdue = companyDay !== null && today > companyDay;
  const steps: WeddingStep[] = [{
    id: "reservation", title: "계약 및 예약 등록", status: "done",
    description: "회사에 등록된 예식 정보와 계약 편성을 확인하세요.",
  }];
  if (reservation.hasEmcee) {
    // 기존 DB의 계약 등록일 기준이며, 관리자 사회확인 체크 상태와는 별개입니다.
    const contractDay = parseWeddingDate(reservation.contractDate || "");
    const materialDay = contractDay ? new Date(contractDay.getTime() + 3 * DAY) : null;
    const materialSent = materialDay !== null && today >= materialDay;
    steps.push({
      id: "company-emcee", title: materialSent ? "사회자료 발송" : "사회자료 발송예정",
      status: materialSent ? "done" : materialDay ? "scheduled" : "pending",
      dateLabel: materialDay ? `${shortWeddingDate(materialDay)} · 계약 후 3일` : "계약 등록일 확인 후 안내",
      description: materialSent
        ? "계약 후 3일이 지나 사회자료 발송으로 표시됩니다."
        : "계약 후 3일이 지나면 사회자료 발송으로 표시됩니다.",
      note: materialSent ? "혹시 자료를 못받으셨다면 연락주세요." : undefined,
    });
  }
  steps.push({
    id: "company-call", title: "회사에서 연락드려요",
    dateLabel: reservation.companyFinalCallDone ? undefined
      : companyDay ? `${shortWeddingDate(companyDay)} · 예식주 화요일`
      : "월요일 예식 · 연락 일정 별도 안내",
    status: reservation.companyFinalCallDone ? "done" : !companyDay ? "pending" : companyOverdue ? "needs-check" : "scheduled",
    description: reservation.companyFinalCallDone
      ? "회사 측 최종 안내전화가 완료되었습니다."
      : !companyDay ? "예식 전 회사 연락 일정은 별도로 안내드립니다."
      : companyOverdue ? "예정일이 지났으며 완료 확인 전입니다. 연락을 받지 못하셨다면 회사에 문의해주세요."
      : "예식주 화요일에 연락드려 예식 진행과 준비사항을 함께 확인합니다.",
  });
  if (reservation.hasEmcee) {
    // 월~목 예식은 해당 주 수·목이 예식 이후일 수 있어, 날짜를 임의로 지정하지 않습니다.
    const weekendOrFriday = weekday === 0 || weekday >= 5;
    if (weekendOrFriday) {
      const wednesday = new Date(monday.getTime() + 2 * DAY);
      const thursday = new Date(monday.getTime() + 3 * DAY);
      const friday = new Date(monday.getTime() + 4 * DAY);
      const callDone = today >= friday;
      steps.push({
        id: "emcee-call", title: callDone ? "사회자 통화 완료" : "사회자가 연락드려요",
        dateLabel: `${shortWeddingDate(wednesday)} ~ ${shortWeddingDate(thursday)}`,
        status: callDone ? "done" : "scheduled",
        description: callDone
          ? "예식주 금요일부터 통화 완료로 표시됩니다."
          : "예식주 수·목요일에 사회자가 직접 연락드립니다.",
        note: callDone ? "혹시 아직 연락이 없었다면 회사에 문의해주세요." : undefined,
      });
    } else steps.push({
      id: "emcee-call", title: "사회자가 연락드려요", status: "pending",
      dateLabel: "평일 예식 · 연락 일정 별도 안내",
      description: "예식 전 사회자 연락 일정은 회사에서 별도로 안내드립니다.",
    });
  }
  steps.push({
    id: "wedding", title: "드디어, 예식 당일", dateLabel: shortWeddingDate(wedding),
    status: today > wedding ? "elapsed" : "scheduled",
    description: today > wedding ? "예식 예정일이 지났습니다. 실제 진행 완료 여부를 뜻하는 표시는 아닙니다."
      : "약속된 일정에 맞춰 함께하겠습니다.",
  });
  // 사회자 통화는 예식주 금요일 완료 표시 규칙을 적용하며, 예식 당일의 실제 완료는 추정하지 않습니다.
  const next = steps.find(step => step.id === "company-call" && step.status !== "done")
    || steps.find(step => step.id === "emcee-call" && step.status !== "done")
    || steps.find(step => step.id === "wedding" && step.status !== "elapsed");
  if (next && today <= wedding) next.next = true;
  return steps;
}
