/**
 * @fileoverview Architect-Grade Scientific Calculator State Machine & Math Engine.
 * Features safe infix expression processing via Shunting-Yard tokenization.
 * @version 1.0.0
 */

// ==========================================================================
// Math Core & Secure Infix Expression Evaluator Engine
// ==========================================================================

/**
 * Tokenizes mathematical raw strings into distinct semantic parts.
 * Handles operators, floats, variables (e, π), and scientific functions.
 * @param {string} expr - Raw expression input string.
 * @returns {string[]} Formatted string token arrays.
 */
function tokenize(expr) {
    const tokens = [];
    let i = 0;
    
    // Normalize string representations to standard engine characters
    let cleanExpr = expr.replace(/×/g, '*').replace(/÷/g, '/');

    while (i < cleanExpr.length) {
        const char = cleanExpr[i];

        if (/\s/.test(char)) {
            i++;
            continue;
        }

        // Parse Numerical Constants or Floating Points
        if (/[0-9.]/.test(char)) {
            let numStr = '';
            while (i < cleanExpr.length && /[0-9.]/.test(cleanExpr[i])) {
                numStr += cleanExpr[i];
                i++;
            }
            tokens.push(numStr);
            continue;
        }

        // Parse Alphanumeric Functions and Alpha Identifiers (constants like pi/e)
        if (/[a-zA-Z]/.test(char)) {
            let word = '';
            while (i < cleanExpr.length && /[a-zA-Z]/.test(cleanExpr[i])) {
                word += cleanExpr[i];
                i++;
            }
            tokens.push(word);
            continue;
        }

        // Single character punctuation or basic operational handlers
        if ('+-*/%^()!'.includes(char)) {
            // Check for negative numbers: a '-' sign is a unary negation if it follows another operator,
            // an open parenthesis, or appears at the very beginning of the expression string.
            if (char === '-') {
                const prev = tokens[tokens.length - 1];
                if (tokens.length === 0 || prev === '(' || '+-*/^%'.includes(prev)) {
                    tokens.push('negate');
                    i++;
                    continue;
                }
            }
            tokens.push(char);
            i++;
            continue;
        }

        throw new Error(`Invalid Character Found: ${char}`);
    }
    return tokens;
}

// Operators operational settings metadata configuration presets
const OPERATORS = {
    '+': { precedence: 1, associativity: 'L' },
    '-': { precedence: 1, associativity: 'L' },
    '*': { precedence: 2, associativity: 'L' },
    '/': { precedence: 2, associativity: 'L' },
    '%': { precedence: 2, associativity: 'L' },
    '^': { precedence: 3, associativity: 'R' },
    'negate': { precedence: 4, associativity: 'R' }
};

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'fact']);

/**
 * Shunting-Yard Algorithm transforms standard infix expressions into safe RPN arrays.
 * @param {string[]} tokens - Token list output from tokenizer.
 * @returns {string[]} Postfix token queue ready for secure processing.
 */
function shuntingYard(tokens) {
    const outputQueue = [];
    const operatorStack = [];

    for (const token of tokens) {
        if (!isNaN(parseFloat(token))) {
            outputQueue.push(token);
        } else if (token === 'pi' || token === 'e') {
            outputQueue.push(token);
        } else if (FUNCTIONS.has(token)) {
            operatorStack.push(token);
        } else if (OPERATORS[token]) {
            let o1 = token;
            let o2 = operatorStack[operatorStack.length - 1];
            
            while (o2 && (FUNCTIONS.has(o2) || (OPERATORS[o2] && (
                (OPERATORS[o1].associativity === 'L' && OPERATORS[o1].precedence <= OPERATORS[o2].precedence) ||
                (OPERATORS[o1].associativity === 'R' && OPERATORS[o1].precedence < OPERATORS[o2].precedence)
            )))) {
                outputQueue.push(operatorStack.pop());
                o2 = operatorStack[operatorStack.length - 1];
            }
            operatorStack.push(o1);
        } else if (token === '(') {
            operatorStack.push(token);
        } else if (token === ')') {
            while (operatorStack.length && operatorStack[operatorStack.length - 1] !== '(') {
                outputQueue.push(operatorStack.pop());
            }
            if (!operatorStack.length) {
                throw new Error("Mismatched Parentheses Encountered");
            }
            operatorStack.pop(); // Remove '('
        } else if (token === '!') {
            outputQueue.push(token);
        }
    }

    while (operatorStack.length) {
        const top = operatorStack.pop();
        if (top === '(' || top === ')') throw new Error("Mismatched Parentheses Encountered");
        outputQueue.push(top);
    }

    return outputQueue;
}

