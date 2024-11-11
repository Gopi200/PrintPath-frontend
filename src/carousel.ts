function carInit() {
    const carousel = {
        imageContainer: document.getElementById('image-container') as HTMLDivElement,
        leftArrow: document.getElementById('left-arrow') as HTMLInputElement,
        rightArrow: document.getElementById('right-arrow') as HTMLInputElement,
        items: [] as HTMLElement[],
        itemWidth: 0,
        isAnimating: false,
        cooldownTime: 510,
        transitionStartTime: 0,
        
        initialize() {
            if (!this.imageContainer || !this.leftArrow || !this.rightArrow) {
                console.error("One or more elements are missing in the DOM");
                return;
            }

            this.items = Array.from(this.imageContainer.querySelectorAll('.image-wrapper')) as HTMLElement[];
            this.itemWidth = this.items[0]?.offsetWidth ?? 0;

            this.leftArrow.addEventListener('click', () => this.moveLeft());
            this.rightArrow.addEventListener('click', () => this.moveRight());

            this.imageContainer.addEventListener('transitionend', () => this.handleTransitionEnd());

            this.updateCarousel();
        },

        handleTransitionEnd() {
            if (this.isAnimating) {
                const transitionEndTime = performance.now();
                const duration = (transitionEndTime - this.transitionStartTime).toFixed(2);

                console.log(`Transitie geëindigd na ${duration} ms.`);

                this.resetTransition();

                if (this.imageContainer.style.transform === `translateX(${this.itemWidth}px)`) {
                    const lastItem = this.items.pop() as HTMLElement;
                    this.items.unshift(lastItem);
                    this.imageContainer.prepend(lastItem);
                } else {
                    const firstItem = this.items.shift() as HTMLElement;
                    this.items.push(firstItem);
                    this.imageContainer.append(firstItem);
                }

                this.isAnimating = false;
                this.updateCarousel();
            }
        },

        disableArrows() {
            if (this.leftArrow) this.leftArrow.disabled = true;
            if (this.rightArrow) this.rightArrow.disabled = true;
        },

        enableArrowsWithCooldown() {
            setTimeout(() => {
                this.enableArrows();
            }, this.cooldownTime);
        },

        enableArrows() {
            if (this.leftArrow) this.leftArrow.disabled = false;
            if (this.rightArrow) this.rightArrow.disabled = false;
        },

        async updateCarousel() {
            this.items.forEach((item, index) => {
                const img = item.querySelector('img');
                const infoBox = item.querySelector('.info-box') as HTMLElement;

                if (img && infoBox) {
                    img.classList.remove('active');
                    infoBox.classList.remove('show-info');
                    infoBox.classList.add('hide-info'); 

                    if (index === 1) { 
                        img.classList.add('active');
                        infoBox.classList.remove('hide-info');
                        infoBox.classList.add('show-info');
                    }
                }
            });
        },

        resetTransition() {
            this.imageContainer.style.transition = 'none';
            this.imageContainer.style.transform = 'translateX(0)';
            void this.imageContainer.offsetWidth;
        },

        moveLeft() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.transitionStartTime = performance.now();
            console.log("Linker transitie gestart....");

            this.disableArrows();

            this.resetTransition();
            this.imageContainer.style.transition = 'transform 0.5s ease';
            this.imageContainer.style.transform = `translateX(${this.itemWidth}px)`;

            this.enableArrowsWithCooldown();
        },

        moveRight() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.transitionStartTime = performance.now();
            console.log("Rechter transitie gestart...");

            this.disableArrows();

            this.resetTransition();
            this.imageContainer.style.transition = 'transform 0.5s ease';
            this.imageContainer.style.transform = `translateX(-${this.itemWidth + 20}px)`;

            this.enableArrowsWithCooldown();
        }
    };

    carousel.initialize();
}
carInit();
