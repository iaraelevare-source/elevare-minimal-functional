// Elevare Website - Enhanced Interactivity
class ElevareApp {
    constructor() {
        this.init();
    }

    init() {
        this.setupScrollAnimations();
        this.setupTypewriterEffect();
        this.setupFloatingElements();
        this.setupCounterAnimations();
        this.setupHoverEffects();
        this.setupNavigation();
        this.setupFormHandling();
        this.setupLeadCapture(); // Novo: Lógica de captura de leads
    }

    // Scroll-triggered animations
    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    
                    // Add stagger delay for multiple elements
                    const siblings = entry.target.parentElement.querySelectorAll('.scroll-reveal');
                    const index = Array.from(siblings).indexOf(entry.target);
                    entry.target.style.transitionDelay = `${index * 0.1}s`;
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.scroll-reveal').forEach(el => {
            observer.observe(el);
        });
    }

    // Typewriter effect for hero text
    setupTypewriterEffect() {
        const heroText = document.querySelector('.text-gradient');
        if (heroText) {
            const originalText = heroText.textContent;
            heroText.textContent = '';
            
            let i = 0;
            const typeWriter = () => {
                if (i < originalText.length) {
                    heroText.textContent += originalText.charAt(i);
                    i++;
                    setTimeout(typeWriter, 100);
                }
            };
            
            // Start typewriter after a delay
            setTimeout(typeWriter, 1000);
        }
    }

    // Floating animation for decorative elements
    setupFloatingElements() {
        const floatingElements = document.querySelectorAll('.floating');
        floatingElements.forEach((el, index) => {
            el.style.animationDelay = `${index * 0.5}s`;
        });
    }

    // Animated counters
    setupCounterAnimations() {
        const counters = document.querySelectorAll('.text-3xl.font-bold');
        
        const animateCounter = (counter) => {
            const target = parseInt(counter.textContent);
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    counter.textContent = Math.floor(current) + '%';
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target + '%';
                }
            };
            
            updateCounter();
        };
        
        // Trigger counter animation when visible
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        });
        
        counters.forEach(counter => {
            if (counter.textContent.includes('%')) {
                counterObserver.observe(counter);
            }
        });
    }

    // Enhanced hover effects
    setupHoverEffects() {
        // Add ripple effect to buttons
        document.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', (e) => {
                const ripple = document.createElement('span');
                const rect = button.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 0.6s ease-out;
                    pointer-events: none;
                `;
                
                button.style.position = 'relative';
                button.style.overflow = 'hidden';
                button.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });

        // Add CSS for ripple animation
        if (!document.querySelector('#ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-styles';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Smooth navigation
    setupNavigation() {
        // Update active nav item on scroll
        window.addEventListener('scroll', () => {
            const sections = document.querySelectorAll('section[id]');
            const navLinks = document.querySelectorAll('nav a[href^="#"]');
            
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                if (window.pageYOffset >= sectionTop - 200) {
                    current = section.getAttribute('id');
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('text-brand-primary');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('text-brand-primary');
                }
            });
        });

        // Close mobile menu on link click
        document.querySelectorAll('#mobile-menu a').forEach(link => {
            link.addEventListener('click', () => {
                document.getElementById('mobile-menu').classList.add('hidden');
            });
        });
    }

    // Form handling (for future forms)
    setupFormHandling() {
        // Handle CTA button clicks (apenas para botões que não são do formulário de leads)
        document.querySelectorAll('button').forEach(button => {
            const text = button.textContent.toLowerCase();
            if (text.includes('iara') && !button.closest('#lead-capture-form')) {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showComingSoonModal();
                });
            }
        });
    }

    // Lógica de captura de leads
    setupLeadCapture() {
        const form = document.getElementById('lead-capture-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const emailInput = document.getElementById('lead-email');
                const email = emailInput.value;

                // Simular a criação de um nome simples para o lead
                const nome = email.split('@')[0];

                try {
                    // O Axios deve ser carregado globalmente via script tag no index.html
                    const response = await axios.post('https://3000-i83gsol9wadullh4ew6nx-5abd43cd.manusvm.computer/leads', {
                        nome: nome,
                        email: email,
                        telefone: null // O formulário só pede email
                    });

                    // Mostrar mensagem de sucesso
                    this.showSuccessModal('Sucesso!', `Obrigado, ${nome}! Seu interesse foi registrado. Você será redirecionado para o cadastro.`);
                    
                    // Limpar o formulário
                    emailInput.value = '';

                    // Simulação de redirecionamento
                    setTimeout(() => {
                        // window.location.href = '/cadastro'; 
                    }, 3000);

                } catch (error) {
                    console.error('Erro ao capturar lead:', error);
                    this.showErrorModal('Erro na Captura', 'Não foi possível registrar seu e-mail. Tente novamente mais tarde.');
                }
            });
        }
    }

    // Modal para "coming soon" functionality (renomeado para clareza)
    showComingSoonModal() {
        this.showErrorModal('Em Breve!', 'Estamos preparando algo especial para você. Em breve, a IARA estará disponível para revolucionar sua clínica!');
    }

    // Novo: Modal de Sucesso
    showSuccessModal(title, message) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-2xl p-8 max-w-md mx-4 text-center">
                <div class="w-16 h-16 bg-brand-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <i data-lucide="check" class="w-8 h-8 text-white"></i>
                </div>
                <h3 class="text-2xl font-bold text-brand-dark mb-2">${title}</h3>
                <p class="text-gray-600 mb-6">${message}</p>
                <button class="bg-brand-primary text-white px-6 py-2 rounded-full font-medium hover:-translate-y-0.5 transition-all duration-300">
                    Entendi!
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        lucide.createIcons();
        
        // Close modal
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.tagName === 'BUTTON') {
                modal.remove();
            }
        });
    }

    // Novo: Modal de Erro
    showErrorModal(title, message) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-2xl p-8 max-w-md mx-4 text-center">
                <div class="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i data-lucide="x" class="w-8 h-8 text-white"></i>
                </div>
                <h3 class="text-2xl font-bold text-brand-dark mb-2">${title}</h3>
                <p class="text-gray-600 mb-6">${message}</p>
                <button class="bg-red-500 text-white px-6 py-2 rounded-full font-medium hover:-translate-y-0.5 transition-all duration-300">
                    Entendi!
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        lucide.createIcons();
        
        // Close modal
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.tagName === 'BUTTON') {
                modal.remove();
            }
        });
    }

    // Modal for "coming soon" functionality
    showComingSoonModal() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-2xl p-8 max-w-md mx-4 text-center">
                <div class="w-16 h-16 bg-brand-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                    <i data-lucide="zap" class="w-8 h-8 text-white"></i>
                </div>
                <h3 class="text-2xl font-bold text-brand-dark mb-2">Em Breve!</h3>
                <p class="text-gray-600 mb-6">Estamos preparando algo especial para você. Em breve, a IARA estará disponível para revolucionar sua clínica!</p>
                <button class="bg-brand-gradient text-white px-6 py-2 rounded-full font-medium hover:-translate-y-0.5 transition-all duration-300">
                    Entendi!
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        lucide.createIcons();
        
        // Close modal
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.tagName === 'BUTTON') {
                modal.remove();
            }
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Carregar Axios dinamicamente para garantir que esteja disponível para a lógica de captura de leads
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js';
    script.onload = () => {
        new ElevareApp();
    };
    document.head.appendChild(script);
});

// Add some extra interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Parallax effect for decorative elements
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.-z-10');
        
        parallaxElements.forEach(el => {
            const speed = 0.5;
            el.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });

    // Add loading animation
    const loader = document.createElement('div');
    loader.className = 'fixed inset-0 bg-white flex items-center justify-center z-50 transition-opacity duration-500';
    loader.innerHTML = `
        <div class="text-center">
            <div class="w-16 h-16 bg-brand-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <i data-lucide="zap" class="w-8 h-8 text-white"></i>
            </div>
            <p class="text-brand-dark font-medium">Carregando Elevare...</p>
        </div>
    `;
    
    document.body.appendChild(loader);
    lucide.createIcons();
    
    // Remove loader after page loads
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => loader.remove(), 500);
        }, 1000);
    });
});