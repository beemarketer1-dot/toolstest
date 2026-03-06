// Constants & Ratios
const ELEMENTS = [
    { id: 'title', label: 'Title', ratio: 0.10, cssTag: 'h1', weight: 900 },
    { id: 'subtitle', label: 'Subtitle', ratio: 0.05, cssTag: 'h2', weight: 700 },
    { id: 'section', label: 'Section Heading', ratio: 0.035, cssTag: 'h3', weight: 600 },
    { id: 'paragraph', label: 'Paragraph', ratio: 0.02, cssTag: 'p', weight: 400 },
    { id: 'caption', label: 'Caption', ratio: 0.015, cssTag: 'small', weight: 400 },
    { id: 'footer', label: 'Footer Text', ratio: 0.01, cssTag: 'span', weight: 400 }
];

const PRESETS = {
    poster: { w: 1080, h: 1528, unit: 'px' },
    instagram_post: { w: 1080, h: 1350, unit: 'px' },
    youtube_thumb: { w: 1920, h: 1080, unit: 'px' },
    banner: { w: 1200, h: 628, unit: 'px' },
    business_card: { w: 1050, h: 600, unit: 'px' }, // standard 3.5x2 inches at 300dpi
    slide: { w: 1920, h: 1080, unit: 'px' }
};

let currentScaleData = [];

// DOM Elements
const form = document.getElementById('calcForm');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const unitSelect = document.getElementById('unit');
const presetSelect = document.getElementById('preset');
const resultsTable = document.getElementById('resultsTable');

// Modals & Export tools
const exportCSSBtn = document.getElementById('exportCSS');
const exportTailwindBtn = document.getElementById('exportTailwind');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');

// Toggle Mobile Menu
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    const icon = mobileMenuBtn.querySelector('i');
    if (mobileMenu.classList.contains('hidden')) {
        icon.classList.remove('bx-x');
        icon.classList.add('bx-menu');
    } else {
        icon.classList.remove('bx-menu');
        icon.classList.add('bx-x');
    }
});

// Close menu when clicking a link
mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.querySelector('i').classList.remove('bx-x');
        mobileMenuBtn.querySelector('i').classList.add('bx-menu');
    });
});
const modal = document.getElementById('exportModal');
const modalContent = document.getElementById('modalContent');
const closeModal = document.getElementById('closeModal');
const modalCode = document.getElementById('modalCode');
const modalTitle = document.getElementById('modalTitle');
const copyExportBtn = document.getElementById('copyExportBtn');
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');

// --- Event Listeners ---

presetSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (PRESETS[val]) {
        widthInput.value = PRESETS[val].w;
        heightInput.value = PRESETS[val].h;

        // Update unit custom dropdown
        unitSelect.value = PRESETS[val].unit;
        const unitLabel = unitSelect.options[unitSelect.selectedIndex].text;
        document.querySelector('#unitSelect .selected-value').textContent = unitLabel;
        document.querySelectorAll('#unitMenu .custom-option').forEach(opt => {
            opt.classList.remove('selected');
            if (opt.getAttribute('data-value') === PRESETS[val].unit) {
                opt.classList.add('selected');
            }
        });
    }
});

// Custom Dropdown Logic
function setupCustomDropdowns() {
    const containers = document.querySelectorAll('.custom-dropdown-container');

    containers.forEach(container => {
        const select = container.querySelector('select');
        const customSelect = container.querySelector('.custom-select');
        const selectedValue = container.querySelector('.selected-value');
        const menu = container.querySelector('.custom-dropdown-menu');
        const options = container.querySelectorAll('.custom-option');

        // Toggle Menu
        customSelect.addEventListener('click', (e) => {
            e.stopPropagation();
            // Close other open menus
            document.querySelectorAll('.custom-dropdown-menu.show').forEach(m => {
                if (m !== menu) {
                    m.classList.remove('show');
                    m.previousElementSibling.classList.remove('active');
                }
            });
            menu.classList.toggle('show');
            customSelect.classList.toggle('active');
        });

        // Select Option
        options.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();

                // Remove selected class from all options
                options.forEach(opt => opt.classList.remove('selected'));

                // Add selected class to clicked option
                option.classList.add('selected');

                // Update selected value text
                selectedValue.textContent = option.textContent;

                // Update native select value
                select.value = option.getAttribute('data-value');

                // Trigger change event on native select
                select.dispatchEvent(new Event('change'));

                // Close menu
                menu.classList.remove('show');
                customSelect.classList.remove('active');
            });
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-dropdown-menu.show').forEach(m => {
            m.classList.remove('show');
            m.previousElementSibling.classList.remove('active');
        });
    });
}

