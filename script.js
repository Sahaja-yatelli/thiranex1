/**
 * Personal Portfolio - Accessibility & Interaction Script
 * Handles: mobile nav, form validation, tab filters, keyboard navigation
 * WCAG 2.1 AA Compliant
 */

(function () {
  'use strict';

  /* ============================================
     Mobile Navigation Toggle
     ============================================ */
  function initMobileNav() {
    const toggleBtn = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.main-nav');
    if (!toggleBtn || !nav) return;

    toggleBtn.addEventListener('click', function () {
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!isExpanded));
      nav.setAttribute('data-visible', String(!isExpanded));

      // Focus first link when menu opens
      if (!isExpanded) {
        const firstLink = nav.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.getAttribute('data-visible') === 'true') {
        toggleBtn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('data-visible', 'false');
        toggleBtn.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (
        nav.getAttribute('data-visible') === 'true' &&
        !nav.contains(e.target) &&
        !toggleBtn.contains(e.target)
      ) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('data-visible', 'false');
      }
    });
  }

  /* ============================================
     Accessible Contact Form Validation
     ============================================ */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const liveStatus = document.getElementById('form-live-status');
    const statusContainer = document.getElementById('form-status');
    const messageField = document.getElementById('message');
    const charCount = document.getElementById('message-count');
    const submitBtn = document.getElementById('submit-btn');

    // Character counter for textarea
    if (messageField && charCount) {
      messageField.addEventListener('input', function () {
        const len = this.value.length;
        charCount.textContent = len + ' / 2000 characters';

        // Announce at milestones for screen readers
        if (len > 0 && len % 500 === 0) {
          announceToScreenReader(len + ' characters entered out of 2000.');
        }
      });
    }

    // Validate individual field
    function validateField(field) {
      const errorEl = document.getElementById(field.getAttribute('aria-describedby')?.split(' ').find(id => id.endsWith('-error')));

      let isValid = true;

      if (field.hasAttribute('required') && !field.value.trim()) {
        isValid = false;
      }

      if (field.type === 'email' && field.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        isValid = emailRegex.test(field.value.trim());
      }

      if (field.tagName === 'TEXTAREA' && field.hasAttribute('minlength')) {
        const min = parseInt(field.getAttribute('minlength'), 10);
        if (field.value.trim().length > 0 && field.value.trim().length < min) {
          isValid = false;
        }
      }

      field.setAttribute('aria-invalid', String(!isValid));

      if (errorEl) {
        errorEl.style.display = isValid ? 'none' : 'block';
      }

      return isValid;
    }

    // Validate radio group
    function validateRadioGroup() {
      const radios = form.querySelectorAll('input[name="inquiryType"]');
      const checked = form.querySelector('input[name="inquiryType"]:checked');
      const errorEl = document.getElementById('inquiry-error');
      const isValid = !!checked;

      if (errorEl) {
        errorEl.style.display = isValid ? 'none' : 'block';
      }

      return isValid;
    }

    // Validate consent checkbox
    function validateConsent() {
      const consent = document.getElementById('consent');
      const errorEl = document.getElementById('consent-error');
      if (!consent) return true;

      const isValid = consent.checked;
      if (errorEl) {
        errorEl.style.display = isValid ? 'none' : 'block';
      }
      return isValid;
    }

    // Real-time validation on blur
    const fields = form.querySelectorAll('input, textarea');
    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        if (this.name !== 'inquiryType' && this.id !== 'consent') {
          validateField(this);
        }
      });

      // Clear error on input
      field.addEventListener('input', function () {
        if (this.getAttribute('aria-invalid') === 'true') {
          validateField(this);
        }
      });
    });

    // Announce message to screen reader via live region
    function announceToScreenReader(message) {
      if (liveStatus) {
        liveStatus.textContent = '';
        // Small delay to ensure screen reader picks up the change
        setTimeout(function () {
          liveStatus.textContent = message;
        }, 100);
      }
    }

    // Form submission
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      let allValid = true;
      const firstInvalidField = null;

      // Validate all required text/email/url/tel inputs
      const textFields = form.querySelectorAll('input[required]:not([type="radio"]):not([type="checkbox"]), textarea[required]');
      textFields.forEach(function (field) {
        if (!validateField(field)) {
          allValid = false;
        }
      });

      // Validate radio group
      if (!validateRadioGroup()) {
        allValid = false;
      }

      // Validate consent
      if (!validateConsent()) {
        allValid = false;
      }

      if (!allValid) {
        // Focus first invalid field
        const firstInvalid = form.querySelector('[aria-invalid="true"], .error-message[style*="block"]');
        if (firstInvalid) {
          const fieldToFocus = firstInvalid.tagName === 'INPUT' || firstInvalid.tagName === 'TEXTAREA'
            ? firstInvalid
            : firstInvalid.previousElementSibling;
          if (fieldToFocus && (fieldToFocus.tagName === 'INPUT' || fieldToFocus.tagName === 'TEXTAREA')) {
            fieldToFocus.focus();
          }
        }

        announceToScreenReader('Form has errors. Please review the highlighted fields and correct them.');

        if (statusContainer) {
          statusContainer.innerHTML = '<div class="form-status form-status--error" role="alert">Please correct the errors above and try again.</div>';
        }
        return;
      }

      // Simulate submission (replace with actual API call)
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        submitBtn.setAttribute('aria-busy', 'true');
      }

      setTimeout(function () {
        // Success
        announceToScreenReader('Your message has been sent successfully. Thank you for reaching out!');

        if (statusContainer) {
          statusContainer.innerHTML = '<div class="form-status form-status--success" role="status">Thank you! Your message has been sent successfully. I\'ll get back to you within 24 hours.</div>';
        }

        form.reset();

        // Reset character counter
        if (charCount) {
          charCount.textContent = '0 / 2000 characters';
        }

        // Reset all aria-invalid states
        form.querySelectorAll('[aria-invalid]').forEach(function (el) {
          el.setAttribute('aria-invalid', 'false');
        });

        // Hide all error messages
        form.querySelectorAll('.error-message').forEach(function (el) {
          el.style.display = 'none';
        });

        // Re-enable submit button
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg> Send Message';
          submitBtn.setAttribute('aria-busy', 'false');
        }

        // Focus status message
        if (statusContainer) {
          statusContainer.focus();
        }
      }, 1500);
    });

    // Reset handler
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        setTimeout(function () {
          // Reset aria-invalid and error messages
          form.querySelectorAll('[aria-invalid]').forEach(function (el) {
            el.setAttribute('aria-invalid', 'false');
          });
          form.querySelectorAll('.error-message').forEach(function (el) {
            el.style.display = 'none';
          });
          if (charCount) {
            charCount.textContent = '0 / 2000 characters';
          }
          if (statusContainer) {
            statusContainer.innerHTML = '';
          }
          announceToScreenReader('Form has been cleared.');
        }, 10);
      });
    }
  }

  /* ============================================
     Project Filter Tabs (Accessible Tab Pattern)
     ============================================ */
  function initProjectFilters() {
    const tablist = document.querySelector('[role="tablist"]');
    if (!tablist) return;

    const tabs = tablist.querySelectorAll('[role="tab"]');
    const panel = document.getElementById('panel-all');
    if (!tabs.length || !panel) return;

    const projects = panel.querySelectorAll('article[data-category]');

    function activateTab(selectedTab) {
      // Deactivate all
      tabs.forEach(function (tab) {
        tab.setAttribute('aria-selected', 'false');
        tab.setAttribute('tabindex', '-1');
        tab.classList.remove('btn-primary');
        tab.classList.add('btn-outline');
      });

      // Activate selected
      selectedTab.setAttribute('aria-selected', 'true');
      selectedTab.setAttribute('tabindex', '0');
      selectedTab.classList.remove('btn-outline');
      selectedTab.classList.add('btn-primary');
      selectedTab.focus();

      // Filter projects
      const category = selectedTab.id.replace('tab-', '');

      projects.forEach(function (project) {
        if (category === 'all' || project.getAttribute('data-category') === category) {
          project.style.display = '';
          project.removeAttribute('hidden');
        } else {
          project.style.display = 'none';
          project.setAttribute('hidden', '');
        }
      });

      // Announce filter result
      const visibleCount = Array.from(projects).filter(function (p) {
        return p.style.display !== 'none';
      }).length;

      const liveRegion = document.getElementById('form-live-status');
      if (liveRegion) {
        liveRegion.textContent = 'Showing ' + visibleCount + ' project' + (visibleCount !== 1 ? 's' : '') + '.';
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activateTab(this);
      });

      // Keyboard navigation within tab list
      tab.addEventListener('keydown', function (e) {
        const index = Array.from(tabs).indexOf(this);
        let newIndex;

        switch (e.key) {
          case 'ArrowRight':
          case 'ArrowDown':
            e.preventDefault();
            newIndex = (index + 1) % tabs.length;
            activateTab(tabs[newIndex]);
            break;
          case 'ArrowLeft':
          case 'ArrowUp':
            e.preventDefault();
            newIndex = (index - 1 + tabs.length) % tabs.length;
            activateTab(tabs[newIndex]);
            break;
          case 'Home':
            e.preventDefault();
            activateTab(tabs[0]);
            break;
          case 'End':
            e.preventDefault();
            activateTab(tabs[tabs.length - 1]);
            break;
        }
      });
    });
  }

  /* ============================================
     Focus Management: Smooth scroll + focus
     ============================================ */
  function initFocusManagement() {
    // When anchor links are clicked, move focus to target
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href').substring(1);
        const target = document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      });
    });
  }

  /* ============================================
     Reduced Motion Detection
     ============================================ */
  function initReducedMotion() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (prefersReducedMotion.matches) {
      document.documentElement.style.scrollBehavior = 'auto';
    }

    prefersReducedMotion.addEventListener('change', function (e) {
      document.documentElement.style.scrollBehavior = e.matches ? 'auto' : 'smooth';
    });
  }

  /* ============================================
     Initialize Everything on DOM Ready
     ============================================ */
  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initContactForm();
    initProjectFilters();
    initFocusManagement();
    initReducedMotion();
  });

})();
