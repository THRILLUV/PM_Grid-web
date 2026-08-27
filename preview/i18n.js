window.PG_ROLES = [{"id": "account", "ko": "회원 및 유입", "en": "Account & Acquisition"}, {"id": "ai", "ko": "AI 코어 경험", "en": "AI Experience & Prompt"}, {"id": "billing", "ko": "과금 및 수익화", "en": "Billing & Monetization"}, {"id": "ops", "ko": "운영 및 백오피스", "en": "Admin & Operation"}, {"id": "growth", "ko": "그로스 및 마케팅", "en": "Growth & Data"}];
window.PG_I18N = {
  "ko": {
    "nav.login": "로그인",
    "nav.start": "시작하기",
    "nav.boards": "보드",
    "nav.terms": "약관",
    "nav.privacy": "개인정보",
    "nav.github": "깃허브",
    "hero.title1": "템플릿 고민?",
    "hero.title2": "ㄴㄴ!",
    "hero.sub": "플로우, 스토리보드, IA. 여기서 그리고 피그마로.",
    "tile.flow": "서비스 플로우",
    "tile.flow.d": "노드로 그림",
    "tile.story": "유저 스토리보드",
    "tile.story.d": "컷으로 적음",
    "tile.ia": "정보구조도",
    "tile.ia.d": "시트 → 엑셀",
    "tile.screen": "화면설계서",
    "tile.screen.d": "뼈대 → SVG",
    "login.title": "로그인",
    "login.sub": "Google 계정 하나면 됩니다.",
    "login.google": "Google로 계속",
    "login.age": "만 14세 이상입니다",
    "login.terms": "이용약관 동의",
    "login.privacy": "개인정보 동의",
    "login.back": "돌아가기",
    "signup.title": "프로필",
    "signup.sub": "닉네임이랑 역할만 정하면 됩니다.",
    "signup.nick": "닉네임",
    "signup.nick.ph": "어떻게 부를까요",
    "signup.role": "역할",
    "signup.enter": "들어가기",
    "signup.needNick": "닉네임을 적어주세요.",
    "signup.needRole": "역할을 고르세요.",
    "app.title": "보드",
    "app.personal": "개인",
    "app.myBoard": "내 보드",
    "app.open": "에디터 열기",
    "app.team": "팀",
    "app.teamCode": "팀 코드",
    "app.none": "아직 없음",
    "acct.title": "계정",
    "acct.email": "이메일",
    "acct.method": "로그인",
    "acct.save": "저장",
    "acct.saved": "저장됨",
    "acct.out": "로그아웃",
    "acct.del": "탈퇴",
    "acct.delQ": "계정을 삭제할까요? 보드는 같이 지워집니다.",
    "terms.title": "이용약관",
    "terms.p1": "PM Grid는 기획 산출물을 그리고 내보내는 서비스입니다. 계정은 Google 로그인으로만 만듭니다.",
    "terms.p2": "이용자는 자신의 보드 내용에 대한 책임을 집니다. 팀 코드가 있는 보드는 코드를 아는 구성원이 함께 저장할 수 있습니다.",
    "privacy.title": "개인정보 수집·이용",
    "privacy.p1": "필수 수집: Google 이름, 이메일, 보드 JSON, 저장 시각과 저장한 계정.",
    "privacy.p2": "목적: 로그인, 보드 저장, 팀 보드 히스토리(최근 20개).",
    "privacy.p3": "위탁 예정: Google, Supabase, Vercel. 만 14세 미만 가입 불가. 마케팅 수신 없음."
  },
  "en": {
    "nav.login": "Log in",
    "nav.start": "Get started",
    "nav.boards": "Boards",
    "nav.terms": "Terms",
    "nav.privacy": "Privacy",
    "nav.github": "GitHub",
    "hero.title1": "Template shopping?",
    "hero.title2": "Nope.",
    "hero.sub": "Flow, storyboard, IA. Draw here, send to Figma.",
    "tile.flow": "Service flow",
    "tile.flow.d": "Nodes and links",
    "tile.story": "User storyboard",
    "tile.story.d": "Scene by scene",
    "tile.ia": "Information architecture",
    "tile.ia.d": "Sheet → Excel",
    "tile.screen": "Screen design",
    "tile.screen.d": "Skeleton → SVG",
    "login.title": "Log in",
    "login.sub": "Google is enough.",
    "login.google": "Continue with Google",
    "login.age": "I am 14 or older",
    "login.terms": "Agree to Terms",
    "login.privacy": "Agree to Privacy",
    "login.back": "Back",
    "signup.title": "Profile",
    "signup.sub": "Nickname and role. That's it.",
    "signup.nick": "Nickname",
    "signup.nick.ph": "What should we call you",
    "signup.role": "Role",
    "signup.enter": "Enter",
    "signup.needNick": "Enter a nickname.",
    "signup.needRole": "Pick a role.",
    "app.title": "Boards",
    "app.personal": "Personal",
    "app.myBoard": "My board",
    "app.open": "Open editor",
    "app.team": "Team",
    "app.teamCode": "Team code",
    "app.none": "Not yet",
    "acct.title": "Account",
    "acct.email": "Email",
    "acct.method": "Sign-in",
    "acct.save": "Save",
    "acct.saved": "Saved",
    "acct.out": "Log out",
    "acct.del": "Delete account",
    "acct.delQ": "Delete this account? Boards go with it.",
    "terms.title": "Terms",
    "terms.p1": "PM Grid is for drawing and exporting planning artifacts. Accounts are Google-only.",
    "terms.p2": "You are responsible for your board content. Team-code boards can be saved by anyone who has the code.",
    "privacy.title": "Privacy",
    "privacy.p1": "We collect Google name, email, board JSON, and who saved when.",
    "privacy.p2": "Used for login, board storage, and the last 20 team versions.",
    "privacy.p3": "Processors: Google, Supabase, Vercel. No under-14 signups. No marketing mail."
  }
};
window.pgLang = function() {
  const v = localStorage.getItem("pmgrid.lang");
  return v === "en" ? "en" : "ko";
};
window.pgSetLang = function(lang) {
  localStorage.setItem("pmgrid.lang", lang);
  window.pgApply();
};
window.pgT = function(key) {
  const pack = PG_I18N[pgLang()] || {};
  return pack[key] || key;
};
window.pgRoleLabel = function(id) {
  const row = PG_ROLES.find((r) => r.id === id);
  return row ? row[pgLang()] : id;
};
window.pgApply = function() {
  const lang = pgLang();
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = pgT(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = pgT(el.getAttribute("data-i18n-html"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", pgT(el.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-role]").forEach((el) => {
    el.textContent = pgRoleLabel(el.getAttribute("data-role"));
  });
  document.querySelectorAll("[data-lang-btn]").forEach((el) => {
    el.classList.toggle("on", el.getAttribute("data-lang-btn") === lang);
  });
};
window.pgLangBar = function() {
  return '<div class="lang"><button type="button" data-lang-btn="ko" onclick="pgSetLang(\'ko\')">KO</button><button type="button" data-lang-btn="en" onclick="pgSetLang(\'en\')">EN</button></div>';
};
document.addEventListener("DOMContentLoaded", pgApply);
