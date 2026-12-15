// js/main.js — GMT Web Interactive Core & 3D Parallax Engine
const LANG_KEY = 'gmt_lang';
const getCurrentLang = () => localStorage.getItem(LANG_KEY) || 'ar';

const refreshDynamicModules = () => {
  if (typeof window.gmtRefreshScope === 'function') window.gmtRefreshScope();
  if (typeof window.gmtRefreshTech === 'function') window.gmtRefreshTech();
  if (typeof window.gmtRefreshRoadmap === 'function') window.gmtRefreshRoadmap();
  if (typeof window.gmtRefreshVoiceUI === 'function') window.gmtRefreshVoiceUI();
};

/* === Language Switcher (AR / EN) === */
const applyLanguage = (lang) => {
  const dict = window.GMT_I18N && window.GMT_I18N[lang];
  if (!dict) return;

  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  const pageTitleKey = document.body.dataset.pageTitle;
  if (pageTitleKey && dict[pageTitleKey]) {
    document.title = dict[pageTitleKey];
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (dict[key] !== undefined) el.innerHTML = dict[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
  });

  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const key = el.dataset.i18nAlt;
    if (dict[key] !== undefined) el.setAttribute('alt', dict[key]);
  });

  document.querySelectorAll('.lang-toggle').forEach((btn) => {
    const labelEl = btn.querySelector('.lang-label');
    if (labelEl) labelEl.textContent = dict['lang.btn'];
    btn.setAttribute('aria-label', dict['lang.aria']);
  });

  const arNums = ['١', '٢', '٣', '٤'];
  const enNums = ['01', '02', '03', '04'];
  document.querySelectorAll('.process-track .step-badge').forEach((badge, idx) => {
    if (idx < 4) badge.textContent = lang === 'ar' ? arNums[idx] : enNums[idx];
  });

  document.querySelectorAll('.project-card[data-title-ar]').forEach((card) => {
    const badge = card.querySelector('.badge-cat');
    const title = card.querySelector('h3');
    const desc = card.querySelector('p');
    const suffix = lang === 'ar' ? 'Ar' : 'En';
    if (badge) badge.textContent = card.dataset[`cat${suffix}`] || '';
    if (title) title.textContent = card.dataset[`title${suffix}`] || '';
    if (desc) desc.textContent = card.dataset[`short${suffix}`] || '';
  });

  // Reset default 3D resting angle for RTL vs LTR on Hero Stage
  const heroStage = document.querySelector('.hx-stage');
  if (heroStage && !heroStage.matches(':hover')) {
    heroStage.style.setProperty('--tilt-x', '0deg');
    heroStage.style.setProperty('--tilt-y', lang === 'ar' ? '8deg' : '-8deg');
  }

  refreshDynamicModules();
};

/* === Scroll Progress & Floating Glass Capsule Header State === */
const scrollProgressBar = document.createElement('div');
scrollProgressBar.className = 'scroll-progress';
scrollProgressBar.setAttribute('aria-hidden', 'true');
document.body.prepend(scrollProgressBar);

const siteHeader = document.querySelector('.site-header');
const onScroll = () => {
  const y = window.scrollY;
  if (siteHeader) siteHeader.classList.toggle('scrolled', y > 24);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgressBar.style.width = max > 0 ? `${Math.min((y / max) * 100, 100)}%` : '0%';
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* === Side Slide-Over Navigation Drawer === */
const menuToggle = document.querySelector('.menu-toggle');
const mobileDrawer = document.querySelector('.mobile-drawer');
const drawerClose = document.querySelector('.drawer-close');

if (menuToggle && mobileDrawer) {
  const backdrop = document.createElement('div');
  backdrop.className = 'drawer-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  mobileDrawer.before(backdrop);

  const toggleDrawer = (open) => {
    mobileDrawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuToggle.addEventListener('click', () => toggleDrawer(true));
  if (drawerClose) drawerClose.addEventListener('click', () => toggleDrawer(false));
  backdrop.addEventListener('click', () => toggleDrawer(false));
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
      toggleDrawer(false);
      menuToggle.focus();
    }
  });
}

/* === Scroll Reveal === */
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      let delayIndex = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Math.min(delayIndex * 55, 280);
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add('is-visible');
        setTimeout(() => { el.style.transitionDelay = ''; }, delay + 550);
        delayIndex += 1;
        obs.unobserve(el);
      });
    }, { threshold: 0.1 });
    revealEls.forEach((el) => observer.observe(el));
  }
}

/* === Interactive Spotlight Card Glow & 3D Hero Parallax Tilt === */
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const spotlightCards = document.querySelectorAll(
    '.card, .glass-card, .why-card, .step-card, .project-card, .detail-row, .nx-tile, .hx-path, .nx-stat, .nx-step'
  );
  spotlightCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  const heroStage = document.querySelector('.hx-stage');
  if (heroStage && window.matchMedia('(pointer: fine)').matches) {
    heroStage.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 1024) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroStage.style.setProperty('--tilt-x', `${(-ny * 10).toFixed(2)}deg`);
      heroStage.style.setProperty('--tilt-y', `${(nx * 12).toFixed(2)}deg`);
    });

    heroStage.addEventListener('mouseleave', () => {
      const restY = getCurrentLang() === 'ar' ? '8deg' : '-8deg';
      heroStage.style.setProperty('--tilt-x', '0deg');
      heroStage.style.setProperty('--tilt-y', restY);
    });
  }
}

