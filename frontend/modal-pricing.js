// Modal Pricing Component para Elevare
class ModalPricing {
    constructor() {
        this.isOpen = false;
        this.selectedPlan = 'anual';
        this.plans = [
            {
                id: "mensal",
                name: "Mensal",
                price: "R$ 157",
                description: "Perfeito para começar",
                features: [
                    "IARA responde seus clientes 24h",
                    "Agenda automaticamente pelo WhatsApp", 
                    "Funis prontos de vendas para estética",
                    "Disparo em massa inteligente",
                    "Lembretes automáticos (reduz faltas)",
                    "Relatórios e métricas da clínica",
                    "Onboarding personalizado",
                    "Suporte humanizado por email"
                ],
                badge: null
            },
            {
                id: "anual",
                name: "Anual",
                price: "R$ 130",
                description: "Mais escolhido - Economize R$ 314",
                features: [
                    "TUDO do plano Mensal incluído",
                    "2 meses grátis no ano (Economia de R$ 314)",
                    "Suporte prioritário (até 4 horas úteis)",
                    "Consultoria de estratégia de conversão",
                    "Acesso antecipado a novos recursos",
                    "Templates exclusivos de campanhas sazonais",
                    "Comunidade exclusiva de esteticistas",
                    "Preço garantido por 1 ano"
                ],
                badge: "Mais escolhido"
            }
        ];
        
        this.init();
    }

    init() {
        this.createModal();
        this.bindEvents();
    }

    createModal() {
        const modalHTML = `
            <div id="pricing-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 opacity-0 pointer-events-none transition-opacity duration-300">
                <div class="bg-white rounded-3xl p-8 max-w-md mx-4 w-full max-h-[90vh] overflow-y-auto shadow-2xl transform scale-95 transition-transform duration-300">
                    <!-- Modal Header -->
                    <div class="text-center mb-6">
                        <div class="w-16 h-16 bg-brand-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                            <i data-lucide="zap" class="w-8 h-8 text-white"></i>
                        </div>
                        <h3 class="text-2xl font-bold text-brand-dark mb-2">Escolha Seu Plano</h3>
                        <p class="text-sm text-gray-600">Selecione o plano perfeito para sua clínica. Upgrade ou downgrade a qualquer momento.</p>
                    </div>

                    <!-- Plan Options -->
                    <div class="space-y-4 mb-8">
                        ${this.plans.map(plan => this.createPlanCard(plan)).join('')}
                    </div>

                    <!-- Modal Footer -->
                    <div class="flex flex-col gap-3">
                        <button id="confirm-selection" class="w-full bg-brand-gradient text-white py-3 rounded-xl font-medium hover:-translate-y-0.5 transition-all duration-300">
                            Confirmar Seleção
                        </button>
                        <button id="close-modal" class="w-full text-gray-600 hover:text-brand-dark py-2 font-medium transition-colors">
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        lucide.createIcons();
    }

    createPlanCard(plan) {
        const isSelected = plan.id === this.selectedPlan;
        const badge = plan.badge ? `
            <div class="absolute -top-2 -right-2 bg-brand-gradient text-white text-[10px] font-bold px-2 py-1 rounded-full">
                ${plan.badge}
            </div>
        ` : '';

        return `
            <div class="plan-card relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                isSelected 
                    ? 'border-brand-primary bg-brand-mint/20' 
                    : 'border-gray-200 hover:border-brand-lavender'
            }" data-plan-id="${plan.id}">
                ${badge}
                
                <div class="flex items-center justify-between mb-4">
                    <div>
                        <h4 class="text-lg font-bold text-brand-dark">${plan.name}</h4>
                        <p class="text-sm text-gray-600">${plan.description}</p>
                    </div>
                    <div class="text-right">
                        <div class="text-2xl font-bold text-brand-dark">${plan.price}</div>
                        <div class="text-sm text-gray-500">/mês</div>
                    </div>
                </div>

                <ul class="space-y-2">
                    ${plan.features.map(feature => `
                        <li class="flex items-start gap-2 text-sm text-gray-600">
                            <i data-lucide="check-circle-2" class="w-4 h-4 text-brand-primary flex-shrink-0 mt-0.5"></i>
                            <span>${feature}</span>
                        </li>
                    `).join('')}
                </ul>