// Initialize Dropdowns
setupCustomDropdowns();

// --- Line Height Calculator Logic ---
const lhForm = document.getElementById('lhForm');
const lhFontSize = document.getElementById('lhFontSize');
const lhTypeSelect = document.getElementById('lhType');
const lhLabel = document.getElementById('lhLabel');
const lhResult = document.getElementById('lhResult');
const lhCssText = document.getElementById('lhCssText');

const LH_MULTIPLIERS = {
    paragraph: { label: 'Recommended (1.5x - 1.6x)', mult: 1.5 },
    heading: { label: 'Recommended (1.1x - 1.25x)', mult: 1.2 },
    caption: { label: 'Recommended (1.3x - 1.4x)', mult: 1.4 }
};

lhForm.addEventListener('submit', (e) => {
    e.preventDefault();
    calculateLineHeight();
});

lhTypeSelect.addEventListener('change', () => {
    calculateLineHeight();
});

function calculateLineHeight() {
    const fs = parseFloat(lhFontSize.value) || 16;
    const type = lhTypeSelect.value || 'paragraph';

    const context = LH_MULTIPLIERS[type];
    const lhPx = Math.round(fs * context.mult);

    lhLabel.textContent = context.label;
    lhResult.textContent = `${lhPx}px`;
    lhCssText.textContent = `line-height: ${context.mult}; /* ${lhPx}px */`;
}

// Initial calculation for LH
calculateLineHeight();

// --- Grid System Logic ---
const gridForm = document.getElementById('gridForm');
const gridWidth = document.getElementById('gridWidth');
const gridCols = document.getElementById('gridCols');
const gridGutter = document.getElementById('gridGutter');
const gridMargin = document.getElementById('gridMargin');
const gridColWidth = document.getElementById('gridColWidth');
const gridContainerWidth = document.getElementById('gridContainerWidth');

gridForm.addEventListener('submit', (e) => {
    e.preventDefault();
    calculateGrid();
});

function calculateGrid() {
    const width = parseFloat(gridWidth.value) || 1920;
    const cols = parseInt(gridCols.value) || 12;
    const gutter = parseFloat(gridGutter.value) || 24;
    const margin = parseFloat(gridMargin.value) || 120;

    // Available width for columns and gutters
    const availableWidth = width - (margin * 2);

    // Total gutter width (cols - 1 gutters)
    const totalGutterWidth = gutter * (cols - 1);

    // Width for a single column
    const colWidth = (availableWidth - totalGutterWidth) / cols;

    // Update UI (allowing up to 2 decimal places for precision on weird numbers)
    const roundToTwo = num => Math.round(num * 100) / 100;

    gridColWidth.textContent = `${roundToTwo(colWidth)}px`;
    gridContainerWidth.textContent = `${availableWidth}px`;

    // Also update the static labels below to reflect inputs just in case they changed
    const statLabels = document.getElementById('gridResult').querySelectorAll('.text-xl.font-bold');
    if (statLabels.length >= 3) {
        statLabels[0].textContent = cols;
        statLabels[1].textContent = `${gutter}px`;
        statLabels[2].textContent = `${availableWidth}px`;
    }
}

calculateGrid(); // Initial

// --- Color Palette Logic ---
const colorForm = document.getElementById('colorForm');
const nativeColorPicker = document.getElementById('nativeColorPicker');
const baseColorInput = document.getElementById('baseColor');
const customColorField = document.getElementById('customColorField');
const colorPreview = document.getElementById('colorPreview');

const harmonyTypeSelect = document.getElementById('harmonyType');
const paletteResults = document.getElementById('paletteResults');

// Initialize iro.js ColorPicker
const colorPicker = new iro.ColorPicker("#colorPickerUI", {
    width: 250,
    color: "#8b5cf6",
    borderWidth: 1,
    borderColor: "#ffffff33",
    layout: [
        {
            component: iro.ui.Wheel,
            options: {}
        },
        {
            component: iro.ui.Slider,
            options: {
                sliderType: 'value' // brightness slider
            }
        }
    ]
});