/* === Home Portfolio Preview Cards Navigation === */
document.querySelectorAll('.project-card:not([data-title-ar])').forEach((card) => {
  if (card.querySelector('a, button')) return;
  card.classList.add('is-clickable');
  card.setAttribute('role', 'link');
  card.setAttribute('tabindex', '0');
  const goWork = () => { window.location.href = 'work.html'; };
  card.addEventListener('click', goWork);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      goWork();
    }
  });
});

/* === FAQ Accordion === */
const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach((item) => {
  const trigger = item.querySelector('.faq-trigger');
  if (!trigger) return;
  trigger.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    faqItems.forEach((other) => {
      other.classList.remove('open');
      const btn = other.querySelector('.faq-trigger');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
    }
  });
});

/* === Bilingual Voice Welcome Protocol (Audio File + SpeechSynthesis Fallback) === */
(() => {
  const VOICE_SCRIPTS = {
    ar: 'أهلاً بكم في شركة جي إم تي ويب للبرمجة والتسويق الرقمي في الجيزة. نبني مواقع الشركات، المتاجر الإلكترونية، وتطبيقات الأعمال والأنظمة المخصصة التي تعمل لصالح شغلك.',
    en: 'Welcome to GMT Web for software engineering and digital marketing in Giza. We design corporate websites, online stores, and custom systems that work for your business.'
  };

  const AUDIO_FILES = {
    ar: 'assets/welcome-ar.mp3',
    en: 'assets/welcome-en.mp3'
  };

  const MUTE_KEY = 'gmt_voice_muted';
  let voiceMode = getCurrentLang() === 'en' ? 'en' : 'ar';
  let isSpeaking = false;
  let waitingGesture = false;
  let noArabicVoice = false;
  let activeAudio = null;
  let captionTimer;

  const caption = document.createElement('div');
  caption.id = 'voiceCaption';
  caption.className = 'voice-caption';
  caption.setAttribute('aria-live', 'polite');

  const dock = document.createElement('aside');
  dock.id = 'voiceDock';
  dock.className = 'voice-dock';
  dock.setAttribute('aria-label', 'Voice Welcome Protocol');
  dock.innerHTML = `
    <button type="button" class="voice-play" id="voicePlayBtn">
      <span class="voice-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
      <span id="voicePlayLabel"></span>
    </button>
    <div class="voice-mode" role="group" aria-label="Voice Language">
      <button type="button" class="voice-lang-btn${voiceMode === 'ar' ? ' active' : ''}" data-vmode="ar">عربي</button>
      <button type="button" class="voice-lang-btn${voiceMode === 'en' ? ' active' : ''}" data-vmode="en">EN</button>
      <button type="button" class="voice-lang-btn" data-vmode="both">AR+EN</button>
    </div>
    <span class="voice-status" id="voiceStatus"></span>
    <button type="button" class="voice-hide" id="voiceHideBtn" aria-label="Hide Voice Bar">
      <svg class="icon" style="width:16px;height:16px;" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  `;
  document.body.appendChild(caption);
  document.body.appendChild(dock);

  const playBtn = document.getElementById('voicePlayBtn');
  const playLabel = document.getElementById('voicePlayLabel');
  const statusEl = document.getElementById('voiceStatus');
  const hideBtn = document.getElementById('voiceHideBtn');
  const modeBtns = dock.querySelectorAll('.voice-lang-btn');

  const showCaption = (text, ms = 6500) => {
    clearTimeout(captionTimer);
    caption.textContent = text;
    caption.classList.add('show');
    if (ms > 0) captionTimer = setTimeout(() => caption.classList.remove('show'), ms);
  };

  const hideCaption = () => {
    clearTimeout(captionTimer);
    caption.classList.remove('show');
  };

  const syncModeButtons = () => {
    modeBtns.forEach((b) => {
      const active = b.dataset.vmode === voiceMode;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  };

  const updateVoiceUI = () => {
    const dict = (window.GMT_I18N && window.GMT_I18N[getCurrentLang()]) || {};
    dock.classList.toggle('is-speaking', isSpeaking);
    if (playLabel) playLabel.textContent = isSpeaking ? (dict['voice.stop'] || 'إيقاف') : (dict['voice.play'] || 'ترحيب صوتي');
    if (statusEl) {
      statusEl.textContent = isSpeaking
        ? (dict['voice.speaking'] || 'جاري التشغيل...')
        : noArabicVoice && voiceMode !== 'en'
          ? (dict['voice.noAr'] || 'افتح بمتصفح Edge أو Chrome للصوت العربي')
          : waitingGesture
            ? (dict['voice.tap'] || 'اضغط لتشغيل الترحيب')
            : (dict['voice.ready'] || 'بروتوكول الصوت جاهز');
    }
  };
  window.gmtRefreshVoiceUI = updateVoiceUI;

  const stopVoice = () => {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    isSpeaking = false;
    hideCaption();
    updateVoiceUI();
  };

  const tryAudioFile = (lang) => new Promise((resolve) => {
    const audio = new Audio(AUDIO_FILES[lang]);
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok ? audio : null);
    };
    audio.addEventListener('canplaythrough', () => done(true), { once: true });
    audio.addEventListener('error', () => done(false), { once: true });
    setTimeout(() => done(false), 600);
    audio.load();
  });

  const waitForVoices = () => new Promise((resolve) => {
    if (!('speechSynthesis' in window)) { resolve([]); return; }
    const current = window.speechSynthesis.getVoices();
    if (current.some((v) => v.lang && v.lang.toLowerCase().startsWith('ar'))) {
      resolve(current);
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
      resolve(window.speechSynthesis.getVoices());
    };
    const onVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.some((v) => v.lang && v.lang.toLowerCase().startsWith('ar'))) finish();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onVoices);
    setTimeout(finish, 1100);
  });

  const pickVoice = (voices, langPrefix) => {
    const arRegex = /arab|العربية|salma|shakir|hoda|naayf|tarik|maged|laila|zeina|fatima|hamdan/i;
    const candidates = voices.filter((v) => {
      const l = (v.lang || '').toLowerCase();
      if (langPrefix === 'ar') return l.startsWith('ar') || arRegex.test(v.name || '');
      return l.startsWith(langPrefix);
    });
    if (!candidates.length) return null;
    if (langPrefix === 'ar') {
      return candidates.find((v) => /natural|google|online|salma|shakir/i.test(v.name || '') && /eg/i.test(v.lang || ''))
        || candidates.find((v) => /natural|google|online|salma|shakir/i.test(v.name || ''))
        || candidates.find((v) => (v.lang || '').toLowerCase().startsWith('ar-eg'))
        || candidates[0];
    }
    return candidates.find((v) => /natural|google|online/i.test(v.name || '')) || candidates[0];
  };

  const attachGestureAutoResume = () => {
    waitingGesture = true;
    isSpeaking = false;
    updateVoiceUI();
    const resumeOnGesture = (e) => {
      if (e.target && e.target.closest('.lang-toggle, .voice-dock')) return;
      if (dock.style.display !== 'none' && !localStorage.getItem(MUTE_KEY)) {
        waitingGesture = false;
        playVoice(false);
      }
    };
    ['pointerdown', 'keydown'].forEach((ev) => {
      document.addEventListener(ev, resumeOnGesture, { once: true });
    });
  };

  const playVoice = async (isAuto = false) => {
    stopVoice();
    noArabicVoice = false;

    const finish = () => {
      isSpeaking = false;
      activeAudio = null;
      updateVoiceUI();
      setTimeout(() => { if (!isSpeaking) hideCaption(); }, 1800);
    };

    const playLang = async (lang, onDone) => {
      const audio = await tryAudioFile(lang);
      if (audio) {
        activeAudio = audio;
        audio.onended = onDone;
        audio.onerror = onDone;
        try {
          await audio.play();
          waitingGesture = false;
          isSpeaking = true;
          showCaption(VOICE_SCRIPTS[lang], 0);
          updateVoiceUI();
          return;
        } catch (_) {
          activeAudio = null;
          if (isAuto) {
            attachGestureAutoResume();
            return;
          }
        }
      }

      if (!('speechSynthesis' in window)) {
        onDone();
        return;
      }

      const voices = await waitForVoices();
      const matchedVoice = pickVoice(voices, lang);

      if (lang === 'ar' && !matchedVoice && voices.length > 0) {
        noArabicVoice = true;
        waitingGesture = false;
        isSpeaking = false;
        showCaption(VOICE_SCRIPTS.ar, 7500);
        updateVoiceUI();
        return;
      }

      let started = false;
      const u = new SpeechSynthesisUtterance(VOICE_SCRIPTS[lang]);
      u.lang = (matchedVoice && matchedVoice.lang) || (lang === 'ar' ? 'ar-EG' : 'en-US');
      u.rate = 0.97;
      if (matchedVoice) u.voice = matchedVoice;

      u.onstart = () => {
        started = true;
        waitingGesture = false;
        isSpeaking = true;
        showCaption(VOICE_SCRIPTS[lang], 0);
        updateVoiceUI();
      };
      u.onerror = () => finish();
      u.onend = () => onDone(started);
      window.speechSynthesis.speak(u);

      if (isAuto) {
        setTimeout(() => {
          if (!started && !window.speechSynthesis.speaking && !noArabicVoice) {
            attachGestureAutoResume();
          }
        }, 550);
      }
    };

    if (voiceMode === 'en') {
      await playLang('en', finish);
    } else if (voiceMode === 'both') {
      await playLang('ar', (ok) => {
        if (ok !== false) playLang('en', finish);
        else finish();
      });
    } else {
      await playLang('ar', finish);
    }
  };

  window.gmtSetVoiceLanguage = (lang, autoPlay = true) => {
    voiceMode = lang === 'en' ? 'en' : 'ar';
    syncModeButtons();
    if (dock.style.display === 'none') return;
    if (autoPlay && !localStorage.getItem(MUTE_KEY)) playVoice(false);
    else updateVoiceUI();
  };

  playBtn.addEventListener('click', () => {
    localStorage.removeItem(MUTE_KEY);
    if (isSpeaking) stopVoice();
    else playVoice(false);
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      localStorage.removeItem(MUTE_KEY);
      voiceMode = btn.dataset.vmode;
      syncModeButtons();
      playVoice(false);
    });
  });

  hideBtn.addEventListener('click', () => {
    localStorage.setItem(MUTE_KEY, '1');
    stopVoice();
    dock.style.display = 'none';
  });

  syncModeButtons();
  updateVoiceUI();
  if (!localStorage.getItem(MUTE_KEY)) {
    window.addEventListener('load', () => setTimeout(() => playVoice(true), 350));
  }
})();

