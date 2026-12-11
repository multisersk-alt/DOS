/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Student Registration & Inquiry Form Handler
 * ============================================================================
 * Handles validation, REST API / LocalStorage preview submission,
 * success alerts, and direct WhatsApp inquiry integration.
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '9779857058707';

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('form[data-dos-form]').forEach(attachFormHandler);
  });

  function attachFormHandler(form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors(form);

      const formType = form.getAttribute('data-dos-form'); // 'registration' | 'contact' | 'job'
      const data = Object.fromEntries(new FormData(form).entries());
      const errors = validateForm(data, formType);

      if (Object.keys(errors).length > 0) {
        showErrors(form, errors);
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      try {
        const endpointKey = formType === 'contact' ? 'contacts' : 'registrations';
        const storageKey = formType === 'contact' ? 'dos_contact_inquiries' : 'dos_student_registrations';

        const cleanPayload = {
          type: formType,
          fullName: sanitizeInput(data.fullName),
          mobile: sanitizeInput(data.mobile),
          email: sanitizeInput(data.email),
          course: sanitizeInput(data.course || data.subject || 'General Inquiry'),
          educationLevel: sanitizeInput(data.educationLevel || ''),
          preferredTime: sanitizeInput(data.preferredTime || ''),
          message: sanitizeInput(data.message || ''),
          status: 'New'
        };

        const result = await DOSApi.submitRecord(endpointKey, cleanPayload, storageKey);
        showSuccessBanner(form, cleanPayload, result.mode);
        form.reset();
      } catch (err) {
        showErrorBanner(form, 'Could not submit inquiry. Please call 9857058707 or try WhatsApp.');
        console.error(err);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });

    // Optional direct WhatsApp button inside forms
    const waBtn = form.querySelector('[data-whatsapp-submit]');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        const data = Object.fromEntries(new FormData(form).entries());
        const text = [
          'Hello DOS Multi Services Pvt. Ltd.,',
          `Name: ${data.fullName || 'Prospective Student'}`,
          `Phone: ${data.mobile || 'N/A'}`,
          `Interested In: ${data.course || data.subject || 'Training / Service'}`,
          data.preferredTime ? `Preferred Time: ${data.preferredTime}` : '',
          data.message ? `Message: ${data.message}` : ''
        ]
          .filter(Boolean)
          .join('\n');
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      });
    }
  }

  function sanitizeInput(str) {
    return String(str || '').trim().replace(/[<>]/g, '');
  }

  function validateForm(data, formType) {
    const errors = {};
    if (!data.fullName || data.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const mobileClean = (data.mobile || '').replace(/[\s\-+]/g, '');
    if (!/^(977)?(9[678]\d{8}|0\d{7,9}|\d{7,15})$/.test(mobileClean)) {
      errors.mobile = 'Please enter a valid mobile or phone number (e.g., 9857058707).';
    }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (formType === 'registration' && (!data.course || !data.course.trim())) {
      errors.course = 'Please select an interested course or service.';
    }
    return errors;
  }

  function clearErrors(form) {
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    form.querySelectorAll('.form-error').forEach((el) => (el.textContent = ''));
    form.querySelectorAll('.form-feedback').forEach((el) => el.remove());
  }

  function showErrors(form, errors) {
    Object.entries(errors).forEach(([field, msg]) => {
      const input = form.querySelector(`[name="${field}"]`);
      if (input) {
        input.classList.add('is-invalid');
        const errSpan = input.closest('.form-group')?.querySelector('.form-error');
        if (errSpan) errSpan.textContent = msg;
      }
    });
  }

  function showSuccessBanner(form, payload, mode) {
    const box = document.createElement('div');
    box.className = 'alert alert-success form-feedback';
    const waText = encodeURIComponent(
      `Namaste DOS Multi Services! I just submitted an inquiry.\nName: ${payload.fullName}\nCourse/Service: ${payload.course}\nMobile: ${payload.mobile}`
    );
    box.innerHTML = `
      <strong>Thank you, ${DOSApi.escapeHtml(payload.fullName)}!</strong> Your inquiry for
      <strong>${DOSApi.escapeHtml(payload.course)}</strong> has been recorded${mode === 'local-preview' ? ' (client preview mode — ready for backend API sync)' : ''}.
      Our Butwal admission desk will contact you on <strong>${DOSApi.escapeHtml(payload.mobile)}</strong>.
      <div class="mt-1">
        <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}">
          Continue on WhatsApp Now
        </a>
      </div>
    `;
    form.prepend(box);
  }

  function showErrorBanner(form, message) {
    const box = document.createElement('div');
    box.className = 'alert alert-danger form-feedback';
    box.textContent = message;
    form.prepend(box);
  }
})();
