export default function Footer() {
  return (
    <footer className="bg-[#0D0E12] border-t border-[rgba(240,239,233,0.10)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <span
              className="text-xl tracking-[0.2em] text-[#F0EFE9]"
              style={{ fontFamily: "var(--font-display-en)", fontWeight: 600 }}
            >
              INUS MUSIC
            </span>
            <p className="t7 mt-3 text-[rgba(240,239,233,0.80)]">
              이너스뮤직 | 웨딩 전문 브랜드
              <br />
              사회자를 비교하고, 직접 선택하실 수 있습니다.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="t8 caps text-[rgba(240,239,233,0.80)] uppercase mb-4">Quick Links</h4>
            <div className="space-y-0 md:space-y-2">
              {[
                { label: "메인", href: "#hero" },
                { label: "사회자 소개", href: "#mc" },
                { label: "추가 옵션", href: "#package" },
                { label: "후기", href: "#review" },
                { label: "견적 문의", href: "#package" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="b2 flex items-center min-h-[44px] md:min-h-0 text-[#F0EFE9] hover:text-[#5BBCB4] transition-colors"
                >
                  {link.label}
                </a>
              ))}
              {[
                { label: "예약 안내", href: "https://blog.naver.com/inusmusics/223023961320" },
                { label: "진행 이력", href: "https://blog.naver.com/inusmusics/221231802647" },
                { label: "주말 예식 일정", href: "/weekend-performance" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="b2 flex items-center min-h-[44px] md:min-h-0 text-[#F0EFE9] hover:text-[#5BBCB4] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="t8 caps text-[rgba(240,239,233,0.80)] uppercase mb-4">Contact</h4>
            <div className="t7 space-y-2 text-[rgba(240,239,233,0.80)]">
              <p>이메일: inusmusics@naver.com</p>
              <p>TEL: 02-423-2772</p>
              <a
                href="https://pf.kakao.com/_wxovaM/chat"
                target="_blank"
                rel="noopener noreferrer"
                className="tx-y inline-block mt-3 text-[#5BBCB4] hover:text-[#4da393] transition-colors"
              >
                카카오톡 상담 →
              </a>
              <div className="t7 mt-4 flex items-center gap-4">
                {[
                  { label: "HOME", href: "https://www.inusmusic.com/" },
                  { label: "INSTAGRAM", href: "https://www.instagram.com/inusmusic/" },
                  { label: "YOUTUBE", href: "https://www.youtube.com/channel/UC1zF6ZTCwMxzK9fEqI9ESLA" },
                ].map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tx text-[rgba(240,239,233,0.80)] hover:text-[#5BBCB4] transition-colors"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 사업자 정보 */}
        <div className="mt-10 pt-8 border-t border-[rgba(240,239,233,0.10)]">
          <div className="t7 text-[rgba(240,239,233,0.80)] space-y-1">
            <p>대표자: 신유진 | 사업자등록번호: 299-90-00178</p>
            <p>사무실 주소: 서울 광진구 자양로 165 4층</p>
            <p>TEL: 02-423-2772</p>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 pt-8 border-t border-[rgba(240,239,233,0.10)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="t7 text-[rgba(240,239,233,0.80)]">
            © 2015-2026 INUS MUSIC. All rights reserved.
          </p>
          <p className="t7 text-[rgba(240,239,233,0.80)]">
            Premium Wedding Host Brand
          </p>
        </div>
      </div>
    </footer>
  );
}