/* === Home: Interactive Project Scope Builder === */
const scopeBuilder = document.getElementById('scopeBuilder');
if (scopeBuilder) {
  const typeBtns = scopeBuilder.querySelectorAll('[data-scope-type]');
  const featBtns = scopeBuilder.querySelectorAll('[data-scope-feat]');
  const titleEl = document.getElementById('scopeResTitle');
  const stackEl = document.getElementById('scopeStack');
  const listEl = document.getElementById('scopeList');
  const waBtn = document.getElementById('scopeSendWa');

  const SCOPE_DATA = {
    website: {
      ar: { title: 'موقع شركة مؤسسي سريع ومهيأ للبحث', stack: ['HTML5 / CSS3', 'JavaScript', 'Next.js', 'Technical SEO', 'SSL'], steps: ['تحليل هوية الشركة وهيكلة صفحات الخدمات والأعمال', 'تصميم متجاوب سريع التحميل على جميع الشاشات', 'تسليم كامل الصلاحيات وخريطة الموقع لمحركات البحث'] },
      en: { title: 'Fast Corporate Website Ready for Search', stack: ['HTML5 / CSS3', 'JavaScript', 'Next.js', 'Technical SEO', 'SSL'], steps: ['Brand discovery and structured service page architecture', 'Responsive fast-loading UI across all screen sizes', 'Full credential handover with search-ready sitemaps'] }
    },
    store: {
      ar: { title: 'متجر إلكتروني متكامل للبيع وإدارة الطلبات', stack: ['WooCommerce', 'WordPress', 'MySQL', 'Payment API', 'Shipping Sync'], steps: ['تنظيم كتالوج المنتجات والتصنيفات وسلة شراء مختصرة', 'إعداد إدارة المخزون وحالات الطلبات والتنبيهات الفورية', 'اختبار دورة الطلب الكاملة من الهاتف حتى الشحن'] },
      en: { title: 'Complete Online Store & Order Workflow', stack: ['WooCommerce', 'WordPress', 'MySQL', 'Payment API', 'Shipping Sync'], steps: ['Structured product catalog and streamlined mobile cart', 'Connected inventory control and real-time order statuses', 'End-to-end checkout testing from phone to shipment'] }
    },
    erp: {
      ar: { title: 'نظام ERP / CRM موحد لإدارة الأقسام والعملاء', stack: ['React', 'Node.js', 'MySQL', 'REST API', 'Role Access'], steps: ['تحليل دورة المبيعات والمخازن والفواتير وبناء قاعدة البيانات', 'إعداد صلاحيات دقيقة لكل موظف وفرع مع تقارير لحظية', 'تدريب فريق العمل ومرافقة التشغيل الفعلي'] },
      en: { title: 'Unified ERP / CRM System for Teams & Sales', stack: ['React', 'Node.js', 'MySQL', 'REST API', 'Role Access'], steps: ['Mapping sales, warehouse, and billing flows into a central DB', 'Granular role-based access per staff member with live reports', 'Team onboarding and live operational rollout support'] }
    },
    app: {
      ar: { title: 'تطبيق ويب أو موبايل مخصص لخدمة عملائك', stack: ['React', 'Node.js', 'Mobile UI', 'Push Alerts', 'Cloud Hosting'], steps: ['رسم رحلة المستخدم وبناء واجهات خفيفة وسريعة الاستجابة', 'ربط التطبيق بلوحة إدارة مركزية وقاعدة بيانات مؤمنة', 'اختبار شامل للأداء والإطلاق مع متابعة مستمرة'] },
      en: { title: 'Custom Web or Mobile App Built Around Users', stack: ['React', 'Node.js', 'Mobile UI', 'Push Alerts', 'Cloud Hosting'], steps: ['User journey mapping with lightweight responsive screens', 'Central admin panel integration on a secured database', 'Cross-device performance QA and continuous monitoring'] }
    }
  };

  let activeType = 'website';

  const renderScope = () => {
    const lang = getCurrentLang();
    const cfg = SCOPE_DATA[activeType][lang];
    const selectedFeats = Array.from(featBtns).filter((b) => b.classList.contains('active'));

    if (titleEl) titleEl.textContent = cfg.title;
    const extraStack = [];
    const extraSteps = [];
    selectedFeats.forEach((b) => {
      const f = b.dataset.scopeFeat;
      if (f === 'bilingual') {
        extraStack.push('RTL + LTR');
        extraSteps.push(lang === 'ar' ? 'دعم كامل للغتين العربية والإنجليزية باتجاه منطقي صحيح' : 'Full Arabic RTL & English LTR parity');
      } else if (f === 'admin') {
        extraStack.push('Admin Panel');
        extraSteps.push(lang === 'ar' ? 'لوحة تحكم سهلة لتعديل المحتوى والبيانات بدون مبرمج' : 'Intuitive control panel for effortless self-updates');
      } else if (f === 'pay') {
        extraStack.push('Payments & Shipping');
        extraSteps.push(lang === 'ar' ? 'ربط الدفع الإلكتروني وشركات الشحن وتتبع الطلبات' : 'Integrated online payments, carriers, and tracking');
      } else if (f === 'seo') {
        extraStack.push('SEO & Ads Analytics');
        extraSteps.push(lang === 'ar' ? 'ضبط التهيئة لمحركات البحث وربط تقارير الحملات الإعلانية' : 'Technical SEO setup paired with campaign analytics');
      } else if (f === 'mobile') {
        extraStack.push('Mobile Companion');
        extraSteps.push(lang === 'ar' ? 'نسخة موبايل مرتبطة بقاعدة البيانات مع إشعارات فورية' : 'Mobile companion synced in real time with alerts');
      }
    });

    const finalStack = Array.from(new Set([...cfg.stack, ...extraStack]));
    const finalSteps = [...cfg.steps, ...extraSteps];

    if (stackEl) stackEl.innerHTML = finalStack.map((s) => `<span class="scope-tag">${s}</span>`).join('');
    if (listEl) listEl.innerHTML = finalSteps.map((st) => `<li>${st}</li>`).join('');

    const typeLabel = scopeBuilder.querySelector(`[data-scope-type="${activeType}"]`)?.textContent.trim() || '';
    const featsText = selectedFeats.map((b) => b.textContent.trim()).join(lang === 'ar' ? '، ' : ', ');
    const waLines = lang === 'ar'
      ? [`مرحباً GMT Web، أرغب في تنفيذ التصور التالي:`, `نوع المشروع: ${typeLabel}`, featsText ? `المزايا المطلوبة: ${featsText}` : ''].filter(Boolean)
      : [`Hello GMT Web, I would like to build this scope:`, `Project Type: ${typeLabel}`, featsText ? `Selected Features: ${featsText}` : ''].filter(Boolean);
    if (waBtn) waBtn.href = `https://wa.me/201149364431?text=${encodeURIComponent(waLines.join('\n'))}`;
  };

  window.gmtRefreshScope = renderScope;

  typeBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    btn.addEventListener('click', () => {
      typeBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      activeType = btn.dataset.scopeType;
      renderScope();
    });
  });

  featBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    btn.addEventListener('click', () => {
      const nextState = !btn.classList.contains('active');
      btn.classList.toggle('active', nextState);
      btn.setAttribute('aria-pressed', String(nextState));
      renderScope();
    });
  });
}