// Convert HEX to HSL
function hexToHSL(hex) {
    let r = parseInt(hex.slice(1, 3), 16) / 255;
    let g = parseInt(hex.slice(3, 5), 16) / 255;
    let b = parseInt(hex.slice(5, 7), 16) / 255;

    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0; // achromatic
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

// Convert HSL to HEX
function hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function generateHarmonies(baseHex) {
    const [h, s, l] = hexToHSL(baseHex);

    // Helper to safely wrap hues
    const wh = (hue) => (hue + 360) % 360;

    return {
        complementary: [baseHex, hslToHex(wh(h + 180), s, l)],
        analogous: [hslToHex(wh(h - 30), s, l), baseHex, hslToHex(wh(h + 30), s, l)],
        triadic: [baseHex, hslToHex(wh(h + 120), s, l), hslToHex(wh(h + 240), s, l)],
        split: [baseHex, hslToHex(wh(h + 150), s, l), hslToHex(wh(h + 210), s, l)],
        tetradic: [baseHex, hslToHex(wh(h + 90), s, l), hslToHex(wh(h + 180), s, l), hslToHex(wh(h + 270), s, l)],
        monochromatic: [
            hslToHex(h, s, Math.max(0, l - 40)),
            hslToHex(h, s, Math.max(0, l - 20)),
            baseHex,
            hslToHex(h, s, Math.min(100, l + 20)),
            hslToHex(h, s, Math.min(100, l + 40))
        ]
    };
}

// Math to decide if we should use Black or White text on top of a background color
function getContrastYIQ(hexcolor) {
    hexcolor = hexcolor.replace("#", "");
    var r = parseInt(hexcolor.substr(0, 2), 16);
    var g = parseInt(hexcolor.substr(2, 2), 16);
    var b = parseInt(hexcolor.substr(4, 2), 16);
    var yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#FFFFFF';
}

function renderPaletteGroup(title, colors) {
    const len = colors.length;
    let mobileWidthClass = 'w-full sm:flex-1';
    if (len === 2 || len === 4) mobileWidthClass = 'w-[calc(50%-0.25rem)] sm:flex-1 sm:w-auto h-16 sm:h-24';
    if (len === 3 || len === 5) mobileWidthClass = 'w-[calc(33.333%-0.33rem)] sm:flex-1 sm:w-auto h-16 sm:h-24';

    return `
        <div class="mb-8 last:mb-0 fade-in-up" style="animation-duration: 0.4s">
            <h4 class="text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 text-center sm:text-left">${title}</h4>
            <div class="flex flex-wrap justify-center gap-2 sm:gap-4">
                ${colors.map(color => {
        const textColor = getContrastYIQ(color);
        return `
                    <div class="${mobileWidthClass} rounded-lg shadow-lg relative cursor-pointer group hover:-translate-y-1 transition-transform border border-white/5" 
                         style="background-color: ${color}" 
                         onclick="copyToClipboard('${color}')">
                        <div class="absolute inset-0 flex flex-col items-center justify-center opacity-100 sm:opacity-0 group-hover:opacity-100 bg-black/40 sm:transition-opacity rounded-lg gap-1 overflow-hidden">
                            <span class="text-white font-mono text-[9px] sm:text-xs font-bold tracking-wider">${color}</span>
                            <span class="hidden sm:inline font-mono text-[10px] font-medium tracking-wider" style="color: ${textColor}">Text: ${textColor}</span>
                        </div>
                    </div>
                `}).join('')}
            </div>
        </div>
    `;
}

function updateColorPalette() {
    let hex = baseColorInput.value;
    if (!hex.startsWith('#')) hex = '#' + hex;

    // Ensure valid hex before running math
    if (!/^#[0-9A-F]{6}$/i.test(hex)) return;

    // Sync inputs
    colorPreview.style.backgroundColor = hex;
    baseColorInput.value = hex.toUpperCase();
    nativeColorPicker.value = hex;

    // Adaptive Text Color calculations (x9 Swatches)
    const [h, s, baseL] = hexToHSL(hex);
    const isLightBg = getContrastYIQ(hex) === '#000000';

    // Target lightness for text to ensure readable contrast
    const textL = isLightBg ? 15 : 92;
    const mutedL = isLightBg ? 35 : 75;

    // 1. Primary Text Colors (Core Grays / Neutrals)
    const pt1 = getContrastYIQ(hex); // Pure #000000 or #FFFFFF
    const pt2 = hslToHex(h, Math.max(10, s), textL); // Monochromatic tint/shade
    const pt3 = hslToHex(h, 10, mutedL); // Muted / Soft text

    // 2. Secondary Text Colors (Analogous & Triadic text)
    const st1 = hslToHex((h + 30) % 360, Math.max(50, s), textL); // Analogous 1
    const st2 = hslToHex((h + 330) % 360, Math.max(50, s), textL); // Analogous 2
    const st3 = hslToHex((h + 120) % 360, Math.max(60, s), textL); // Triadic

    // 3. Best Text Colors (Complementary & Split text)
    const bt1 = hslToHex((h + 180) % 360, Math.max(60, s), textL); // Complementary
    const bt2 = hslToHex((h + 150) % 360, Math.max(60, s), textL); // Split 1
    const bt3 = hslToHex((h + 210) % 360, Math.max(60, s), textL); // Split 2

    // Helper dynamically maps to the DOM
    const mapPreview = (prefix, num, textHex) => {
        document.getElementById(`${prefix}Color${num}`).style.backgroundColor = hex;
        document.getElementById(`${prefix}Icon${num}`).style.color = textHex;
        document.getElementById(`${prefix}Hex${num}`).textContent = textHex;
    };

    mapPreview('pt', 1, pt1); mapPreview('pt', 2, pt2); mapPreview('pt', 3, pt3);
    mapPreview('st', 1, st1); mapPreview('st', 2, st2); mapPreview('st', 3, st3);
    mapPreview('bt', 1, bt1); mapPreview('bt', 2, bt2); mapPreview('bt', 3, bt3);

    const harmonies = generateHarmonies(hex);
    const type = harmonyTypeSelect.value;

    let html = '';

    if (type === 'all' || type === 'complementary') html += renderPaletteGroup('Complementary', harmonies.complementary);
    if (type === 'all' || type === 'analogous') html += renderPaletteGroup('Analogous', harmonies.analogous);
    if (type === 'all' || type === 'triadic') html += renderPaletteGroup('Triadic', harmonies.triadic);
    if (type === 'all' || type === 'split') html += renderPaletteGroup('Split Complementary', harmonies.split);
    if (type === 'all' || type === 'tetradic') html += renderPaletteGroup('Tetradic', harmonies.tetradic);
    if (type === 'all' || type === 'monochromatic') html += renderPaletteGroup('Monochromatic', harmonies.monochromatic);
    paletteResults.innerHTML = html;
}

// Event Listeners for Color Tool
colorPicker.on('color:change', function (color) {
    baseColorInput.value = color.hexString.toUpperCase();
    nativeColorPicker.value = color.hexString;
    updateColorPalette();
});

nativeColorPicker.addEventListener('input', (e) => {
    let val = e.target.value;
    colorPicker.color.hexString = val;
    baseColorInput.value = val.toUpperCase();
    updateColorPalette();
});

baseColorInput.addEventListener('input', (e) => {
    let val = e.target.value;
    if (!val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-F]{6}$/i.test(val)) {
        colorPicker.color.hexString = val;
        updateColorPalette();
    }
});

customColorField.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (!val) return;

    // Use browser's native CSS parser to evaluate string colors like 'red', 'hsl()', etc.
    const tempEl = document.createElement('div');
    tempEl.style.color = val;
    document.body.appendChild(tempEl);
    const computedColor = window.getComputedStyle(tempEl).color;
    document.body.removeChild(tempEl);

    // Parse verified rgba string directly to HEX
    if (computedColor && computedColor !== 'rgba(0, 0, 0, 0)') {
        const match = computedColor.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (match) {
            const hex = "#" + (1 << 24 | match[1] << 16 | match[2] << 8 | match[3]).toString(16).slice(1).toUpperCase();
            colorPicker.color.hexString = hex;
            updateColorPalette();
        }
    }
});

