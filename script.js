/* ==========================================================================
   Deep Melody Unisex Salon & Spa - Interactive Logic Script
   Features: Parallax control, scroll fade-up, swipe slider, booking form.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. Sticky Header & Glassmorphic Scroll Effect
    // ==========================================
    const header = document.getElementById('main-header');
    
    const handleHeaderScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    // Run on load and on scroll
    handleHeaderScroll();
    window.addEventListener('scroll', handleHeaderScroll);


    // ==========================================
    // 2. Mobile Responsive Sliding Navigation
    // ==========================================
    const menuToggle = document.getElementById('menu-toggle');
    const navbar = document.getElementById('navbar');
    const navMenu = navbar.querySelector('.nav-menu');
    const navLinks = navbar.querySelectorAll('.nav-link, .header-btn');
    
    const toggleMenu = () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        menuToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Lock body scrolling when menu is open
        if (!isExpanded) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };
    
    menuToggle.addEventListener('click', toggleMenu);
    
    // Close mobile menu when clicking nav links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    // Close mobile menu on window resize if open
    window.addEventListener('resize', () => {
        if (window.innerWidth > 991 && navMenu.classList.contains('active')) {
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });


    // ==========================================
    // 3. Intersection Observer Scroll Fade-Up
    // ==========================================
    const scrollAnimateElements = document.querySelectorAll('.scroll-animate');
    
    const animationOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                // Unobserve once animation triggers
                observer.unobserve(entry.target);
            }
        });
    }, animationOptions);
    
    scrollAnimateElements.forEach(el => {
        scrollObserver.observe(el);
    });


    // ==========================================
    // 4. Premium Swipe-friendly Reviews Slider
    // ==========================================
    const sliderViewport = document.getElementById('slider-viewport');
    const sliderTrack = document.getElementById('slider-track');
    const slides = Array.from(document.querySelectorAll('.review-slide'));
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    const dotsContainer = document.getElementById('slider-dots');
    
    let currentIndex = 0;
    let autoPlayTimer = null;
    const autoPlayInterval = 5000; // 5 seconds
    
    // Touch/Swipe Gesture State Variables
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let isDragging = false;
    let animationID = 0;
    
    // Initialize slider dots
    const createDots = () => {
        dotsContainer.innerHTML = '';
        slides.forEach((_, idx) => {
            const dot = document.createElement('button');
            dot.classList.add('slider-dot');
            if (idx === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Go to review slide ${idx + 1}`);
            dot.addEventListener('click', () => {
                goToSlide(idx);
                resetAutoPlay();
            });
            dotsContainer.appendChild(dot);
        });
    };
    
    // Main transition execution logic
    const goToSlide = (index) => {
        // Wrap around bounds
        if (index < 0) {
            currentIndex = slides.length - 1;
        } else if (index >= slides.length) {
            currentIndex = 0;
        } else {
            currentIndex = index;
        }
        
        // Apply slider displacement
        const offset = -currentIndex * 100;
        sliderTrack.style.transform = `translateX(${offset}%)`;
        
        // Update dots visual state
        const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));
        dots.forEach((dot, idx) => {
            if (idx === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    };
    
    // Autoplay routines
    const startAutoPlay = () => {
        autoPlayTimer = setInterval(() => {
            goToSlide(currentIndex + 1);
        }, autoPlayInterval);
    };
    
    const stopAutoPlay = () => {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
    };
    
    const resetAutoPlay = () => {
        stopAutoPlay();
        startAutoPlay();
    };
    
    // Prev/Next Click Bindings
    prevBtn.addEventListener('click', () => {
        goToSlide(currentIndex - 1);
        resetAutoPlay();
    });
    
    nextBtn.addEventListener('click', () => {
        goToSlide(currentIndex + 1);
        resetAutoPlay();
    });
    
    // Pause autoplay on hovering reviewer controls
    sliderViewport.addEventListener('mouseenter', stopAutoPlay);
    sliderViewport.addEventListener('mouseleave', startAutoPlay);
    
    // --- Mobile Touch Swiping Implementation ---
    
    const getPositionX = (event) => {
        return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
    };
    
    const touchStart = (index) => {
        return function (event) {
            isDragging = true;
            startX = getPositionX(event);
            stopAutoPlay();
            sliderTrack.style.transition = 'none'; // Instant response during drag
        };
    };
    
    const touchMove = (event) => {
        if (!isDragging) return;
        const currentX = getPositionX(event);
        const diffX = currentX - startX;
        const width = sliderViewport.clientWidth;
        
        // Calculate dynamic real-time offset
        const baseOffset = -currentIndex * width;
        const currentTranslationValue = baseOffset + diffX;
        
        sliderTrack.style.transform = `translateX(${currentTranslationValue}px)`;
    };
    
    const touchEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        
        const width = sliderViewport.clientWidth;
        sliderTrack.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        
        // Read end position to decide slide transition
        const currentMatrix = window.getComputedStyle(sliderTrack).transform;
        let finalTranslation = 0;
        
        if (currentMatrix && currentMatrix !== 'none') {
            const values = currentMatrix.split('(')[1].split(')')[0].split(',');
            // translation is at index 4 (X axis) in 2D transform matrix
            finalTranslation = parseFloat(values[4]);
        }
        
        const expectedBaseOffset = -currentIndex * width;
        const dragDistance = finalTranslation - expectedBaseOffset;
        
        // If dragged more than 20% of width, change slide
        const threshold = width * 0.2;
        
        if (dragDistance < -threshold) {
            // Dragged left -> Next slide
            goToSlide(currentIndex + 1);
        } else if (dragDistance > threshold) {
            // Dragged right -> Previous slide
            goToSlide(currentIndex - 1);
        } else {
            // Snap back to current
            goToSlide(currentIndex);
        }
        
        startAutoPlay();
    };
    
    // Add Mouse Drag support for desktops
    sliderViewport.addEventListener('mousedown', touchStart(currentIndex));
    sliderViewport.addEventListener('mousemove', touchMove);
    sliderViewport.addEventListener('mouseup', touchEnd);
    sliderViewport.addEventListener('mouseleave', touchEnd);
    
    // Add Touch Support for mobiles
    sliderViewport.addEventListener('touchstart', touchStart(currentIndex), { passive: true });
    sliderViewport.addEventListener('touchmove', touchMove, { passive: true });
    sliderViewport.addEventListener('touchend', touchEnd);
    
    // Initialize Slider Components
    createDots();
    startAutoPlay();


    // ==========================================
    // 5. Booking Form Validation & Submission
    // ==========================================
    const bookingForm = document.getElementById('booking-form');
    const feedbackBanner = document.getElementById('form-feedback');
    
    const showFeedback = (message, isSuccess = true) => {
        feedbackBanner.textContent = message;
        feedbackBanner.className = 'form-feedback'; // reset classes
        feedbackBanner.classList.add(isSuccess ? 'success' : 'error');
        feedbackBanner.style.display = 'block';
        
        // Smooth scroll to feedback message on mobile
        feedbackBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    
    bookingForm.addEventListener('submit', (event) => {
        event.preventDefault();
        
        const nameInput = document.getElementById('form-name');
        const phoneInput = document.getElementById('form-phone');
        const serviceSelect = document.getElementById('form-service');
        const datetimeInput = document.getElementById('form-datetime');
        
        // Clean previous states
        feedbackBanner.style.display = 'none';
        
        // Validation Rule 1: Full Name Length
        if (nameInput.value.trim().length < 3) {
            showFeedback('Please enter your full name (minimum 3 characters).', false);
            nameInput.focus();
            return;
        }
        
        // Validation Rule 2: Phone Format (Indian 10-digit check)
        const phoneRegex = /^[6-9]\d{9}$/;
        const cleanPhone = phoneInput.value.replace(/[\s-]/g, '');
        if (!phoneRegex.test(cleanPhone)) {
            showFeedback('Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.', false);
            phoneInput.focus();
            return;
        }
        
        // Validation Rule 3: Service Selected
        if (!serviceSelect.value) {
            showFeedback('Please select a wellness treatment from the dropdown.', false);
            serviceSelect.focus();
            return;
        }
        
        // Validation Rule 4: Booking Date/Time in past check
        if (!datetimeInput.value) {
            showFeedback('Please specify a preferred date and time for your booking.', false);
            datetimeInput.focus();
            return;
        }
        
        const selectedDate = new Date(datetimeInput.value);
        const currentDate = new Date();
        if (selectedDate < currentDate) {
            showFeedback('You cannot select an appointment time in the past. Please choose a future block.', false);
            datetimeInput.focus();
            return;
        }
        
        // Simulation: Successful submission state
        const submitButton = bookingForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Processing Booking...';
        
        setTimeout(() => {
            // Simulated absolute success
            showFeedback(`Thank you, ${nameInput.value.trim()}! Your reservation request for a ${serviceSelect.value} has been sent successfully. Our guest desk will reach out shortly to confirm your schedule.`, true);
            
            // Reset Form Fields
            bookingForm.reset();
            submitButton.disabled = false;
            submitButton.textContent = 'Book Now';
        }, 1500);
    });

});
