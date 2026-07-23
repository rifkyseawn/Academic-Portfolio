/* ==========================================================================
   Interactive JS Engine - Rifky Setiawan Portfolio
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initLanguage();
  initSmoothScroll();
  initCopyEmail();
});

/* --------------------------------------------------------------------------
   1. Theme Management (Light / Dark)
   -------------------------------------------------------------------------- */
function initTheme() {
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  // Preferred or saved theme (Default to dark for sleek high-tech feel if not saved)
  const savedTheme = localStorage.getItem('portfolio_theme') || 'dark';
  setTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = root.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
    });
  }
}

function setTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  localStorage.setItem('portfolio_theme', theme);

  const sunIcon = document.getElementById('icon-sun');
  const moonIcon = document.getElementById('icon-moon');

  if (sunIcon && moonIcon) {
    if (theme === 'dark') {
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'inline-block';
    } else {
      sunIcon.style.display = 'inline-block';
      moonIcon.style.display = 'none';
    }
  }
}

/* --------------------------------------------------------------------------
   2. Multi-Language Support (English / Indonesian / Japanese)
   -------------------------------------------------------------------------- */
function initLanguage() {
  const activeLangLabel = document.getElementById('active-lang');
  const langOptions = document.querySelectorAll('.lang-option');

  const savedLang = localStorage.getItem('portfolio_lang') || 'en';
  setLanguage(savedLang);

  langOptions.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.preventDefault();
      const chosenLang = opt.getAttribute('data-lang');
      if (chosenLang) {
        setLanguage(chosenLang);
      }
    });
  });
}

function setLanguage(lang) {
  const root = document.documentElement;
  root.setAttribute('lang', lang);
  localStorage.setItem('portfolio_lang', lang);

  // Update active badge text
  const activeLangLabel = document.getElementById('active-lang');
  if (activeLangLabel) {
    activeLangLabel.textContent = lang.toUpperCase();
  }

  // Translate all elements with data-en, data-id, or data-ja
  document.querySelectorAll('[data-en], [data-id], [data-ja]').forEach(el => {
    const translation = el.getAttribute(`data-${lang}`) || el.getAttribute('data-en');
    if (translation !== null) {
      el.innerHTML = translation;
    }
  });
}

/* --------------------------------------------------------------------------
   3. Smooth Scroll Navigation
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const navHeight = document.querySelector('.navbar')?.offsetHeight || 70;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Close mobile collapse navbar if open
        const navbarCollapse = document.getElementById('navContent');
        if (navbarCollapse && navbarCollapse.classList.contains('show')) {
          const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
          if (bsCollapse) bsCollapse.hide();
        }
      }
    });
  });

  // Active section scrollSpy highlighting
  window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;
    const navHeight = 90;

    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - navHeight;
      const sectionId = section.getAttribute('id');
      const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        correspondingLink?.classList.add('active');
      } else {
        correspondingLink?.classList.remove('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   4. Copy Email to Clipboard
   -------------------------------------------------------------------------- */
function initCopyEmail() {
  const copyBtn = document.getElementById('btn-copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = 'rifkysetiawan@mail.ugm.ac.id';
      navigator.clipboard.writeText(email).then(() => {
        const originalHtml = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fa-solid fa-check me-1"></i> Copied!';
        copyBtn.style.backgroundColor = '#10b981';
        copyBtn.style.color = '#ffffff';
        copyBtn.style.borderColor = '#10b981';

        setTimeout(() => {
          copyBtn.innerHTML = originalHtml;
          copyBtn.style.backgroundColor = '';
          copyBtn.style.color = '';
          copyBtn.style.borderColor = '';
        }, 2000);
      });
    });
  }
}