harmonyTypeSelect.addEventListener('change', updateColorPalette);
colorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    updateColorPalette();
});

// Copy All Current Colors
document.getElementById('copyColorsBtn').addEventListener('click', () => {
    const swatches = paletteResults.querySelectorAll('span');
    if (swatches.length === 0) return;

    // Extract unique hex codes from the rendered swatches
    const uniqueColors = [...new Set(Array.from(swatches).map(s => s.textContent))];

    copyToClipboard(uniqueColors.join('\n'));
});

// Run initially
updateColorPalette();


form.addEventListener('submit', (e) => {
    e.preventDefault();
    generateScale();
});


// --- Initialization ---
generateScale(); // Run once on load

// --- Core Logic ---

function generateScale() {
    const height = parseFloat(heightInput.value) || 1080;
    const width = parseFloat(widthInput.value) || 1080;
    const unit = unitSelect.value;

    currentScaleData = ELEMENTS.map(el => {
        // Core formula requested by user (proportional to artboard height)
        const size = Math.round(height * el.ratio);
        return {
            ...el,
            size: size,
            unit: unit
        };
    });

    renderTable();
}

function renderTable() {
    resultsTable.innerHTML = '';

    currentScaleData.forEach(item => {
        const row = document.createElement('div');
        row.className = 'flex flex-col sm:grid sm:grid-cols-4 gap-2 sm:gap-4 px-6 py-5 sm:items-center hover:bg-white/5 transition-colors';

        row.innerHTML = `
            <div class="flex items-center gap-4">
                <div class="w-9 h-9 rounded-lg bg-[#2a1a4a] font-heading font-black text-sm flex items-center justify-center text-brand-accent">
                    Aa
                </div>
                <span class="font-bold text-gray-100">${item.label}</span>
                <div class="ml-auto sm:hidden">
                    <button onclick="copyToClipboard('${item.size}${item.unit}')" class="text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded transition-colors" title="Copy Size">
                        <i class='bx bx-copy'></i>
                    </button>
                </div>
            </div>
            <div class="flex items-center justify-between sm:block pl-13 sm:pl-0 font-body text-brand-accent font-bold">
                <span class="sm:hidden text-gray-500 text-xs font-sans font-bold uppercase tracking-wider">Size</span>
                <span>${item.size}${item.unit}</span>
            </div>
            <div class="flex items-center justify-between sm:block pl-13 sm:pl-0 text-gray-400 font-medium text-sm">
                <span class="sm:hidden text-gray-500 text-xs font-sans font-bold uppercase tracking-wider">Ratio</span>
                <span>${(item.ratio * 100).toFixed(1)}% of height</span>
            </div>
            <div class="hidden sm:block text-right">
                <button onclick="copyToClipboard('${item.size}${item.unit}')" class="text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors" title="Copy Size">
                    <i class='bx bx-copy text-lg'></i>
                </button>
            </div>
        `;
        resultsTable.appendChild(row);
    });
}