                ${isSelected ? `
                    <div class="absolute top-4 right-4">
                        <div class="w-6 h-6 bg-brand-primary rounded-full flex items-center justify-center">
                            <i data-lucide="check" class="w-4 h-4 text-white"></i>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    bindEvents() {
        // Plan card selection
        document.addEventListener('click', (e) => {
            const planCard = e.target.closest('.plan-card');
            if (planCard) {
                this.selectedPlan = planCard.dataset.planId;
                this.updatePlanCards();
            }
        });

        // Modal controls
        document.getElementById('close-modal').addEventListener('click', () => {
            this.close();
        });

        document.getElementById('confirm-selection').addEventListener('click', () => {
            this.confirmSelection();
        });

        // Close on backdrop click
        document.getElementById('pricing-modal').addEventListener('click', (e) => {
            if (e.target.id === 'pricing-modal') {
                this.close();
            }
        });

        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }

    updatePlanCards() {
        document.querySelectorAll('.plan-card').forEach(card => {
            const planId = card.dataset.planId;
            const isSelected = planId === this.selectedPlan;
            
            if (isSelected) {
                card.classList.add('border-brand-primary', 'bg-brand-mint/20');
                card.classList.remove('border-gray-200');
                
                // Add checkmark if not exists
                if (!card.querySelector('.absolute.top-4.right-4')) {
                    const checkmark = document.createElement('div');
                    checkmark.className = 'absolute top-4 right-4';
                    checkmark.innerHTML = `
                        <div class="w-6 h-6 bg-brand-primary rounded-full flex items-center justify-center">
                            <i data-lucide="check" class="w-4 h-4 text-white"></i>
                        </div>
                    `;
                    card.appendChild(checkmark);
                    lucide.createIcons();
                }
            } else {
                card.classList.remove('border-brand-primary', 'bg-brand-mint/20');
                card.classList.add('border-gray-200');
                
                // Remove checkmark
                const checkmark = card.querySelector('.absolute.top-4.right-4');
                if (checkmark) {
                    checkmark.remove();
                }
            }
        });
    }

    open() {
        this.isOpen = true;
        const modal = document.getElementById('pricing-modal');
        modal.classList.remove('opacity-0', 'pointer-events-none');
        modal.classList.add('opacity-100');
        
        const modalContent = modal.querySelector('div');
        modalContent.classList.remove('scale-95');
        modalContent.classList.add('scale-100');
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.isOpen = false;
        const modal = document.getElementById('pricing-modal');
        modal.classList.add('opacity-0', 'pointer-events-none');
        modal.classList.remove('opacity-100');
        
        const modalContent = modal.querySelector('div');
        modalContent.classList.add('scale-95');
        modalContent.classList.remove('scale-100');
        
        // Restore body scroll
        document.body.style.overflow = '';
    }

    confirmSelection() {
        const selectedPlanData = this.plans.find(plan => plan.id === this.selectedPlan);
        
        // Show success message
        this.showSuccessMessage(selectedPlanData);
        
        // Close modal after delay
        setTimeout(() => {
            this.close();
        }, 2000);
    }

    showSuccessMessage(plan) {
        const message = document.createElement('div');
        message.className = 'fixed top-4 right-4 bg-brand-gradient text-white p-4 rounded-xl shadow-lg z-50 transform translate-x-full transition-transform duration-300';
        message.innerHTML = `
            <div class="flex items-center gap-3">
                <i data-lucide="check-circle-2" class="w-5 h-5"></i>
                <div>
                    <p class="font-medium">Plano ${plan.name} selecionado!</p>
                    <p class="text-sm opacity-90">Redirecionando para cadastro...</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(message);
        lucide.createIcons();
        
        // Animate in
        setTimeout(() => {
            message.classList.remove('translate-x-full');
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            message.classList.add('translate-x-full');
            setTimeout(() => message.remove(), 300);
        }, 2000);
    }
}

// Integration function to add modal triggers to existing buttons
function integratePricingModal() {
    // Find all CTA buttons and add modal trigger
    const ctaButtons = document.querySelectorAll('button');
    
    ctaButtons.forEach(button => {
        const text = button.textContent.toLowerCase();
        if (text.includes('começar') || text.includes('grátis') || text.includes('iara')) {
            // Store original click handler if exists
            const originalClick = button.onclick;
            
            button.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.pricingModal) {
                    window.pricingModal.open();
                }
            });
        }
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pricingModal = new ModalPricing();
    integratePricingModal();
});