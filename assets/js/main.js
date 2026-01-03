/**
 * La Maison Rouge - Restaurant Website
 * Custom JavaScript with Vanilla JS
 */

(function() {
  'use strict';

  // ========== DOM Ready ==========
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    preloader();
    navigation();
    scrollEffects();
    menuFilter();
    specialsTabs();
    eventsSlider();
    testimonialsSlider();
    lightbox();
    floorPlanSelection();
    forms();
    revealAnimations();
  }

  // ========== Preloader ==========
  function preloader() {
    const preloaderEl = document.getElementById('preloader');
    
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloaderEl.classList.add('loaded');
        setTimeout(() => {
          preloaderEl.remove();
        }, 600);
      }, 800);
    });
  }

  // ========== Navigation ==========
  function navigation() {
    const header = document.getElementById('header');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');

    // Mobile nav toggle
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
      document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close mobile nav on link click
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Header scroll effect
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;
      
      if (currentScroll > 100) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
      
      lastScroll = currentScroll;
    });

    // Active nav link on scroll
    const sections = document.querySelectorAll('section[id]');
    
    function updateActiveNav() {
      const scrollY = window.pageYOffset;
      
      sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 150;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-menu a[href="#${sectionId}"]`);
        
        if (navLink) {
          if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => link.classList.remove('active'));
            navLink.classList.add('active');
          }
        }
      });
    }
    
    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav();
  }

  // ========== Scroll Effects ==========
  function scrollEffects() {
    const scrollTopBtn = document.getElementById('scroll-top');
    
    // Show/hide scroll to top button
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 300) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    });
    
    // Scroll to top
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: 'smooth'
          });
        }
      });
    });
  }

  // ========== Menu Filter ==========
  function menuFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filter = btn.dataset.filter;
        
        // Filter menu items with animation
        menuItems.forEach((item, index) => {
          const category = item.dataset.category;
          const shouldShow = filter === 'all' || category === filter;
          
          if (shouldShow) {
            item.classList.remove('hidden');
            item.style.animation = `fadeInUp 0.4s ease ${index * 0.05}s forwards`;
          } else {
            item.classList.add('hidden');
          }
        });
      });
    });
  }

  // Add fadeInUp animation keyframes
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(styleSheet);

  // ========== Specials Tabs ==========
  function specialsTabs() {
    const tabs = document.querySelectorAll('.special-tab');
    const panes = document.querySelectorAll('.special-pane');
    
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetId = tab.dataset.tab;
        
        // Update active tab
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Update active pane
        panes.forEach(pane => {
          pane.classList.remove('active');
          if (pane.id === targetId) {
            pane.classList.add('active');
          }
        });
      });
    });
  }

  // ========== Events Slider ==========
  function eventsSlider() {
    const track = document.querySelector('.events-track');
    const slides = document.querySelectorAll('.event-slide');
    const prevBtn = document.querySelector('.event-prev');
    const nextBtn = document.querySelector('.event-next');
    const dots = document.querySelectorAll('.event-dot');
    
    if (!track || slides.length === 0) return;
    
    let currentSlide = 0;
    let autoplayInterval;
    
    function goToSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      
      currentSlide = index;
      
      // Update slide positions
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentSlide);
      });
      
      // Move track
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      
      // Update dots
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    }
    
    function nextSlide() {
      goToSlide(currentSlide + 1);
    }
    
    function prevSlide() {
      goToSlide(currentSlide - 1);
    }
    
    function startAutoplay() {
      autoplayInterval = setInterval(nextSlide, 5000);
    }
    
    function stopAutoplay() {
      clearInterval(autoplayInterval);
    }
    
    // Event listeners
    nextBtn.addEventListener('click', () => {
      nextSlide();
      stopAutoplay();
      startAutoplay();
    });
    
    prevBtn.addEventListener('click', () => {
      prevSlide();
      stopAutoplay();
      startAutoplay();
    });
    
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        goToSlide(index);
        stopAutoplay();
        startAutoplay();
      });
    });
    
    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoplay();
    }, { passive: true });
    
    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
      startAutoplay();
    }, { passive: true });
    
    function handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;
      
      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      }
    }
    
    // Initialize
    goToSlide(0);
    startAutoplay();
  }

  // ========== Testimonials Slider ==========
  function testimonialsSlider() {
    const track = document.querySelector('.testimonials-track');
    const cards = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.querySelector('.testimonial-prev');
    const nextBtn = document.querySelector('.testimonial-next');
    
    if (!track || cards.length === 0) return;
    
    let currentIndex = 0;
    let cardsPerView = getCardsPerView();
    
    function getCardsPerView() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 992) return 2;
      return 3;
    }
    
    function updateSlider() {
      cardsPerView = getCardsPerView();
      const maxIndex = Math.max(0, cards.length - cardsPerView);
      currentIndex = Math.min(currentIndex, maxIndex);
      
      const cardWidth = cards[0].offsetWidth;
      const gap = 32; // var(--space-md)
      const offset = currentIndex * (cardWidth + gap);
      
      track.style.transform = `translateX(-${offset}px)`;
    }
    
    function nextSlide() {
      const maxIndex = Math.max(0, cards.length - cardsPerView);
      currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
      updateSlider();
    }
    
    function prevSlide() {
      const maxIndex = Math.max(0, cards.length - cardsPerView);
      currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
      updateSlider();
    }
    
    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);
    
    // Handle resize
    window.addEventListener('resize', debounce(updateSlider, 100));
    
    // Auto advance
    setInterval(nextSlide, 6000);
    
    // Initialize
    updateSlider();
  }

  // ========== Lightbox ==========
  function lightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = lightbox.querySelector('img');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    if (!lightbox || galleryItems.length === 0) return;
    
    let currentIndex = 0;
    const images = Array.from(galleryItems).map(item => item.querySelector('img').src);
    
    function openLightbox(index) {
      currentIndex = index;
      lightboxImg.src = images[currentIndex];
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
    
    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
    
    function nextImage() {
      currentIndex = (currentIndex + 1) % images.length;
      lightboxImg.src = images[currentIndex];
    }
    
    function prevImage() {
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      lightboxImg.src = images[currentIndex];
    }
    
    // Event listeners
    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index));
    });
    
    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', nextImage);
    prevBtn.addEventListener('click', prevImage);
    
    // Close on backdrop click
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      
      switch(e.key) {
        case 'Escape':
          closeLightbox();
          break;
        case 'ArrowRight':
          nextImage();
          break;
        case 'ArrowLeft':
          prevImage();
          break;
      }
    });
  }

  // ========== Floor Plan Table Selection ==========
  function floorPlanSelection() {
    const tables = document.querySelectorAll('.table:not(.occupied), .bar-stool:not(.occupied)');
    const reservationModal = document.getElementById('reservation-modal');
    const modalClose = document.getElementById('reservation-modal-close');
    const selectedTableInput = document.getElementById('selected-table');
    const guestsInput = document.getElementById('res-guests');
    const dateInput = document.getElementById('res-date');
    
    if (!tables.length || !reservationModal) return;
    
    // Set minimum date to today
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
      dateInput.value = today;
    }
    
    function getTableType(tableId) {
      const prefix = tableId.charAt(0);
      const types = {
        'W': 'Window Seating',
        'C': 'Center Dining',
        'I': 'Intimate Corner',
        'P': 'Private Dining Room',
        'O': 'Outdoor Patio',
        'B': 'Bar Seating'
      };
      return types[prefix] || 'Dining Area';
    }
    
    function openReservationModal(table) {
      const tableId = table.dataset.table;
      const seats = table.dataset.seats;
      const tableType = getTableType(tableId);
      
      // Update modal display
      document.getElementById('modal-table-id').textContent = tableId;
      document.getElementById('modal-table-seats').textContent = seats;
      document.getElementById('modal-table-location').textContent = tableType;
      
      // Update hidden input
      if (selectedTableInput) {
        selectedTableInput.value = tableId;
      }
      
      // Set default guests to table capacity
      if (guestsInput) {
        guestsInput.value = seats;
        guestsInput.max = seats;
      }
      
      // Highlight selected table
      document.querySelectorAll('.table.selected, .bar-stool.selected').forEach(t => {
        t.classList.remove('selected');
      });
      table.classList.add('selected');
      
      // Show modal
      reservationModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      
      // Focus first input
      setTimeout(() => {
        const firstInput = document.getElementById('res-name');
        if (firstInput) firstInput.focus();
      }, 300);
    }
    
    function closeReservationModal() {
      reservationModal.classList.remove('active');
      document.body.style.overflow = '';
      
      // Remove selection highlight
      document.querySelectorAll('.table.selected, .bar-stool.selected').forEach(t => {
        t.classList.remove('selected');
      });
    }
    
    // Table click handlers
    tables.forEach(table => {
      table.addEventListener('click', () => {
        openReservationModal(table);
      });
      
      // Add hover tooltip
      table.addEventListener('mouseenter', () => {
        const tableId = table.dataset.table;
        const seats = table.dataset.seats;
        table.setAttribute('title', `Click to reserve Table ${tableId} (${seats} seats)`);
      });
    });
    
    // Close modal handlers
    if (modalClose) {
      modalClose.addEventListener('click', closeReservationModal);
    }
    
    reservationModal.addEventListener('click', (e) => {
      if (e.target === reservationModal) {
        closeReservationModal();
      }
    });
    
    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && reservationModal.classList.contains('active')) {
        closeReservationModal();
      }
    });
    
    // Make close function available globally
    window.closeReservationModal = closeReservationModal;
    
    // Add visual pulse animation to available tables
    const style = document.createElement('style');
    style.textContent = `
      @keyframes tablePulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(201, 169, 89, 0.4); }
        50% { box-shadow: 0 0 0 8px rgba(201, 169, 89, 0); }
      }
      
      .table:not(.occupied):not(.selected) .table-top,
      .bar-stool:not(.occupied):not(.selected) {
        animation: tablePulse 2s ease-in-out infinite;
      }
      
      .table:hover:not(.occupied) .table-top,
      .bar-stool:hover:not(.occupied) {
        animation: none;
      }
    `;
    document.head.appendChild(style);
  }

  // ========== Forms ==========
  function forms() {
    const reservationForm = document.getElementById('reservation-form');
    const contactForm = document.getElementById('contact-form');
    const newsletterForm = document.getElementById('newsletter-form');
    
    // Floating labels
    document.querySelectorAll('.form-group input, .form-group textarea').forEach(input => {
      // Check initial state
      if (input.value) {
        input.nextElementSibling.classList.add('active');
      }
      
      input.addEventListener('focus', () => {
        input.nextElementSibling.classList.add('active');
      });
      
      input.addEventListener('blur', () => {
        if (!input.value) {
          input.nextElementSibling.classList.remove('active');
        }
      });
    });
    
    // Form submission handlers
    function handleFormSubmit(form, successMessage) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        
        // Show loading state
        btn.textContent = 'Sending...';
        btn.disabled = true;
        
        // Simulate form submission (replace with actual API call)
        setTimeout(() => {
          btn.textContent = 'Success!';
          btn.style.background = '#28a745';
          
          // Show success notification
          showNotification(successMessage, 'success');
          
          // Reset form
          setTimeout(() => {
            form.reset();
            btn.textContent = originalText;
            btn.style.background = '';
            btn.disabled = false;
            
            // Reset floating labels
            form.querySelectorAll('.form-group label').forEach(label => {
              if (!label.classList.contains('always-active')) {
                label.classList.remove('active');
              }
            });
          }, 2000);
        }, 1500);
      });
    }
    
    if (reservationForm) {
      handleFormSubmit(reservationForm, 'Your reservation request has been sent! We\'ll confirm via email within 24 hours.');
    }
    
    if (contactForm) {
      handleFormSubmit(contactForm, 'Thank you for your message! We\'ll get back to you soon.');
    }
    
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = newsletterForm.querySelector('input');
        const btn = newsletterForm.querySelector('button');
        
        btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        
        showNotification('Thank you for subscribing!', 'success');
        
        setTimeout(() => {
          input.value = '';
          btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';
        }, 2000);
      });
    }
  }

  // ========== Notification System ==========
  function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <span>${message}</span>
      <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add styles if not already added
    if (!document.getElementById('notification-styles')) {
      const styles = document.createElement('style');
      styles.id = 'notification-styles';
      styles.textContent = `
        .notification {
          position: fixed;
          top: 100px;
          right: 20px;
          padding: 1rem 1.5rem;
          background: #1a1a1a;
          border-left: 4px solid #C9A959;
          color: #fff;
          border-radius: 4px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          gap: 1rem;
          z-index: 9999;
          animation: slideInRight 0.4s ease;
        }
        .notification-success {
          border-left-color: #28a745;
        }
        .notification-error {
          border-left-color: #dc3545;
        }
        .notification button {
          background: none;
          border: none;
          color: rgba(255,255,255,0.5);
          font-size: 1.5rem;
          cursor: pointer;
          line-height: 1;
        }
        .notification button:hover {
          color: #fff;
        }
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `;
      document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      notification.style.animation = 'slideInRight 0.4s ease reverse';
      setTimeout(() => notification.remove(), 400);
    }, 5000);
  }

  // ========== Reveal Animations (Intersection Observer) ==========
  function revealAnimations() {
    const reveals = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });
      
      reveals.forEach(el => observer.observe(el));
    } else {
      // Fallback for older browsers
      reveals.forEach(el => el.classList.add('revealed'));
    }
  }

  // ========== Utility Functions ==========
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

})();