/**
 * Executes a factorial mathematical operation safely recursively.
 * @param {number} n - Input argument integer value.
 * @returns {number} Evaluated result.
 */
function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    if (!Number.isInteger(n)) return NaN; // Standard pure factorial limitation line fallback
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

/**
 * Safe computational stack processor to execute Postfix notation.
 * @param {string[]} rpnTokens - Tokens output from Shunting Yard algorithm.
 * @returns {number} Numeric output value calculation.
 */
function evaluateRPN(rpnTokens) {
    const stack = [];

    for (const token of rpnTokens) {
        if (!isNaN(parseFloat(token))) {
            stack.push(parseFloat(token));
            continue;
        }

        if (token === 'pi') { stack.push(Math.PI); continue; }
        if (token === 'e') { stack.push(Math.E); continue; }

        if (token === 'negate') {
            if (stack.length < 1) throw new Error("Malformed expression layout");
            stack.push(-stack.pop());
            continue;
        }

        if (token === '!') {
            if (stack.length < 1) throw new Error("Malformed expression layout");
            stack.push(factorial(stack.pop()));
            continue;
        }

        if (FUNCTIONS.has(token)) {
            if (stack.length < 1) throw new Error("Missing function argument");
            const arg = stack.pop();
            switch (token) {
                case 'sin': stack.push(Math.sin(arg)); break;
                case 'cos': stack.push(Math.cos(arg)); break;
                case 'tan': stack.push(Math.tan(arg)); break;
                case 'log': stack.push(Math.log10(arg)); break;
                case 'ln':  stack.push(Math.log(arg)); break;
                case 'sqrt': 
                    if (arg < 0) throw new Error("Real calculation domain out of bounds (Complex)");
                    stack.push(Math.sqrt(arg)); 
                    break;
            }
            continue;
        }

        if (OPERATORS[token]) {
            if (stack.length < 2) throw new Error("Malformed structural operand layout pairs");
            const b = stack.pop();
            const a = stack.pop();
            switch (token) {
                case '+': stack.push(a + b); break;
                case '-': stack.push(a - b); break;
                case '*': stack.push(a * b); break;
                case '/': 
                    if (b === 0) throw new Error("Division by zero forbidden");
                    stack.push(a / b); 
                    break;
                case '%': stack.push(a % b); break;
                case '^': stack.push(Math.pow(a, b)); break;
            }
        }
    }

    if (stack.length !== 1) throw new Error("Expression processing execution structure fault");
    return stack[0];
}

// ==========================================================================
// Application Core UI & State Synchronization Module
// ==========================================================================

class CalculatorApp {
    constructor() {
        this.expression = '';
        this.resultEvaluated = false;
        this.memoryValue = parseFloat(localStorage.getItem('calc_memory')) || 0;
        this.history = JSON.parse(localStorage.getItem('calc_history')) || [];

        this.initDOMReferences();
        this.registerEvents();
        this.syncMemoryUI();
        this.renderHistoryList();
    }

    /**
     * Cache crucial dynamic DOM element configurations accurately.
     */
    initDOMReferences() {
        this.dom = {
            container: document.querySelector('.calculator-container'),
            displayExpr: document.getElementById('display-expression'),
            displayRes: document.getElementById('display-result'),
            displayError: document.getElementById('display-error'),
            displayMem: document.getElementById('display-memory'),
            sciPad: document.getElementById('scientific-pad'),
            historyPanel: document.getElementById('history-panel'),
            historyList: document.getElementById('history-list'),
            toggleSciBtn: document.getElementById('toggle-scientific'),
            toggleHistBtn: document.getElementById('toggle-history'),
            clearHistBtn: document.getElementById('clear-history-btn'),
            copyBtn: document.getElementById('copy-btn'),
            themeToggle: document.getElementById('theme-toggle')
        };
    }

