// font awesome
import '../css/tailwind.css';
// import 'bootstrap/dist/css/bootstrap.min.css';
// import 'bootstrap';
import $ from 'jquery';
import {
    getPalettesForTheme,
    getPreferredTheme,
    getPreferredPalette,
    applyTheme,
    setTheme,
    setPalette,
} from './theme.js';


import { library, dom } from "@fortawesome/fontawesome-svg-core";
import { faGithub, faFacebookSquare, faXTwitter, faInstagram, faThreads, faYoutube } from "@fortawesome/free-brands-svg-icons";
import { faFileContract, faAt, faSun, faMoon, faPalette, faFileMedical, faPlusCircle, faFolder, faFolderOpen, faGlobe, faAngleDoubleLeft, faAngleDoubleRight, faBook, faCopy, faBars, faCheck, faTimes, faRotateLeft } from "@fortawesome/free-solid-svg-icons";

library.add(faGithub, faFacebookSquare, faXTwitter, faInstagram, faThreads, faYoutube, faFileContract, faAt, faSun, faMoon, faPalette, faFileMedical, faPlusCircle, faFolder, faFolderOpen, faGlobe, faAngleDoubleLeft, faAngleDoubleRight, faBook, faCopy, faBars, faCheck, faTimes, faRotateLeft);
dom.watch();

// redirect to legacy version
$('#link_legacy').on('click', function (event) {
    event.preventDefault();
    const fileName = window.location.pathname.split('/').pop() || 'index.html';
    window.location.href = '../legacy/ajcc/' + fileName;
});

// show about modal (點擊 About 按鈕或版本號徽章皆可開啟)
$('#link_about, #app-version-badge').on('click', function (event) {
    event.preventDefault(); // To prevent following the link (optional)
    const modal = document.querySelector('#aboutModalLong');
    if (modal) {
        modal.showModal();
    }
});

// Dark Mode & Palette Logic
// 立即套用偏好主題與配色，防治 FOUC
applyTheme(getPreferredTheme());

/**
 * 依據目前的明暗模式重繪調色盤下拉選單
 * @param {'dark' | 'light'} themeMode
 */
function renderPaletteDropdown(themeMode) {
    const $list = $('#palette_options_list');
    const $header = $('#palette_dropdown_header');
    if (!$list.length) return;

    const activePalette = getPreferredPalette(themeMode);
    const availablePalettes = getPalettesForTheme(themeMode);
    $header.text(themeMode === 'dark' ? 'Dark Palette' : 'Light Palette');
    $list.empty();

    availablePalettes.forEach((p) => {
        const swatches = themeMode === 'dark' ? p.dark : p.light;
        const isActive = p.id === activePalette;
        const $btn = $('<button>', {
            type: 'button',
            role: 'menuitemradio',
            'aria-checked': String(isActive),
            'data-palette-id': p.id,
            class: 'palette-option w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md transition-colors cursor-pointer text-left',
        });

        const $left = $('<span>', { class: 'flex items-center gap-2 min-w-0' });
        const $dots = $('<span>', { class: 'inline-flex items-center gap-1 shrink-0' });
        [swatches.bg, swatches.surface, swatches.accent].forEach((color) => {
            $dots.append(
                $('<span>', {
                    class: 'w-2.5 h-2.5 rounded-full border border-black/20 dark:border-white/25 inline-block',
                    css: { backgroundColor: color },
                })
            );
        });
        $left.append($dots, $('<span>', { class: 'truncate', text: p.label }));

        const $check = $('<span>', {
            class: isActive ? 'text-blue-600 dark:text-blue-400 text-[11px] shrink-0' : 'opacity-0 text-[11px] shrink-0',
            text: '✓',
        });

        $btn.append($left, $check);
        $list.append($btn);
    });
}

function closePaletteDropdown() {
    $('#palette_dropdown').addClass('hidden');
    $('#btn_palette_picker').attr('aria-expanded', 'false');
}

$(document).ready(function () {
    // 確保 DOM 載入後 UI 控制項（checkbox 與 palette 選單）狀態同步
    const currentTheme = getPreferredTheme();
    applyTheme(currentTheme);
    $('#checkbox_dark_mode').prop('checked', currentTheme === 'dark');
    renderPaletteDropdown(currentTheme);

    $('#checkbox_dark_mode').on('change', function () {
        const newTheme = this.checked ? 'dark' : 'light';
        setTheme(newTheme);
        renderPaletteDropdown(newTheme);
    });

    // 調色盤按鈕展開 / 收合
    $('#btn_palette_picker').on('click', function (event) {
        event.stopPropagation();
        const $dropdown = $('#palette_dropdown');
        const isHidden = $dropdown.hasClass('hidden');
        if (isHidden) {
            const activeTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            renderPaletteDropdown(activeTheme);
            $dropdown.removeClass('hidden');
            $(this).attr('aria-expanded', 'true');
        } else {
            closePaletteDropdown();
        }
    });

    // 點擊配色選項即時套用
    $('#palette_options_list').on('click', '.palette-option', function (event) {
        event.stopPropagation();
        const paletteId = $(this).attr('data-palette-id');
        const activeTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        if (paletteId) {
            setPalette(paletteId, activeTheme);
            renderPaletteDropdown(activeTheme);
        }
        closePaletteDropdown();
    });

    // 點擊選單外部或按 Esc 關閉調色盤選單
    $(document).on('click', function (event) {
        if (!$(event.target).closest('#palette_picker_wrapper').length) {
            closePaletteDropdown();
        }
    });
    $(document).on('keydown', function (event) {
        if (event.key === 'Escape') {
            closePaletteDropdown();
        }
    });

    // 首幀繪製完成後再重新啟用過渡動畫，確保換頁無閃爍且互動維持滑順
    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.documentElement.classList.remove('preload-no-transition');
            });
        });
    } else {
        document.documentElement.classList.remove('preload-no-transition');
    }
});

// Global behavior: Close dialog when clicking outside (backdrop)
document.addEventListener('click', (event) => {
    if (event.target.tagName === 'DIALOG') {
        const rect = event.target.getBoundingClientRect();
        const isInDialog = (
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width
        );
        if (!isInDialog) {
            event.target.close();
        }
    }
});
