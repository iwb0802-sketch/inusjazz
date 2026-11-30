/**
 * 공개 사회자 프로필 명단 (사진·목소리·태그·등급 등 공개 정보만).
 * 서버(api/schedule.ts)와 /schedule 화면이 같은 명단을 쓰도록 한 곳에 둔다.
 * 예식·배정 정보는 이 파일에 두지 않는다.
 */
// 활동 사회자 명단
export const ALL_EMCEES = [
  "고명준","고승범","김민수","김한솔","길상우","김범태","김선혁",
  "민준호","이우영","장윤태","석재선","이도영","이도건","심비성",
  "김태우","최윤아","이상운","손진욱"
];

export type Tier = "SIGNATURE" | "PREMIUM" | "BEST" | "STANDARD";
export interface McProfile {
  name: string; tier: Tier; tierOrder: number;
  img: string; url: string; profilePath: string; desc: string; audio: string; styles: string[]; imgPos?: string;
}


export const MC_PROFILES: McProfile[] = [
  { name:"석재선",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-profile-3_33ff7a32.jpg",         url:"https://blog.naver.com/inusmusics/223822182933", profilePath:"/profile-jaesun.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-jaesun.mp3", styles:["품격형","아나운서형"] },
  { name:"이우영",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-lee-wooyoung-new_fa27e84d.webp", url:"https://blog.naver.com/inusmusics/220767962639", profilePath:"/profile-wooyoung.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-wooyoung.mp3", styles:["아나운서형","유쾌형"], imgPos:"50% 55%" },
  { name:"장윤태",  tier:"PREMIUM",  tierOrder:1, img:"/images/mc-yuntae2.jpg", url:"https://blog.naver.com/inusmusics/223246261228", profilePath:"/profile-yuntae.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-yuntae.mp3", styles:["품격형","감성형"] },
  { name:"최윤아",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-yuna.jpg",                       url:"https://blog.naver.com/inusmusics/224327229799", profilePath:"/profile-yuna.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-yoona.mp3", styles:["감성형","아나운서형"] },
  { name:"민준호",  tier:"PREMIUM",  tierOrder:1, img:"/images/mc-minjunho.webp", url:"https://blog.naver.com/inusmusics/223597460181", profilePath:"/profile-minjunho.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-minjunho.mp3", styles:["품격형","아나운서형"] },
  { name:"고명준",  tier:"PREMIUM",  tierOrder:1, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/cbMnodzCSYqHlMtn.webp", url:"https://m.blog.naver.com/inusmusics/224407344980", profilePath:"/profile-myeongjun.html", desc:"웨딩 전문 사회자", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/ZObjnFnQqOmaHGvg.mp3", styles:["유쾌형","감성형"], imgPos:"50% 15%" },
  { name:"고승범",  tier:"BEST",     tierOrder:2, img:"/images/mc-profile-4_a9e52880.jpg",         url:"https://blog.naver.com/inusmusics/223235771542", profilePath:"/profile-seungbeom.html", desc:"웨딩 사회 경력 5년+",  audio:"/audio/mc-seungbeom.mp3", styles:["품격형"], imgPos:"50% 5%" },
  { name:"김민수",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-profile-1_33531819.jpg",         url:"https://blog.naver.com/inusmusics/223996383838", profilePath:"/profile-minsu.html", desc:"웨딩 사회 경력 8년+",  audio:"/audio/mc-minsu.mp3", styles:["품격형","아나운서형"] },
  { name:"김선혁",  tier:"BEST",     tierOrder:2, img:"/images/host_sunhyuk_1ed704ab.jpg",         url:"https://blog.naver.com/inusmusics/221025505211", profilePath:"/profile-sunhyuk.html", desc:"웨딩 사회 경력 5년+",  audio:"/audio/mc-sunhyuk.mp3", styles:["아나운서형"] },
  { name: "김태우",  tier:"BEST",     tierOrder:2, img:"/images/mc-taewoo.webp", url:"https://m.blog.naver.com/inusmusics/224364756942", profilePath:"/profile-kimtaewoo.html", desc:"웨딩 사회 경력 5년+", audio:"/audio/mc-taewoo.mp3", styles:["유쾌형"] },
  { name:"이상운",  tier:"BEST",     tierOrder:2, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/wgoNWOqnhecIESbf.webp", url:"https://m.blog.naver.com/inusmusics/224413060093", profilePath:"/profile-sangwoon.html", desc:"웨딩 전문 사회자", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/kgSWJrpcDmugppgm.mp3", styles:["품격형","감성형"], imgPos:"50% 23%" },
  { name:"길상우",  tier:"BEST",     tierOrder:2, img:"/images/mc-gilsangwoo.jpg",                 url:"https://blog.naver.com/inusmusics/220802942529", profilePath:"/profile-gilsangwoo.html", desc:"웨딩 사회 경력 5년+",  audio:"/audio/mc-gilsangwoo.mp3", styles:["유쾌형"] },
  { name:"김한솔",  tier:"STANDARD", tierOrder:3, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/lJGBLeMCavGuGJBJ.png", url:"https://blog.naver.com/inusmusics/224393408893", profilePath:"/profile-kimhansol.html", desc:"웨딩 전문 사회자", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/SwWITRqBhTiSlunE.mp3", styles:["감성형","유쾌형"], imgPos:"50% 15%" },
  { name:"이도영",  tier:"PREMIUM", tierOrder:1, img:"/images/mc-profile-2_f194877b.jpg",         url:"https://blog.naver.com/inusmusics/223845891681", profilePath:"/profile-idoyoung.html", desc:"웨딩 사회 경력 8년+",  audio:"/audio/mc-idoyoung.mp3", styles:["감성형","아나운서형"] },
  { name:"김범태",  tier:"STANDARD", tierOrder:3, img:"/images/mc-beomtae.webp", url:"https://blog.naver.com/inusmusics/223192531041", profilePath:"/profile-kimbeomtae.html", desc:"웨딩 전문 사회자", audio:"/audio/mc-beomtae.mp3", styles:["감성형","유쾌형"], imgPos:"50% 20%" },
  { name:"심비성",  tier:"STANDARD", tierOrder:3, img:"/images/mc-simbisung.webp", url:"https://blog.naver.com/inusmusics/224198308789", profilePath:"/profile-simbiseong.html", desc:"웨딩 전문 사회자", audio:"/audio/mc-simbisung.mp3", styles:["아나운서형"], imgPos:"50% 20%" },
  { name:"이도건",  tier:"STANDARD", tierOrder:3, img:"/images/mc-idogeon.jpg", url:"https://blog.naver.com/inusmusics/224099418463", profilePath:"/profile-idogeon.html", desc:"웨딩 전문 사회자", audio:"/audio/mc-idogeon.mp3", styles:["아나운서형"] },
  { name:"손진욱",  tier:"BEST",     tierOrder:2, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/szGhyZuWuLcNjQKb.webp", url:"https://blog.naver.com/inusmusics/224418630247", profilePath:"/profile-sonjinwook.html", desc:"웨딩 사회 경력 5년+", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/cMMUGxQiWJMRRtWI.mp3", styles:["품격형","아나운서형"], imgPos:"50% 15%" },
];
export const MC_MAP: Record<string, McProfile> = {};
MC_PROFILES.forEach(p => { MC_MAP[p.name] = p; });
