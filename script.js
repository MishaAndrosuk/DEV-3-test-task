class TextEditor {
    constructor() {
        this.textForm = document.getElementById('textForm');
        this.textInput = document.getElementById('textInput');
        this.textDisplay = document.getElementById('textDisplay');

        this.selectionRect = document.createElement('div');
        this.selectionRect.className = 'selection-rect';

        this.selectedCharacters = new Set();
        this.isSelecting = false;
        this.isDragging = false;
        this.draggedChars = [];
        this.startX = 0;
        this.startY = 0;

        this.init();
    }

    init() {
        this.textForm.addEventListener('submit', (e) => this.handleSubmit(e));
        this.setupSelectionEvents();
    }

    handleSubmit(e) {
        e.preventDefault();
        const text = this.textInput.value.trim();

        if (text) {
            this.displayText(text);
            this.textDisplay.classList.add('has-text');
        } else {
            this.textDisplay.innerHTML = '';
            this.textDisplay.classList.remove('has-text');
        }

        this.selectedCharacters.clear();
    }

    displayText(text) {
        this.textDisplay.innerHTML = '';

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const charElement = document.createElement('span');
            charElement.className = 'character';
            charElement.dataset.index = i;
            charElement.textContent = char;

            if (char === ' ') {
                charElement.classList.add('space');
            }

            charElement.addEventListener('click', (e) => this.handleCharClick(e, charElement));
            charElement.addEventListener('mousedown', (e) => this.handleMouseDown(e, charElement));

            this.textDisplay.appendChild(charElement);
        }

        this.textDisplay.appendChild(this.selectionRect);
    }

    handleCharClick(e, charElement) {
        e.preventDefault();

        if (e.ctrlKey || e.metaKey) {
            this.toggleCharacterSelection(charElement);
        } else if (!this.isDragging) {
            this.clearSelection();
            this.selectCharacter(charElement);
        }
    }

    toggleCharacterSelection(charElement) {
        if (this.selectedCharacters.has(charElement)) {
            this.deselectCharacter(charElement);
        } else {
            this.selectCharacter(charElement);
        }
    }

    selectCharacter(charElement) {
        charElement.classList.add('selected');
        this.selectedCharacters.add(charElement);
    }

    deselectCharacter(charElement) {
        charElement.classList.remove('selected');
        this.selectedCharacters.delete(charElement);
    }

    clearSelection() {
        this.selectedCharacters.forEach(char => {
            char.classList.remove('selected');
        });
        this.selectedCharacters.clear();
    }

    setupSelectionEvents() {
        this.textDisplay.addEventListener('mousedown', (e) => this.startSelection(e));
        document.addEventListener('mousemove', (e) => this.updateSelection(e));
        document.addEventListener('mouseup', () => this.endSelection());

        document.addEventListener('mousemove', (e) => this.handleDragMove(e));
        document.addEventListener('mouseup', () => this.handleDragEnd());
    }

    startSelection(e) {
        if (e.target.classList.contains('character')) {
            return;
        }

        this.isSelecting = true;
        const containerRect = this.textDisplay.getBoundingClientRect();
        this.startX = e.clientX - containerRect.left;
        this.startY = e.clientY - containerRect.top;

        this.selectionRect.style.display = 'block';
        this.selectionRect.style.left = this.startX + 'px';
        this.selectionRect.style.top = this.startY + 'px';
        this.selectionRect.style.width = '0px';
        this.selectionRect.style.height = '0px';

        if (!e.ctrlKey && !e.metaKey) {
            this.clearSelection();
        }

        e.preventDefault();
    }

    updateSelection(e) {
        if (!this.isSelecting) return;

        const containerRect = this.textDisplay.getBoundingClientRect();
        const currentX = e.clientX - containerRect.left;
        const currentY = e.clientY - containerRect.top;

        const left = Math.min(this.startX, currentX);
        const top = Math.min(this.startY, currentY);
        const width = Math.abs(currentX - this.startX);
        const height = Math.abs(currentY - this.startY);

        this.selectionRect.style.left = left + 'px';
        this.selectionRect.style.top = top + 'px';
        this.selectionRect.style.width = width + 'px';
        this.selectionRect.style.height = height + 'px';

        this.selectCharactersInRect(left + containerRect.left, top + containerRect.top, width, height);
    }

    selectCharactersInRect(left, top, width, height) {
        const characters = this.textDisplay.querySelectorAll('.character');

        characters.forEach(char => {
            const rect = char.getBoundingClientRect();
            const charLeft = rect.left;
            const charTop = rect.top;
            const charRight = rect.right;
            const charBottom = rect.bottom;

            if (charLeft < left + width &&
                charRight > left &&
                charTop < top + height &&
                charBottom > top) {
                this.selectCharacter(char);
            }
        });
    }

    endSelection() {
        this.isSelecting = false;
        this.selectionRect.style.display = 'none';
    }

    handleMouseDown(e, charElement) {
        if (e.button !== 0) return;

        if (!charElement.classList.contains('selected')) {
            if (!e.ctrlKey && !e.metaKey) {
                this.clearSelection();
            }
            this.selectCharacter(charElement);
        }

        if (this.selectedCharacters.size > 0) {
            this.startDrag(e);
        }
    }

    startDrag(e) {
        this.isDragging = true;
        this.draggedChars = Array.from(this.selectedCharacters);

        this.draggedChars.forEach(char => {
            char.classList.add('dragging');
        });

        e.preventDefault();
    }

    handleDragMove(e) {
        if (!this.isDragging) return;

        const elementUnderMouse = document.elementFromPoint(e.clientX, e.clientY);

        document.querySelectorAll('.character.drag-over').forEach(char => {
            char.classList.remove('drag-over');
        });

        if (elementUnderMouse && elementUnderMouse.classList.contains('character') &&
            !elementUnderMouse.classList.contains('dragging')) {
            elementUnderMouse.classList.add('drag-over');
        }

        const containerRect = this.textDisplay.getBoundingClientRect();

        this.draggedChars.forEach(char => {
            char.style.left = (e.clientX - containerRect.left - 10) + 'px';
            char.style.top = (e.clientY - containerRect.top - 10) + 'px';
        });
    }

    handleDragEnd() {
        if (!this.isDragging) return;

        const elementUnderMouse = document.elementFromPoint(event.clientX, event.clientY);

        this.draggedChars.forEach(char => {
            char.classList.remove('dragging');
            char.style.left = '';
            char.style.top = '';
        });

        document.querySelectorAll('.character.drag-over').forEach(char => {
            char.classList.remove('drag-over');
        });

        if (elementUnderMouse && elementUnderMouse.classList.contains('character') &&
            !this.selectedCharacters.has(elementUnderMouse)) {
            this.swapCharacters(elementUnderMouse);
        }

        this.isDragging = false;
        this.draggedChars = [];
    }

    swapCharacters(targetChar) {
        const allChars = Array.from(this.textDisplay.querySelectorAll('.character'));
        const targetIndex = parseInt(targetChar.dataset.index);

        const selectedIndices = Array.from(this.selectedCharacters)
            .map(char => parseInt(char.dataset.index))
            .sort((a, b) => a - b);

        const text = allChars.map(char => char.textContent).join('');
        let newText = text.split('');

        if (selectedIndices.length === 1) {
            const sourceIndex = selectedIndices[0];
            [newText[sourceIndex], newText[targetIndex]] = [newText[targetIndex], newText[sourceIndex]];
        } else {
            const selectedChars = selectedIndices.map(i => newText[i]);

            for (let i = selectedIndices.length - 1; i >= 0; i--) {
                newText.splice(selectedIndices[i], 1);
            }

            let insertIndex = targetIndex;
            for (let i = 0; i < selectedIndices.length; i++) {
                if (selectedIndices[i] < targetIndex) {
                    insertIndex--;
                }
            }

            selectedChars.forEach((char, i) => {
                newText.splice(insertIndex + i, 0, char);
            });
        }

        this.displayText(newText.join(''));
        this.clearSelection();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TextEditor();
});