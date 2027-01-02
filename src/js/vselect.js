class VSelect {
    constructor(selectElement) {
        this.select = selectElement;

        this.options = Array.from(selectElement.options);

        this.selectedValues = new Set(
            this.options
                .filter(option => option.selected)
                .map(option => option.value)
        );

        this.createUI();
        this.bindEvents();
        this.renderTags();
    }

    createUI(){
        // Create the container for the custom select
        this.container = document.createElement('div');
        this.container.classList.add('vselect-container');

        this.input  = document.createElement('input');
        this.input.type = 'text';
        this.input.className = 'vselect-input';
        this.input.placeholder = 
            this.select.dataset.placeholder || "Select options";
        
        this.dropdown = document.createElement("div");
        this.dropdown.className = "vselect-dropdown";

        this.options.forEach(option => {
            const item = document.createElement("div");
            item.className = "vselect-option";
            item.textContent = option.textContent;
            item.dataset.value = option.value;

            if (option.disabled) {
                item.classList.add("disabled");
            }

            this.dropdown.appendChild(item);
        });

        this.container.append(this.input, this.dropdown);
        this.select.insertAdjacentElement("afterend", this.container);
        this.select.style.display = "none";
    }
bindEvents() {

        this.container.addEventListener("click", () => {
        this.input.focus();
        this.dropdown.classList.add("show");
        });

        this.input.addEventListener("focus", () => {
            this.dropdown.classList.add("show");
        });

        this.dropdown.addEventListener("click", event => {
            const item = event.target.closest(".vselect-option");

            if (!item || item.classList.contains("disabled")) return;

            this.toggleOption(item.dataset.value);
        });

      
        this.input.addEventListener("input", () => {
            const searchValue = this.input.value
            .trim()
            .toLowerCase();

        this.dropdown.querySelectorAll(".vselect-option")
            .forEach(item => {
            const optionText = item.textContent.toLowerCase();

            const isMatch = optionText.includes(searchValue);

            item.style.display = isMatch ? "block" : "none";
        });
        });


        document.addEventListener("click", event => {
            if (!this.container.contains(event.target)) {
                this.dropdown.classList.remove("show");
            }
        });
    }

    toggleOption(value) {
        if (this.selectedValues.has(value)) {
            this.selectedValues.delete(value);
        } else {
            this.selectedValues.add(value);
        }

        this.syncOriginalSelect();
        this.renderTags();
    }

    syncOriginalSelect() {
        this.options.forEach(option => {
            option.selected = this.selectedValues.has(option.value);
        });

        this.select.dispatchEvent(
            new Event("change", { bubbles: true })
        );
    }

   
renderTags() {
    // Remove previously rendered tags
    this.container.querySelectorAll(".vselect-tag")
        .forEach(tag => tag.remove());

    this.dropdown.querySelectorAll(".vselect-option")
    .forEach(item => {
        item.classList.toggle(
            "selected",
            this.selectedValues.has(item.dataset.value)
        );
    });    
    // Render selected values
    this.selectedValues.forEach(value => {
        const option = this.options.find(
            option => option.value === value
        );

        if (!option) return;

        const tag = document.createElement("span");
        tag.className = "vselect-tag";

        const label = document.createElement("span");
        label.textContent = option.textContent;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "vselect-tag-remove";
        removeButton.textContent = "×";

        removeButton.addEventListener("click", () => {
            this.toggleOption(value);
        });

        tag.append(label, removeButton);
        this.container.insertBefore(tag, this.input);
    });
}


    static init(selector = ".vselect") {
        document.querySelectorAll(selector).forEach(select => {
            new VSelect(select);
        });
    }
}

window.VSelect = VSelect;