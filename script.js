document.addEventListener('DOMContentLoaded', () => {

    // --- Preloader ---
    const preloader = document.querySelector('.preloader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 500);
        }, 500); // Small delay to let users see the beautiful preloader
    });

    // --- Navbar Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Mobile Menu Toggle ---
    const menuToggle = document.querySelector('.menu-toggle');
    const closeMenu = document.querySelector('.close-menu');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function toggleMenu() {
        mobileMenuOverlay.classList.toggle('active');
        document.body.style.overflow = mobileMenuOverlay.classList.contains('active') ? 'hidden' : '';
    }

    menuToggle.addEventListener('click', toggleMenu);
    closeMenu.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', toggleMenu);
    });

    // --- Smooth Scroll for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Adjust for fixed navbar height
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Number Counter Animation ---
    const statsSection = document.querySelector('.stats-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    let started = false;

    function startCounters() {
        statNumbers.forEach(number => {
            const target = +number.getAttribute('data-target');
            const increment = target / 100; // Adjust speed here
            let current = 0;

            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    number.innerText = Math.ceil(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    number.innerText = target + (target > 100 ? '+' : '');
                }
            };
            updateCounter();
        });
    }

    // --- Intersection Observer for Scroll Animations ---
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                
                // Trigger counters if stats section comes into view
                if (entry.target.classList.contains('stat-item') && !started) {
                    startCounters();
                    started = true;
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // --- Form Submission Prevention (for demo purposes) ---
    const bookingForm = document.getElementById('bookingForm');
    if(bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Extract the appointment details
            const appointmentDetails = {
                access_key: "d7390474-2fb0-4952-bd7e-2754af585a14", 
                subject: "New Appointment Request - Shree Swastik",
                name: document.getElementById('patientName').value,
                phone: document.getElementById('patientPhone').value,
                date: document.getElementById('appointmentDate').value,
                service: document.getElementById('appointmentService').value,
                symptoms: document.getElementById('patientSymptoms').value
            };

            const btn = bookingForm.querySelector('button');
            const originalText = btn.innerText;
            
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
            
            // Send the data to Web3Forms API
            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(appointmentDetails)
            })
            .then(async (response) => {
                if (response.status == 200) {
                    btn.innerHTML = '<i class="fa-solid fa-check"></i> Appointment Confirmed';
                    btn.style.backgroundColor = '#10b981'; // Green success color
                    bookingForm.reset();
                } else {
                    btn.innerHTML = '<i class="fa-solid fa-xmark"></i> Error Booking';
                    btn.style.backgroundColor = '#ef4444'; // Red error color
                }
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.backgroundColor = ''; // Revert to CSS style
                }, 3000);
            })
            .catch(error => {
                console.error(error);
                btn.innerHTML = '<i class="fa-solid fa-xmark"></i> Network Error';
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.backgroundColor = '';
                }, 3000);
            });
        });
    }
});
