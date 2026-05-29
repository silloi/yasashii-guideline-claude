/* ============================================================
 * やさしい日本語の作り方 — インタラクティブ学習アプリ
 * ============================================================ */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nl2br = (s) => esc(s).replace(/\n/g, "<br />");

  /* ---------------- ステップの描画 ---------------- */
  function renderSteps() {
    const root = $("#steps-root");
    root.innerHTML = STEPS.map((step) => {
      const pointsHtml = step.points
        .map((point) => {
          const rulesHtml = point.rules
            .map(
              (rule, ri) => `
            <article class="rule" data-rule>
              <button class="rule-head" type="button" aria-expanded="false">
                <span class="rule-check">✓</span>
                <span class="rule-label">${esc(rule.label)}</span>
                <span class="rule-toggle" aria-hidden="true">＋</span>
              </button>
              <div class="rule-body" hidden>
                <p class="rule-desc">${esc(rule.desc)}</p>
                <div class="ba">
                  <div class="ba-col ba-before">
                    <span class="ba-tag">Before</span>
                    <p>${nl2br(rule.before)}</p>
                  </div>
                  <div class="ba-arrow" aria-hidden="true">→</div>
                  <div class="ba-col ba-after">
                    <span class="ba-tag">After</span>
                    <p>${nl2br(rule.after)}</p>
                  </div>
                </div>
              </div>
            </article>`
            )
            .join("");
          return `
            <div class="point">
              <h3 class="point-title"><span class="point-bullet">◆</span>${esc(point.name)}</h3>
              <div class="rules">${rulesHtml}</div>
            </div>`;
        })
        .join("");

      return `
      <section id="${step.id}" class="step ${step.color}">
        <div class="container">
          <div class="step-head">
            <div class="step-badge">
              <span class="step-badge-label">STEP</span>
              <span class="step-badge-num">${step.num}</span>
            </div>
            <div class="step-head-text">
              <h2 class="step-title">${esc(step.title)}</h2>
              <p class="step-audience">${esc(step.audience)}</p>
            </div>
          </div>
          <p class="step-summary">${esc(step.summary)}</p>
          <div class="points">${pointsHtml}</div>
        </div>
      </section>`;
    }).join("");

    // 開閉
    $$("[data-rule] .rule-head", root).forEach((btn) => {
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        const body = btn.nextElementSibling;
        body.hidden = open;
        btn.closest("[data-rule]").classList.toggle("is-open", !open);
      });
    });
  }

  /* ---------------- 演習クイズ ---------------- */
  function renderQuiz() {
    const root = $("#quiz-root");
    root.innerHTML = QUIZZES.map(
      (q, i) => `
      <article class="quiz" data-quiz>
        <header class="quiz-head">
          <span class="quiz-step">${esc(q.step)}</span>
          <span class="quiz-skill">${esc(q.skill)}</span>
          <span class="quiz-no">Q${i + 1}</span>
        </header>
        <p class="quiz-q">${nl2br(q.question)}</p>
        <textarea class="quiz-input" placeholder="ここに書き換えた文を書いてみましょう（任意）"></textarea>
        <div class="quiz-actions">
          <button class="btn btn-sm btn-primary" type="button" data-reveal>答えの例を見る</button>
        </div>
        <div class="quiz-answer" hidden>
          <span class="quiz-answer-tag">答えの例</span>
          <p>${nl2br(q.answer)}</p>
        </div>
      </article>`
    ).join("");

    $$("[data-quiz]", root).forEach((card) => {
      const btn = $("[data-reveal]", card);
      const ans = $(".quiz-answer", card);
      btn.addEventListener("click", () => {
        const show = ans.hidden;
        ans.hidden = !show;
        btn.textContent = show ? "答えを隠す" : "答えの例を見る";
        card.classList.toggle("is-revealed", show);
      });
    });
  }

  /* ---------------- ツール ---------------- */
  function renderTools() {
    const root = $("#tools-root");
    root.innerHTML = TOOLS.map(
      (t) => `
      <a class="tool-card" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">
        <h3 class="tool-name">${esc(t.name)} <span class="tool-ext" aria-hidden="true">↗</span></h3>
        <p class="tool-desc">${esc(t.desc)}</p>
        <span class="tool-url">${esc(t.url)}</span>
      </a>`
    ).join("");
  }

  /* ---------------- セルフチェック ---------------- */
  function setupPlayground() {
    const input = $("#pg-input");
    const result = $("#pg-result");

    $("#pg-sample").addEventListener("click", () => {
      input.value = SAMPLE_TEXT;
      input.focus();
    });
    $("#pg-clear").addEventListener("click", () => {
      input.value = "";
      result.innerHTML = "";
      input.focus();
    });
    $("#pg-check").addEventListener("click", () => runCheck(input.value, result));
  }

  function runCheck(text, result) {
    const t = (text || "").trim();
    if (!t) {
      result.innerHTML = `<p class="pg-empty">文章を入力してから「チェックする」を押してください。</p>`;
      return;
    }
    const hits = CHECK_RULES.filter((r) => {
      try {
        return r.test(t);
      } catch (e) {
        return false;
      }
    });

    const sentences = t.split(/[。\n]/).filter((s) => s.replace(/\s/g, "").length > 0).length;
    const chars = t.replace(/\s/g, "").length;

    let html = `
      <div class="pg-meta">
        <span>文字数：<strong>${chars}</strong></span>
        <span>文の数：<strong>${sentences}</strong></span>
      </div>`;

    if (hits.length === 0) {
      html += `
        <div class="pg-ok">
          <span class="pg-ok-icon">🎉</span>
          <div>
            <p class="pg-ok-title">大きな問題は見つかりませんでした！</p>
            <p>この簡易チェックではOKです。最後は必ず<strong>ステップ3</strong>として、日本語教師や外国人に読んでもらいましょう。</p>
          </div>
        </div>`;
    } else {
      html += `<p class="pg-found">気になる点が <strong>${hits.length}</strong> 件見つかりました。</p>`;
      html += `<ul class="pg-list">`;
      html += hits
        .map(
          (h) => `
        <li class="pg-item pg-${h.level}">
          <span class="pg-item-icon">${h.level === "warn" ? "！" : "?"}</span>
          <div>
            <p class="pg-item-title">${esc(h.title)}</p>
            <p class="pg-item-advice">${esc(h.advice)}</p>
          </div>
        </li>`
        )
        .join("");
      html += `</ul>`;
      html += `<p class="pg-disclaimer">※これは機械的な簡易チェックです。指摘がすべて正しいとは限りません。最終的には人による確認（ステップ3）を行ってください。</p>`;
    }
    result.innerHTML = html;
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------------- 進捗バー & ナビ ---------------- */
  function setupScroll() {
    const fill = $("#progress-fill");
    const navLinks = $$("#header-nav a");
    const sections = navLinks
      .map((a) => $(a.getAttribute("href")))
      .filter(Boolean);
    const toTop = $("#to-top");

    const onScroll = () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
      fill.style.width = Math.min(100, Math.max(0, scrolled * 100)) + "%";

      toTop.classList.toggle("show", h.scrollTop > 600);

      // アクティブなナビ
      let active = sections[0];
      const mid = h.scrollTop + window.innerHeight * 0.3;
      sections.forEach((sec) => {
        if (sec.offsetTop <= mid) active = sec;
      });
      navLinks.forEach((a) =>
        a.classList.toggle("active", active && a.getAttribute("href") === "#" + active.id)
      );
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
  }

  /* ---------------- 出現アニメーション ---------------- */
  function setupReveal() {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in-view");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    $$(".step, .point, .quiz, .tool-card, .why-card").forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  /* ---------------- 起動 ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderSteps();
    renderQuiz();
    renderTools();
    setupPlayground();
    setupScroll();
    setupReveal();
  });
})();