/* === About: Interactive Tech Stack Inspector === */
const techInspector = document.getElementById('techInspector');
const techBtns = document.querySelectorAll('.tech-chip[data-tech]');
if (techInspector && techBtns.length) {
  const TECH_INFO = {
    html: {
      ar: { role: 'الهيكل الأساسي وسرعة الواجهة', when: 'في كل موقع وصفحة هبوط تحتاج سرعة تحميل فائقة ووضوحاً بصرياً.', why: 'يفتح الموقع فوراً على شبكات الهاتف بدون تحميل مكتبات ثقيلة ويرفع تقييم جوجل للسرعة.' },
      en: { role: 'Core Semantics & Instant Rendering', when: 'In every website and landing page demanding top loading speed.', why: 'Pages open immediately on mobile networks with zero bloated overhead and stronger SEO scores.' }
    },
    react: {
      ar: { role: 'بناء واجهات التطبيقات ولوحات التحكم التفاعلية', when: 'عند بناء أنظمة ERP وCRM وبوابات العملاء التي تتحدث بياناتها لحظياً.', why: 'تنقل فوري بين الشاشات وتجربة استخدام سلسة تقلل أخطاء الفريق اليومية.' },
      en: { role: 'Interactive App & Dashboard Interfaces', when: 'When building ERP/CRM dashboards and live client portals.', why: 'Instant screen transitions and responsive controls that speed up daily team tasks.' }
    },
    nextjs: {
      ar: { role: 'منصة ويب متقدمة تجمع السرعة والأرشفة', when: 'للمواقع الكبيرة والمنصات التي تحتاج تفاعلاً متقدماً مع ظهور قوي في جوجل.', why: 'صفحات جاهزة لمحركات البحث مع أداء سريع وقابلية عالية للتوسع المستقبلي.' },
      en: { role: 'High-Speed Full-Stack Web Framework', when: 'For large websites and portals needing rich interactivity plus top Google indexing.', why: 'Search-ready server rendering paired with fast browsing and clean scalability.' }
    },
    node: {
      ar: { role: 'خادم العمليات وربط الأنظمة (APIs)', when: 'عند ربط الموقع بتطبيق موبايل أو بوابات دفع وشحن وأنظمة خارجية.', why: 'استجابة سريعة للطلبات وقدرة مرنة على معالجة البيانات والربط البرمجي.' },
      en: { role: 'Backend Services & API Integrations', when: 'When syncing websites, mobile apps, payment gateways, and shipping APIs.', why: 'Fast request handling and reliable data flow across all connected business tools.' }
    },
    wordpress: {
      ar: { role: 'إدارة المحتوى والمواقع المؤسسية المرنة', when: 'للشركات التي تريد تعديل المقالات والصفحات والخدمات بنفسها يومياً.', why: 'لوحة تحكم سهلة لا تتطلب مبرمجاً للتعديلات اليومية مع سرعة في الإطلاق.' },
      en: { role: 'Flexible Content & Corporate Management', when: 'For companies updating articles, pages, and service listings regularly.', why: 'Easy self-service editing without technical skills and faster go-to-market.' }
    },
    woocommerce: {
      ar: { role: 'منظومة التجارة الإلكترونية وإدارة المتاجر', when: 'للمتاجر الإلكترونية التي تحتاج تصنيفات واضحة وسلة شراء وربط شحن.', why: 'إدارة سهلة للمنتجات والخصومات والطلبات بملكية كاملة لبيانات متجرك.' },
      en: { role: 'E-Commerce Storefront & Order Engine', when: 'For online brands needing structured catalogs, checkout, and shipping sync.', why: 'Complete control over products, promos, and orders with full store ownership.' }
    },
    mysql: {
      ar: { role: 'قاعدة البيانات المنظمة للمبيعات والعملاء', when: 'في الأنظمة الإدارية والمتاجر التي تحفظ سجلات الفواتير والمخزون.', why: 'حفظ دقيق ومنظم للبيانات يسهل استخراج التقارير الفورية بأمان.' },
      en: { role: 'Structured Relational Database Engine', when: 'In business systems and stores tracking invoices, stock, and customers.', why: 'Reliable, organized data integrity enabling fast, accurate management reporting.' }
    }
  };

  let activeTech = 'html';
  const roleEl = document.getElementById('techRoleVal');
  const whenEl = document.getElementById('techWhenVal');
  const whyEl = document.getElementById('techWhyVal');

  const renderTech = () => {
    const data = TECH_INFO[activeTech][getCurrentLang()];
    if (roleEl) roleEl.textContent = data.role;
    if (whenEl) whenEl.textContent = data.when;
    if (whyEl) whyEl.textContent = data.why;
  };
  window.gmtRefreshTech = renderTech;

  techBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    btn.addEventListener('click', () => {
      techBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      activeTech = btn.dataset.tech;
      renderTech();
    });
  });
}