// --- Utils & Exports ---

window.copyToClipboard = function (text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast(`Copied ${text}`);
    });
}

function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.remove('hidden');
    // small delay for css transition
    setTimeout(() => toast.classList.add('toast-show'), 10);

    setTimeout(() => {
        toast.classList.remove('toast-show');
        setTimeout(() => toast.classList.add('hidden'), 300);
    }, 2500);
}

// Export Modals

exportCSSBtn.addEventListener('click', () => {
    let cssStr = `/* DesignType Auto-Generated Scale */\n\n`;
    currentScaleData.forEach(item => {
        cssStr += `${item.cssTag} {\n  font-size: ${item.size}${item.unit};\n  /* font-weight: ${item.weight}; */\n}\n\n`;
    });

    openExportModal('CSS Variables', cssStr);
});

exportTailwindBtn.addEventListener('click', () => {
    let twStr = `// tailwind.config.js snippet\nmodule.exports = {\n  theme: {\n    extend: {\n      fontSize: {\n`;

    currentScaleData.forEach(item => {
        twStr += `        '${item.id}': '${item.size}${item.unit}',\n`;
    });

    twStr += `      }\n    }\n  }\n}`;
    openExportModal('Tailwind Config', twStr);
});

function openExportModal(title, code) {
    modalTitle.textContent = title;
    modalCode.textContent = code;

    modal.classList.remove('hidden');
    // trigger animation
    setTimeout(() => {
        modal.classList.add('modal-show');
        modalContent.classList.add('modal-content-open');
    }, 10);
}

function closeExportModal() {
    modal.classList.remove('modal-show');
    modalContent.classList.remove('modal-content-open');
    setTimeout(() => modal.classList.add('hidden'), 300);
}

closeModal.addEventListener('click', closeExportModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeExportModal();
});

copyExportBtn.addEventListener('click', () => {
    copyToClipboard(modalCode.textContent);
});
