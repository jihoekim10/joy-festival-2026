// ===== 페이지별 폼/인터랙션 연결 (백엔드 API 사용) =====
// 의존: ui.js (window.ui), api-client.js (window.api)
// 모달 HTML을 사이트 디자인 토큰으로 렌더링합니다.

(function () {
  const ui = window.ui;
  const api = window.api;
  if (!ui || !api) return;

  // 폼 제출 공통 헬퍼: 버튼 비활성화 + 로딩 표시 + 토스트
  async function submitForm(btn, fn, successMsg, successModal) {
    if (!btn) return;
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = "처리 중…";
    try {
      const res = await fn();
      ui.toast(successMsg, "success");
      if (successModal) ui.modal(successModal(res), { title: "완료" });
      return res;
    } catch (err) {
      ui.toast(err.message || "요청에 실패했습니다.", "error");
      return null;
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  }

  // ============ 예매 모달 ============
  function openReservationModal() {
    const html = `
      <p>전석 무료·사전 예매. 예약 완료 후 확인 코드를 안내해드립니다.</p>
      <form class="ui-form" id="reservationForm">
        <div class="ui-form-grid">
          <div class="ui-form-row">
            <label>이름 *</label>
            <input type="text" name="name" required placeholder="홍길동" />
          </div>
          <div class="ui-form-row">
            <label>연락처 *</label>
            <input type="tel" name="phone" required placeholder="010-0000-0000" />
          </div>
          <div class="ui-form-row">
            <label>참여 날짜 *</label>
            <select name="date" required>
              <option value="">날짜 선택</option>
              <option>09.15 (월)</option>
              <option>09.16 (화)</option>
              <option>09.17 (수)</option>
              <option>09.18 (목)</option>
              <option>09.19 (금)</option>
              <option>09.20 (토)</option>
            </select>
          </div>
          <div class="ui-form-row">
            <label>인원</label>
            <input type="number" name="party_size" min="1" max="10" value="1" />
          </div>
          <div class="ui-form-row full">
            <label>이메일 (선택)</label>
            <input type="email" name="email" placeholder="you@example.com" />
          </div>
        </div>
        <button type="submit" class="ui-form-submit">예매 완료하기</button>
      </form>`;
    ui.modal(html, { title: "예매하기" });
    const form = document.getElementById("reservationForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: fd.get("name"), phone: fd.get("phone"),
        date: fd.get("date"), party_size: fd.get("party_size"),
        email: fd.get("email"),
      };
      const btn = form.querySelector(".ui-form-submit");
      const res = await submitForm(btn, () => api.reserve(payload), "예매가 완료되었습니다!", (r) => `
        <p>예매가 정상적으로 접수되었습니다. 입력하신 연락처로 확정 안내가 발송됩니다.</p>
        <div class="ui-modal-confirm-code">${r.confirmation_code}</div>
        <p style="font-size:13px;color:var(--muted)">확인 코드를 메모해 두세요.</p>`);
      if (res) form.reset();
    });
  }

  // ============ 일반 문의 모달 ============
  function openInquiryModal(category) {
    const html = `
      <p>문의 내용을 남겨주시면 운영진이 확인 후 회신합니다.</p>
      <form class="ui-form" id="inquiryForm">
        <input type="hidden" name="category" value="${category || ""}" />
        <div class="ui-form-grid">
          <div class="ui-form-row">
            <label>이름 *</label>
            <input type="text" name="name" required placeholder="홍길동" />
          </div>
          <div class="ui-form-row">
            <label>연락처</label>
            <input type="tel" name="phone" placeholder="010-0000-0000" />
          </div>
          <div class="ui-form-row full">
            <label>이메일</label>
            <input type="email" name="email" placeholder="you@example.com" />
          </div>
          <div class="ui-form-row full">
            <label>제목</label>
            <input type="text" name="subject" placeholder="문의 제목" />
          </div>
          <div class="ui-form-row full">
            <label>문의 내용 *</label>
            <textarea name="message" required placeholder="문의하실 내용을 자세히 적어주세요."></textarea>
          </div>
        </div>
        <button type="submit" class="ui-form-submit">문의 접수하기</button>
      </form>`;
    ui.modal(html, { title: "문의하기" });
    const form = document.getElementById("inquiryForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email"),
        category: fd.get("category"), subject: fd.get("subject"), message: fd.get("message"),
      };
      const btn = form.querySelector(".ui-form-submit");
      const res = await submitForm(btn, () => api.inquire(payload), "문의가 접수되었습니다!");
      if (res) { form.reset(); setTimeout(() => ui.closeModal(), 900); }
    });
  }

  // ============ 뉴스레터 구독 ============
  function handleNewsletter(btn) {
    if (!btn) return;
    btn.addEventListener("click", async () => {
      const input = btn.parentElement.querySelector("input[type=email]");
      if (!input || !input.value) { ui.toast("이메일을 입력해주세요.", "error"); return; }
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = "처리 중…";
      try {
        await api.subscribeNewsletter(input.value, "footer");
        ui.toast("구독이 완료되었습니다!", "success");
        input.value = "";
      } catch (err) {
        ui.toast(err.message || "구독 처리에 실패했습니다.", "error");
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });
  }

  // ============ 자원봉사 신청 모달 ============
  function openVolunteerModal() {
    const html = `
      <p>축제 운영을 도와줄 자원봉사자를 모집합니다. 함께 만드는 밤에 참여하세요.</p>
      <form class="ui-form" id="volunteerForm">
        <div class="ui-form-grid">
          <div class="ui-form-row">
            <label>이름 *</label>
            <input type="text" name="name" required placeholder="홍길동" />
          </div>
          <div class="ui-form-row">
            <label>연락처 *</label>
            <input type="tel" name="phone" required placeholder="010-0000-0000" />
          </div>
          <div class="ui-form-row full">
            <label>이메일</label>
            <input type="email" name="email" placeholder="you@example.com" />
          </div>
          <div class="ui-form-row">
            <label>참여 가능 날짜</label>
            <input type="text" name="available_dates" placeholder="09.15, 09.17 등" />
          </div>
          <div class="ui-form-row">
            <label>희망 분야</label>
            <select name="area_of_interest">
              <option value="">선택</option>
              <option>안내</option>
              <option>운영 지원</option>
              <option>푸드존</option>
              <option>체험존</option>
              <option>청소/환경</option>
              <option>기타</option>
            </select>
          </div>
          <div class="ui-form-row full">
            <label>메시지 (선택)</label>
            <textarea name="message" placeholder="하고 싶은 말을 자유롭게 적어주세요."></textarea>
          </div>
        </div>
        <button type="submit" class="ui-form-submit">신청 완료하기</button>
      </form>`;
    ui.modal(html, { title: "자원봉사 모집" });
    const form = document.getElementById("volunteerForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email"),
        available_dates: fd.get("available_dates"), area_of_interest: fd.get("area_of_interest"),
        message: fd.get("message"),
      };
      const btn = form.querySelector(".ui-form-submit");
      const res = await submitForm(btn, () => api.applyVolunteer(payload), "봉사 신청이 완료되었습니다!");
      if (res) { form.reset(); setTimeout(() => ui.closeModal(), 900); }
    });
  }

  // ============ 부스 참가 신청 모달 ============
  function openBoothModal() {
    const html = `
      <p>푸드/체험 부스 참가를 신청합니다. 운영진 검토 후 개별 연락드립니다.</p>
      <form class="ui-form" id="boothForm">
        <div class="ui-form-grid">
          <div class="ui-form-row">
            <label>브랜드/부스명 *</label>
            <input type="text" name="vendor_name" required placeholder="예: 방콕 팟타이" />
          </div>
          <div class="ui-form-row">
            <label>담당자명 *</label>
            <input type="text" name="contact_name" required placeholder="홍길동" />
          </div>
          <div class="ui-form-row">
            <label>연락처 *</label>
            <input type="tel" name="phone" required placeholder="010-0000-0000" />
          </div>
          <div class="ui-form-row">
            <label>이메일</label>
            <input type="email" name="email" placeholder="you@example.com" />
          </div>
          <div class="ui-form-row">
            <label>부스 유형</label>
            <select name="booth_type">
              <option value="">선택</option>
              <option value="food">푸드</option>
              <option value="experience">체험</option>
              <option value="goods">굿즈</option>
            </select>
          </div>
          <div class="ui-form-row">
            <label>국가/지역</label>
            <input type="text" name="country" placeholder="태국, 이탈리아 등" />
          </div>
          <div class="ui-form-row full">
            <label>소개</label>
            <textarea name="description" placeholder="판매/운영하실 메뉴나 프로그램을 소개해주세요."></textarea>
          </div>
        </div>
        <button type="submit" class="ui-form-submit">참가 신청하기</button>
      </form>`;
    ui.modal(html, { title: "부스 참가 신청" });
    const form = document.getElementById("boothForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        vendor_name: fd.get("vendor_name"), contact_name: fd.get("contact_name"),
        phone: fd.get("phone"), email: fd.get("email"),
        booth_type: fd.get("booth_type"), country: fd.get("country"),
        description: fd.get("description"),
      };
      const btn = form.querySelector(".ui-form-submit");
      const res = await submitForm(btn, () => api.applyBooth(payload), "부스 신청이 완료되었습니다!");
      if (res) { form.reset(); setTimeout(() => ui.closeModal(), 900); }
    });
  }

  // ============ 후원 문의 모달 ============
  function openSponsorshipModal() {
    const html = `
      <p>축제 후원에 관심 가져주셔서 감사합니다. 아래 정보를 남겨주시면 운영진이 연락드립니다.</p>
      <form class="ui-form" id="sponsorshipForm">
        <div class="ui-form-grid">
          <div class="ui-form-row">
            <label>기관명 *</label>
            <input type="text" name="organization_name" required placeholder="기관/기업명" />
          </div>
          <div class="ui-form-row">
            <label>담당자명 *</label>
            <input type="text" name="contact_name" required placeholder="홍길동" />
          </div>
          <div class="ui-form-row">
            <label>연락처 *</label>
            <input type="tel" name="phone" required placeholder="010-0000-0000" />
          </div>
          <div class="ui-form-row">
            <label>이메일</label>
            <input type="email" name="email" placeholder="you@example.com" />
          </div>
          <div class="ui-form-row full">
            <label>후원 희망 규모</label>
            <select name="sponsorship_level">
              <option value="">선택</option>
              <option>타이틀</option>
              <option>골드</option>
              <option>실버</option>
              <option>브론즈</option>
              <option>물품 협찬</option>
              <option>기타</option>
            </select>
          </div>
          <div class="ui-form-row full">
            <label>메시지</label>
            <textarea name="message" placeholder="후원 방향이나 문의를 자유롭게 적어주세요."></textarea>
          </div>
        </div>
        <button type="submit" class="ui-form-submit">문의 접수하기</button>
      </form>`;
    ui.modal(html, { title: "후원 문의" });
    const form = document.getElementById("sponsorshipForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        organization_name: fd.get("organization_name"), contact_name: fd.get("contact_name"),
        phone: fd.get("phone"), email: fd.get("email"),
        sponsorship_level: fd.get("sponsorship_level"), message: fd.get("message"),
      };
      const btn = form.querySelector(".ui-form-submit");
      const res = await submitForm(btn, () => api.inquireSponsorship(payload), "후원 문의가 접수되었습니다!");
      if (res) { form.reset(); setTimeout(() => ui.closeModal(), 900); }
    });
  }

  // ============ 전역에 노출 ============
  window.app = {
    openReservationModal,
    openInquiryModal,
    handleNewsletter,
    openVolunteerModal,
    openBoothModal,
    openSponsorshipModal,
  };

  // ============ data-app 속성 자동 바인딩 ============
  // <a href="#" data-app="reserve">           → 예매 모달
  // <a href="#" data-app="inquiry">           → 일반 문의 모달
  // <a href="#" data-app="inquiry:faq">       → 카테고리 지정 문의
  // <a href="#" data-app="volunteer">         → 자원봉사 모달
  // <a href="#" data-app="booth">             → 부스 참가 모달
  // <a href="#" data-app="sponsorship">       → 후원 문의 모달
  // <button data-app="newsletter" type="button"> → (예약 없음, 사용처 없음)
  function bindDataApp() {
    document.querySelectorAll("[data-app]").forEach((el) => {
      // 중복 바인딩 방지
      if (el.__appBound) return;
      el.__appBound = true;
      const [action, ...rest] = (el.getAttribute("data-app") || "").split(":");
      const arg = rest.join(":");
      el.addEventListener("click", (e) => {
        e.preventDefault();
        switch (action) {
          case "reserve": openReservationModal(); break;
          case "inquiry": openInquiryModal(arg || null); break;
          case "volunteer": openVolunteerModal(); break;
          case "booth": openBoothModal(); break;
          case "sponsorship": openSponsorshipModal(); break;
          default: break;
        }
      });
    });
    // 뉴스레터 버튼 (있을 경우)
    document.querySelectorAll("[data-newsletter]").forEach((btn) => {
      if (btn.__appBound) return;
      btn.__appBound = true;
      handleNewsletter(btn);
    });
  }

  if (document.readyState !== "loading") bindDataApp();
  else document.addEventListener("DOMContentLoaded", bindDataApp);
})();
