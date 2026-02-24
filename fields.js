/**
 * ========================================
 * КОНФИГУРАЦИЯ ПОЛЕЙ ДАННЫХ
 * ========================================
 * Структура каждого поля:
 * - key: имя поля в JSON
 * - label: отображаемое название
 * - type: тип поля ('text', 'number', 'link', 'image', 'date', 'coordinates')
 * - order: порядок отображения
 * - icon: иконка для поля (эмодзи)
 * - tooltip: показывать в тултипе при наведении
 * - popup: показывать в попапе при клике
 * - detail: показывать в детальной панели
 */
const USE_IMAGES = true; //Использовать изображения

const FIELDS_CONFIG = {
    // Все поля с полной конфигурацией
    fields: [
        { 
            key: 'nameObj', 
            label: 'Название ЖК', 
            type: 'text', 
            order: 1, 
            icon: '🏷️',
            tooltip: true,
            popup: true,
            detail: true
        },
        { 
            key: 'devShortNm', 
            label: 'Застройщик', 
            type: 'text', 
            order: 2, 
            icon: '🏗️',
            tooltip: false,
            popup: true,
            detail: true
        },
        { 
            key: 'objAddress', 
            label: 'Адрес', 
            type: 'text', 
            order: 3, 
            icon: '📍',
            tooltip: false,
            popup: true,
            detail: true
        },
        { 
            key: 'objReadyDesc', 
            label: 'Готовность', 
            type: 'text', 
            order: 4, 
            icon: '🚧',
            tooltip: false,
            popup: true,
            detail: true
        },
        { 
            key: 'objReady100PercDt', 
            label: 'Дата сдачи', 
            type: 'date', 
            order: 5, 
            icon: '📅',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'objFloorCnt', 
            label: 'Количество этажей', 
            type: 'number', 
            order: 6, 
            icon: '🏢',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'objFlatCnt', 
            label: 'Количество квартир', 
            type: 'number', 
            order: 7, 
            icon: '🏠',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'wallMaterialShortDesc', 
            label: 'Материал стен', 
            type: 'text', 
            order: 8, 
            icon: '🧱',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'objLkClassDesc', 
            label: 'Класс жилья', 
            type: 'text', 
            order: 9, 
            icon: '⭐',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'soldOutPerc', 
            label: '% распроданности', 
            type: 'percent', 
            order: 10, 
            icon: '📈',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'infrastructureIndexValue', 
            label: 'Баллы инфраструктуры', 
            type: 'number', 
            order: 11, 
            icon: '📊',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'objEnergyEffShortDesc', 
            label: 'Энергоэффективность', 
            type: 'text', 
            order: 12, 
            icon: '💡',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'devPhoneNum', 
            label: 'Тел. застройщика', 
            type: 'text', 
            order: 13, 
            icon: '📞',
            tooltip: false,
            popup: true,
            detail: true
        },
        { 
            key: 'developerDevSite', 
            label: 'Сайт', 
            type: 'link', 
            order: 14, 
            icon: '🌐',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'developerDevEmail', 
            label: 'Email застройщика', 
            type: 'text', 
            order: 15, 
            icon: '✉️',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'objLkSaleDepEmail', 
            label: 'Email офиса продаж', 
            type: 'text', 
            order: 16, 
            icon: '🏬',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'miniUrl', 
            label: 'Фотография', 
            type: 'image', 
            order: 17, 
            icon: '📸',
            tooltip: false,
            popup: true,
            detail: true
        },
        { 
            key: 'id', 
            label: 'ID на Наш.Дом.рф', 
            type: 'text', 
            order: 18, 
            icon: '🔢',
            tooltip: false,
            popup: false,
            detail: true
        },
        { 
            key: 'objCoordinates', 
            label: 'Координаты', 
            type: 'coordinates', 
            order: 999, 
            icon: '',
            tooltip: false,
            popup: false,
            detail: false
        }
    ],
    
    /**
     * Функции форматирования для разных типов полей
     */
    formatters: {
        // Форматирование чисел с пробелами-разделителями
        number: function(value) {
            if (value === null || value === undefined || value === '') return '-';
            const num = parseFloat(value);
            if (isNaN(num)) return '-';
            return num.toLocaleString('ru-RU');
        },
        
        // Форматирование ссылок
        link: function(value) {
            if (!value) return '-';
            const url = value.startsWith('http') ? value : `http://${value}`;
            return `<a href="${url}" target="_blank" class="card-link" rel="noopener noreferrer">${value}</a>`;
        },
        
        // Форматирование дат
        date: function(value) {
            if (!value) return '-';
            // Поддержка разных форматов дат
            const date = new Date(value);
            if (isNaN(date)) return value;
            return date.toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        },

        // Форматирование процентов
        percent: function(value) {
        if (value === null || value === undefined || value === '') return '-';
        
        // Преобразуем в строку и заменяем запятую на точку (для русских форматов)
        const strValue = String(value).replace(',', '.').trim();
        let num = parseFloat(strValue);
        
        if (isNaN(num)) return value;        
        // Если значение < 1 — это доля (0.75), умножаем на 100
        // Если >= 1 — уже в процентах (75), оставляем как есть
        const percentValue = num < 1 ? num * 100 : num;
        
        // Округляем до целого числа и добавляем символ %
        return Math.round(percentValue) + '%';
    },
        
        // Форматирование изображений
        image: function(value) {
            if (!USE_IMAGES || !value) return '<div class="no-image">📷 Фото отключены</div>';
            if (!value || value === '-') {
                return '<div class="no-image">📷 Фото отсутствует</div>';
            }
            return `
                <div class="field-image-wrapper">
                    <img 
                        src="${value}" 
                        alt="Фотография объекта" 
                        class="field-image"
                        loading="lazy"
                        onerror="this.parentElement.innerHTML='<div class=\\'no-image\\'>📷 Фото недоступно</div>'"
                    >
                </div>
            `;
        },
        
        // Координаты (не отображаются в интерфейсе)
        coordinates: function(value) {
            return ''; // Поле не отображается
        },
        
        // Стандартное форматирование текста
        default: function(value) {
            if (value === null || value === undefined || value === '') return '-';
            return String(value).trim();
        }
    },
    
    /**
     * Получение конфигурации поля по ключу
     */
    getField: function(key) {
        return this.fields.find(f => f.key === key) || null;
    },
    
    /**
     * Форматирование значения поля
     */
    formatValue: function(key, value) {
        const field = this.getField(key);
        const formatterType = field ? field.type : 'default';
        const formatter = this.formatters[formatterType] || this.formatters.default;
        return formatter ? formatter(value) : this.formatters.default(value);
    },
    
    /**
     * Получение полей для тултипа (при наведении)
     */
    getTooltipFields: function() {
        return this.fields.filter(f => f.tooltip).sort((a, b) => a.order - b.order);
    },
    
    /**
     * Получение полей для попапа (краткая информация)
     */
    getPopupFields: function() {
        return this.fields.filter(f => f.popup).sort((a, b) => a.order - b.order);
    },
    
    /**
     * Получение полей для детальной панели
     */
    getDetailFields: function() {
        return this.fields.filter(f => f.detail).sort((a, b) => a.order - b.order);
    },
    
    /**
     * Проверка, есть ли детальная информация для объекта
     */
    hasDetailInfo: function(properties) {
        const detailFields = this.getDetailFields();
        return detailFields.some(field => {
            const value = properties[field.key];
            return value !== undefined && value !== null && value !== '' && value !== '-';
        });
    },
    getDetailMainFields: function() {
        return [
            { key: 'devProjectNm', label: 'Название ЖК', icon: '🏗️' },
            { key: 'devShortNm', label: 'Застройщик', icon: '👤' }
        ];
    },    
    /**
     * Поле для фото
     */
    getDetailPhotoField: function() {
        return { key: 'objPhoto', label: 'Фото', icon: '📷' };
    },
    
    /**
     * Поля для основной таблицы информации
     */
    getDetailInfoFields: function() {
        return [
            { key: 'objAddress', label: 'Адрес', icon: '📍' },
            { key: 'objStageNm', label: 'Этап строительства', icon: '🏗️' },
            { key: 'objStatusNm', label: 'Статус', icon: '📊' },
            { key: 'objReady100PercDt', label: 'Дата ввода', icon: '📅' },
            { key: 'objFlatCnt', label: 'Кол-во квартир', icon: '🏠' },
            { key: 'devSite', label: 'Сайт застройщика', icon: '🌐' }
        ];
    },
    
    /**
     * Поле для атрибуции (незаметное внизу)
     */
    getDetailAttributionField: function() {
        return { key: 'id', label: 'ID', icon: '' };
    }
};