/* === Work: Project Modal + Device Switcher + Focus Restoration === */
const modalBackdrop = document.getElementById('projectModal');
if (modalBackdrop) {
  const modalTitle = modalBackdrop.querySelector('[data-modal-title]');
  const modalCat = modalBackdrop.querySelector('[data-modal-cat]');
  const modalImg = modalBackdrop.querySelector('[data-modal-img]');
  const modalFrame = modalBackdrop.querySelector('.modal-frame');
  const modalOverview = modalBackdrop.querySelector('[data-modal-overview]');
  const modalChallenge = modalBackdrop.querySelector('[data-modal-challenge]');
  const modalSolution = modalBackdrop.querySelector('[data-modal-solution]');
  const modalServices = modalBackdrop.querySelector('[data-modal-services]');
  const modalImpact = modalBackdrop.querySelector('[data-modal-impact]');
  const closeBtn = modalBackdrop.querySelector('.modal-close');
  const deviceBtns = modalBackdrop.querySelectorAll('.device-btn');
  let lastTriggerEl = null;

  deviceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      deviceBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      if (modalFrame) modalFrame.classList.toggle('is-mobile', btn.dataset.device === 'mobile');
    });
  });

  const closeModal = () => {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  };

  document.querySelectorAll('[data-open-project]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.project-card');
      if (!card) return;
      lastTriggerEl = trigger;
      const suffix = getCurrentLang() === 'ar' ? 'Ar' : 'En';
      if (modalTitle) modalTitle.textContent = card.dataset[`title${suffix}`] || '';
      if (modalCat) modalCat.textContent = card.dataset[`cat${suffix}`] || '';
      if (modalImg) {
        modalImg.src = card.dataset.img || '';
        modalImg.alt = card.dataset[`title${suffix}`] || '';
      }
      if (modalOverview) modalOverview.textContent = card.dataset[`overview${suffix}`] || '';
      if (modalChallenge) modalChallenge.textContent = card.dataset[`challenge${suffix}`] || '';
      if (modalSolution) modalSolution.textContent = card.dataset[`solution${suffix}`] || '';
      if (modalServices) modalServices.textContent = card.dataset[`services${suffix}`] || '';
      if (modalImpact) {
        modalImpact.textContent = card.dataset[`impact${suffix}`] || (getCurrentLang() === 'ar'
          ? 'تنظيم مسار الطلب وتقليل الوقت الضائع في المتابعة اليدوية مع تجربة واضحة على كل الشاشات.'
          : 'Streamlined inquiry and order workflow reducing manual friction across all devices.');
      }
      if (modalFrame) modalFrame.classList.remove('is-mobile');
      deviceBtns.forEach((b) => {
        const isDesk = b.dataset.device === 'desktop';
        b.classList.toggle('active', isDesk);
        b.setAttribute('aria-pressed', String(isDesk));
      });
      modalBackdrop.classList.add('open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) closeModal();
  });
}