    /**
     * Bind dynamic DOM operations, action listeners, and keyboard events.
     */
    registerEvents() {
        // Core Event delegation bindings inside keyboard layouts
        document.querySelectorAll('.keypad').forEach(pad => {
            pad.addEventListener('click', (e) => {
                const btn = e.target.closest('.btn');
                if (!btn) return;
                this.handleAction(btn.dataset.action);
            });
        });

        // Top Controls Panel buttons events
        this.dom.toggleSciBtn.addEventListener('click', () => this.toggleScientificMode());
        this.dom.toggleHistBtn.addEventListener('click', () => this.toggleHistoryPanel());
        this.dom.clearHistBtn.addEventListener('click', () => this.clearHistory());
        this.dom.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.dom.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Standard Keyboard Routing Integration
        window.addEventListener('keydown', (e) => this.handleKeyboardRouting(e));
    }

    /**
     * Centralized intent execution router. Map inputs to processing streams.
     * @param {string} action - Action command code identifier.
     */
    handleAction(action) {
        this.clearError();

        if (!action) return;

        // Reset state configuration buffer gracefully upon new additions post structural executions
        if (this.resultEvaluated && /[0-9.eπ(]/.test(action)) {
            this.expression = '';
            this.resultEvaluated = false;
        } else if (this.resultEvaluated) {
            this.resultEvaluated = false; // Chain expressions seamlessly using previous results
        }

        switch (action) {
            case 'clear':
                this.expression = '';
                this.updateDisplay('0');
                break;
            case 'backspace':
                this.expression = this.expression.slice(0, -1);
                this.updateDisplay();
                break;
            case 'equals':
                this.computePipeline();
                break;
            case 'negate':
                this.applyNegationToken();
                break;
            case 'x²':
                this.expression += '^2';
                this.updateDisplay();
                break;
            case 'xʸ':
                this.expression += '^';
                this.updateDisplay();
                break;
            // Scientific Functional Syntactic formatting rewrites
            case 'sin': case 'cos': case 'tan': case 'log': case 'ln':
                this.expression += `${action}(`;
                this.updateDisplay();
                break;
            case '√':
                this.expression += 'sqrt(';
                this.updateDisplay();
                break;
            case 'fact':
                this.expression += '!';
                this.updateDisplay();
                break;
            case 'π':
                this.expression += 'pi';
                this.updateDisplay();
                break;
            // Handle Memory Commands explicitly
            case 'MC': this.memoryClear(); break;
            case 'MR': this.memoryRecall(); break;
            case 'M+': this.memoryAdd(); break;
            case 'M-': this.memorySubtract(); break;
            default:
                // Normal sequential button additions
                this.expression += action;
                this.updateDisplay();
                break;
        }
    }

    /**
     * Toggles mathematical signs or creates complex grouped parentheses modifiers.
     */
    applyNegationToken() {
        if (this.expression === '') {
            this.expression = '-';
        } else {
            this.expression = `-(${this.expression})`;
        }
        this.updateDisplay();
    }

    /**
     * Formats calculations, passes them to the engine, and updates the history state.
     */
    computePipeline() {
        if (!this.expression) return;
        try {
            const tokens = tokenize(this.expression);
            const rpn = shuntingYard(tokens);
            const rawResult = evaluateRPN(rpn);

            // High Precision Formatting Rule
            let finalResult = Number(rawResult.toFixed(10)).toString();

            this.dom.displayRes.value = finalResult;
            this.pushHistoryItem(this.expression, finalResult);

            this.expression = finalResult; // Load current context as downstream operational state
            this.resultEvaluated = true;
        } catch (err) {
            this.setError(err.message || "Syntax Error");
        }
    }

    // ==========================================================================
    // Memory Management Block
    // ==========================================================================
    memoryClear() {
        this.memoryValue = 0;
        localStorage.removeItem('calc_memory');
        this.syncMemoryUI();
    }
    memoryRecall() {
        this.expression += this.memoryValue.toString();
        this.updateDisplay();
    }
    memoryAdd() {
        try {
            const currentVal = parseFloat(this.dom.displayRes.value) || 0;
            this.memoryValue += currentVal;
            localStorage.setItem('calc_memory', this.memoryValue);
            this.syncMemoryUI();
        } catch { this.setError("Memory Error"); }
    }
    memorySubtract() {
        try {
            const currentVal = parseFloat(this.dom.displayRes.value) || 0;
            this.memoryValue -= currentVal;
            localStorage.setItem('calc_memory', this.memoryValue);
            this.syncMemoryUI();
        } catch { this.setError("Memory Error"); }
    }
    syncMemoryUI() {
        this.dom.displayMem.textContent = this.memoryValue !== 0 ? `M = ${this.memoryValue}` : '';
    }

    // ==========================================================================
    // History Sub-System Pipeline
    // ==========================================================================
    pushHistoryItem(expr, res) {
        this.history.unshift({ expr, res });
        if (this.history.length > 30) this.history.pop(); // Cap dynamic performance storage
        localStorage.setItem('calc_history', JSON.stringify(this.history));
        this.renderHistoryList();
    }
    renderHistoryList() {
        this.dom.historyList.innerHTML = '';
        this.history.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.setAttribute('role', 'listitem');
            div.setAttribute('tabindex', '0');
            div.innerHTML = `
                <span class="history-item-expr">${item.expr}</span>
                <span class="history-item-res">${item.res}</span>
            `;
            div.addEventListener('click', () => {
                this.expression = item.expr;
                this.dom.displayRes.value = item.res;
                this.updateDisplay();
            });
            // Support keyboard execution inside list layouts
            div.addEventListener('keydown', (e) => { if(e.key === 'Enter') div.click(); });
            this.dom.historyList.appendChild(div);
        });
    }
    clearHistory() {
        this.history = [];
        localStorage.removeItem('calc_history');
        this.renderHistoryList();
    }

    // ==========================================================================
    // UI Interface Utilities
    // ==========================================================================
    updateDisplay(fallbackValue) {
        this.dom.displayExpr.textContent = this.expression;
        if (fallbackValue !== undefined && !this.expression) {
            this.dom.displayRes.value = fallbackValue;
        }
    }
    setError(msg) { this.dom.displayError.textContent = msg; }
    clearError() { this.dom.displayError.textContent = ''; }

    toggleScientificMode() {
        const isHidden = this.dom.sciPad.classList.toggle('hidden');
        this.dom.container.classList.toggle('expanded-sci', !isHidden);
        this.dom.toggleSciBtn.classList.toggle('text-btn', isHidden);
        this.dom.toggleSciBtn.style.background = isHidden ? '' : 'var(--btn-operator-bg)';
        this.dom.toggleSciBtn.style.color = isHidden ? '' : 'var(--btn-operator-text)';
    }

    toggleHistoryPanel() {
        const isHidden = this.dom.historyPanel.classList.toggle('hidden');
        this.dom.container.classList.toggle('expanded-history', !isHidden);
    }

    async copyToClipboard() {
        try {
            await navigator.clipboard.writeText(this.dom.displayRes.value);
            const originalColor = this.dom.copyBtn.style.color;
            this.dom.copyBtn.style.color = '#10b981'; // Briefly flash green on success
            setTimeout(() => this.dom.copyBtn.style.color = originalColor, 1000);
        } catch { this.setError("Copy failed"); }
    }

    toggleTheme() {
        const doc = document.documentElement;
        const currentTheme = doc.getAttribute('data-theme');
        const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
        doc.setAttribute('data-theme', nextTheme);
    }

    /**
     * Map physical hardware keyboard keystrokes to calculator buttons.
     * @param {KeyboardEvent} event - Browser native event trigger block.
     */
    handleKeyboardRouting(event) {
        const key = event.key;
        
        // Prevent default browser scrolling actions on space/input overrides
        if (key === 'Backspace') { event.preventDefault(); this.handleAction('backspace'); }
        else if (key === 'Enter' || key === '=') { event.preventDefault(); this.handleAction('equals'); }
        else if (key === 'Escape') { this.handleAction('clear'); }
        else if (/[0-9.()+\-%]/.test(key)) { this.handleAction(key); }
        else if (key === '*') { this.handleAction('×'); }
        else if (key === '/') { event.preventDefault(); this.handleAction('÷'); }
        else if (key === '^') { this.handleAction('xʸ'); }
        else if (key === 'p' || key === 'P') { this.handleAction('π'); }
    }
}

// Instantiate App Engine upon script parsing
document.addEventListener('DOMContentLoaded', () => {
    window.App = new CalculatorApp();
});