/* === Vision: Interactive Growth Roadmap Stepper === */
const roadmapSection = document.getElementById('roadmapSection');
if (roadmapSection) {
  const tabs = roadmapSection.querySelectorAll('.roadmap-tab');
  const rmTitle = document.getElementById('rmTitle');
  const rmDesc = document.getElementById('rmDesc');
  const rmList = document.getElementById('rmList');
  const rmImg = document.getElementById('rmImg');

  const ROADMAP_DATA = {
    '1': {
      img: 'css/p%20(2).jpg',
      ar: { title: 'التأسيس الرقمي والظهور الاحترافي', desc: 'نبني واجهة شركتك الرسمية أو متجرك الأول بسرعة تحميل عالية وهيكل يفهمه جوجل ويقنع الزائر بالتواصل.', list: ['هيكلة واضحة للخدمات والصفحات الأساسية', 'نموذج تواصل مباشر وربط بالواتساب', 'تهيئة SEO تقنية وخريطة موقع كاملة'] },
      en: { title: 'Digital Foundation & Search Visibility', desc: 'We launch your corporate website or storefront with fast loading speeds and a structure search engines index accurately.', list: ['Clear service architecture and core pages', 'Direct WhatsApp & quote-request funnels', 'Technical SEO tags and full XML sitemaps'] }
    },
    '2': {
      img: 'css/p%20(11).jpg',
      ar: { title: 'ربط الأنظمة وأتمتة التشغيل اليومي', desc: 'نوصل الموقع أو المتجر بقاعدة بيانات موحدة وإدارة للمخزون والفواتير والصلاحيات لمنع تكرار العمل اليدوي.', list: ['لوحة تحكم مركزية لمتابعة الطلبات والعملاء', 'توزيع الصلاحيات بين المبيعات والإدارة والمخازن', 'تقارير فورية توضح حالة الشغل دون ملفات متفرقة'] },
      en: { title: 'System Integration & Workflow Automation', desc: 'We connect your website or store to a central database managing inventory, billing, and team roles smoothly.', list: ['Centralized dashboard tracking orders and clients', 'Role-based permissions across sales and warehouses', 'Live reporting replacing fragmented spreadsheets'] }
    },
    '3': {
      img: 'css/ad%20(1).jpeg',
      ar: { title: 'التوسع وقراءة الأداء والحملات المدروسة', desc: 'نربط المنصة بمؤشرات القياس وحملات التسويق الرقمي وتطبيقات الموبايل لتحويل الزيارات المستمرة إلى نمو مستدام.', list: ['متابعة أداء الحملات وتوجيه الميزانية للجمهور الأنسب', 'تطوير خصائص جديدة وإضافة فروع بمرونة كاملة', 'صيانة وقائية ومراقبة استقرار طوال العام'] },
      en: { title: 'Scalable Growth & Performance Analytics', desc: 'We pair your platform with campaign analytics, technical optimization, and mobile tools for sustainable expansion.', list: ['Campaign tracking directing budget to real audiences', 'Modular expansion for new branches and features', 'Year-round preventive maintenance and uptime monitoring'] }
    }
  };

  let activeStep = '1';
  const renderRoadmap = () => {
    const lang = getCurrentLang();
    const d = ROADMAP_DATA[activeStep];
    const t = d[lang];
    if (rmTitle) rmTitle.textContent = t.title;
    if (rmDesc) rmDesc.textContent = t.desc;
    if (rmList) rmList.innerHTML = t.list.map((i) => `<li>${i}</li>`).join('');
    if (rmImg) {
      rmImg.src = d.img;
      rmImg.alt = t.title;
    }
  };
  window.gmtRefreshRoadmap = renderRoadmap;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeStep = tab.dataset.rmStep;
      renderRoadmap();
    });
  });
}

/* === Contact: Quick Briefs, One-Click Copy Toast & WhatsApp Submit === */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const serviceSelect = document.getElementById('serviceType');
  const detailsArea = document.getElementById('projectDetails');
  const quickBtns = document.querySelectorAll('.quick-brief-btn');
  const copyBtns = document.querySelectorAll('.copy-btn');

  const toast = document.createElement('div');
  toast.className = 'toast-notice';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };

  copyBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copyVal || '';
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        const dict = (window.GMT_I18N && window.GMT_I18N[getCurrentLang()]) || {};
        showToast(`${dict['ct.copied'] || 'تم النسخ!'} (${val})`);
      } catch (_) {}
    });
  });

  const QUICK_BRIEFS = {
    website: {
      ar: 'أحتاج موقع شركة احترافي يعرض خدماتنا وسابقة أعمالنا، مع نموذج تواصل مباشر ومهيأ للظهور في جوجل.',
      en: 'I need a professional corporate website showcasing our services and portfolio, SEO-ready with direct contact funnels.'
    },
    store: {
      ar: 'أرغب في إنشاء متجر إلكتروني متكامل لإدارة المنتجات والطلبات والربط مع الشحن والدفع الإلكتروني.',
      en: 'I want to launch an e-commerce store to manage products and orders with shipping and payment integration.'
    },
    erp: {
      ar: 'نحتاج نظام ERP / CRM مخصص لتنظيم العملاء والمبيعات والمخازن والفواتير وصلاحيات الموظفين في مكان واحد.',
      en: 'We need a custom ERP / CRM system unifying clients, sales, stock, invoices, and team permissions.'
    },
    marketing: {
      ar: 'لدينا موقع قائم ونرغب في تحسين سرعته وظهوره في البحث مع إدارة حملات إعلانية واضحة النتائج.',
      en: 'We have an existing site and want to improve speed, Google SEO visibility, and ad campaign performance.'
    }
  };

  quickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      quickBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const key = btn.dataset.qb;
      if (serviceSelect && key) serviceSelect.value = key;
      if (detailsArea && QUICK_BRIEFS[key]) {
        detailsArea.value = QUICK_BRIEFS[key][getCurrentLang()];
        detailsArea.focus();
      }
    });
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const phone = document.getElementById('clientPhone').value.trim();
    const service = serviceSelect.options[serviceSelect.selectedIndex]?.textContent.trim() || '';
    const details = detailsArea.value.trim();
    if (!name || !phone || !serviceSelect.value) return;

    const isAr = getCurrentLang() === 'ar';
    const lines = isAr
      ? ['مرحباً فريق GMT Web، أرغب في طلب عرض سعر:', `الاسم: ${name}`, `رقم الموبايل: ${phone}`, `نوع الخدمة: ${service}`, details ? `تفاصيل المشروع: ${details}` : ''].filter(Boolean)
      : ['Hello GMT Web team, I would like to request a quote:', `Name: ${name}`, `Mobile: ${phone}`, `Service: ${service}`, details ? `Project Details: ${details}` : ''].filter(Boolean);

    window.open(`https://wa.me/201149364431?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  });
}

/* === Count-Up Numbers === */
document.querySelectorAll('.nx-num').forEach((el) => {
  const to = Number(el.dataset.to) || 0;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  if (still) { el.textContent = String(to); return; }
  el.textContent = '0';
  new IntersectionObserver((entries, obs) => {
    if (!entries[0].isIntersecting) return;
    obs.disconnect();
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / 1300, 1);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.4 }).observe(el);
});

/* === Init Language & Smooth Animated Switcher === */
applyLanguage(getCurrentLang());

let isLangSwitching = false;

const switchLanguageAnimated = (nextLang) => {
  if (isLangSwitching) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyLanguage(nextLang);
    if (typeof window.gmtSetVoiceLanguage === 'function') {
      window.gmtSetVoiceLanguage(nextLang, true);
    }
    return;
  }

  isLangSwitching = true;
  const root = document.documentElement;
  const toggles = document.querySelectorAll('.lang-toggle');

  toggles.forEach((b) => b.classList.add('is-spinning'));
  root.classList.add('lang-anim-active');
  void root.offsetWidth;
  root.classList.add('lang-anim-out');

  setTimeout(() => {
    applyLanguage(nextLang);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove('lang-anim-out');
        if (typeof window.gmtSetVoiceLanguage === 'function') {
          window.gmtSetVoiceLanguage(nextLang, true);
        }
      });
    });

    setTimeout(() => {
      root.classList.remove('lang-anim-active');
      toggles.forEach((b) => b.classList.remove('is-spinning'));
      isLangSwitching = false;
    }, 380);
  }, 210);
};

document.querySelectorAll('.lang-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = getCurrentLang() === 'ar' ? 'en' : 'ar';
    switchLanguageAnimated(next);
  });
});