/**
 * ========================================
 * ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
 * ========================================
 */
let map = null;                          // Объект карты OpenLayers
let baseLayers = {};                     // Базовые слои карты
let activeBaseLayer = 'osm';             // Текущий активный слой
let markersSource = null;                // Источник данных для меток
let markersLayer = null;                 // Слой меток
let vectorSource = null;                 // Источник векторных данных
let vectorLayer = null;                  // Слой векторных данных
let bufferSource = null;                 // Источник буферных зон
let bufferLayer = null;                  // Слой буферных зон
let measureSource = null;                // Источник измерений
let measureLayer = null;                 // Слой измерений
let drawInteraction = null;              // Интеракция рисования
let geolocation = null;                  // Объект геолокации
let isMeasureActive = false;             // Флаг активности линейки
let isBufferActive = false;              // Флаг активности буфера
let allFeatures = [];                    // Массив всех загруженных объектов
let popup = null;                        // Попап при клике
let tooltipOverlay = null;               // Тултип при наведении
let detailPanelVisible = false;          // Флаг видимости детальной панели
let currentFeature = null;               // Текущий выбранный объект
let eventListenersInitialized = false;   // Флаг инициализации обработчиков
/**
 * ========================================
 * ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
 * ========================================
 */
document.addEventListener('DOMContentLoaded', initApplication);
function initApplication() {
    console.log('🚀 Инициализация приложения...');
    initMap();
    initControls();
    initEventListeners();
    updateClearButtonState();
    console.log('✅ Приложение инициализировано');
}
/**
 * ========================================
 * ИНИЦИАЛИЗАЦИЯ КАРТЫ
 * ========================================
 */
function initMap() {
    console.log('🗺️ Инициализация карты...');
    // Базовые слои
    baseLayers = {
        osm: new ol.layer.Tile({
            source: new ol.source.OSM(),
            visible: true
        }),
        satellite: new ol.layer.Tile({
            source: new ol.source.XYZ({
                url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                attributions: 'Tiles © <a href="https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer">ArcGIS</a>'
            }),
            visible: false
        }),
        topo: new ol.layer.Tile({
            source: new ol.source.XYZ({
                url: 'https://{a-c}.tile.opentopomap.org/{z}/{x}/{y}.png',
                attributions: 'Map © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: © <a href="https://opentopomap.org">OpenTopoMap</a>'
            }),
            visible: false
        }),
        dark: new ol.layer.Tile({
            source: new ol.source.XYZ({
                url: 'https://{a-c}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
                attributions: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>'
            }),
            visible: false
        })
    };
    // Слой меток
    markersSource = new ol.source.Vector();
    markersLayer = new ol.layer.Vector({
        source: markersSource,
        style: createMarkerStyle
    });
    // Слой векторных данных
    vectorSource = new ol.source.Vector();
    vectorLayer = new ol.layer.Vector({
        source: vectorSource,
        style: createVectorStyle
    });
    // Слой буферных зон
    bufferSource = new ol.source.Vector();
    bufferLayer = new ol.layer.Vector({
        source: bufferSource,
        style: createBufferStyle
    });
    // Слой измерений
    measureSource = new ol.source.Vector();
    measureLayer = new ol.layer.Vector({
        source: measureSource,
        style: createMeasureStyle
    });
    // Создание карты БЕЗ встроенных контролов
    map = new ol.Map({
        target: 'map',
        layers: [
            baseLayers.osm,
            baseLayers.satellite,
            baseLayers.topo,
            baseLayers.dark,
            markersLayer,
            vectorLayer,
            bufferLayer,
            measureLayer
        ],
        view: new ol.View({
            center: ol.proj.fromLonLat([47.0000, 55.0000]),
            zoom: 7
        }),
        controls: ol.control.defaults({
            attribution: false,
            zoom: false
        }).extend([
            new ol.control.ScaleLine({
                target: document.getElementById('scale-line'),
                units: 'metric'
            })
        ])
    });
    // Создание попапа
    const popupContainer = document.getElementById('popup');
    const popupContent = document.getElementById('popup-content');
    const popupCloser = document.getElementById('popup-closer');
    popup = new ol.Overlay({
        element: popupContainer,
        autoPan: true,
        autoPanAnimation: {
            duration: 250
        }
    });
    map.addOverlay(popup);
    popupCloser.onclick = function() {
        popup.setPosition(undefined);
        popupCloser.blur();
        return false;
    };
    // Создание тултипа
    const tooltipElement = document.createElement('div');
    tooltipElement.className = 'ol-tooltip';
    tooltipElement.style.display = 'none';
    tooltipOverlay = new ol.Overlay({
        element: tooltipElement,
        offset: [5, -20],
        positioning: 'bottom-center',
        stopEvent: false
    });
    map.addOverlay(tooltipOverlay);
    // РУЧНОЕ ОБНОВЛЕНИЕ КООРДИНАТ
    map.on('pointermove', function(e) {
        if (e.dragging) {
            return;
        }
        try {
            const coordinate = ol.proj.toLonLat(e.coordinate);
            const lon = coordinate[0].toFixed(5);
            const lat = coordinate[1].toFixed(5);
            const coordEl = document.getElementById('coordinates-display');
            if (coordEl) {
                coordEl.innerHTML = `${lat}, ${lon}`;
            }
        } catch (error) {
            console.error('Ошибка отображения координат:', error);
        }
    });
    console.log('✅ Карта инициализирована');
}
/**
 * ========================================
 * СОЗДАНИЕ СТИЛЕЙ
 * ========================================
 */
function createMarkerStyle(feature) {
    return new ol.style.Style({
        image: new ol.style.Icon({
            src: 'https://cdn-icons-png.flaticon.com/32/14034/14034740.png',
            color: '#011e6e8f',
            anchor: [0.5, 1],
            scale: 1.2,
            imgSize: [32, 32]
        }),
        zIndex: 100
    });
}
function createVectorStyle(feature) {
    const geometryType = feature.getGeometry().getType();
    if (geometryType === 'Polygon' || geometryType === 'MultiPolygon') {
        return new ol.style.Style({
            fill: new ol.style.Fill({
                color: 'rgba(52, 152, 219, 0.3)'
            }),
            stroke: new ol.style.Stroke({
                color: '#3498db',
                width: 2
            })
        });
    } else if (geometryType === 'LineString' || geometryType === 'MultiLineString') {
        return new ol.style.Style({
            stroke: new ol.style.Stroke({
                color: '#e74c3c',
                width: 3
            })
        });
    } else {
        return new ol.style.Style({
            image: new ol.style.Circle({
                radius: 6,
                fill: new ol.style.Fill({
                    color: 'rgba(46, 204, 113, 0.8)'
                }),
                stroke: new ol.style.Stroke({
                    color: 'white',
                    width: 2
                })
            })
        });
    }
}
function createBufferStyle(feature) {
    return new ol.style.Style({
        fill: new ol.style.Fill({
            color: 'rgba(155, 89, 182, 0.2)'
        }),
        stroke: new ol.style.Stroke({
            color: '#42caad',
            width: 2,
            lineDash: [5, 5]
        })
    });
}
function createMeasureStyle(feature) {
    const geometry = feature.getGeometry();
    const styles = [];
    // === СТИЛЬ ЛИНИИ ===
    styles.push(new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: '#ff9c46',
            width: 2,
            lineCap: 'round',
            lineJoin: 'round'
        })
    }));
    // === СТИЛЬ ДЛЯ ВСЕХ ТОЧЕК ЛИНИИ (вершин) ===
    if (geometry.getType() === 'LineString') {
        const coords = geometry.getCoordinates();
        coords.forEach(function(coord, index) {
            styles.push(new ol.style.Style({
                geometry: new ol.geom.Point(coord),
                image: new ol.style.Circle({
                    radius: 3,
                    fill: new ol.style.Fill({
                        color: '#ff9c46'
                    }),
                    stroke: new ol.style.Stroke({
                        color: 'white',
                        width: 2
                    })
                }),
                zIndex: 101
            }));
        });
    }
    return styles;
}
/**
 * ========================================
 * ИНИЦИАЛИЗАЦИЯ ЭЛЕМЕНТОВ УПРАВЛЕНИЯ
 * ========================================
 */
function initControls() {
    console.log('🎛️ Инициализация элементов управления...');
}
/**
 * ========================================
 * ИНИЦИАЛИЗАЦИЯ ОБРАБОТЧИКОВ СОБЫТИЙ
 * ========================================
 */
function initEventListeners() {
    if (eventListenersInitialized) {
        console.warn('⚠️ initEventListeners уже вызывалась!');
        return;
    }
    eventListenersInitialized = true;
    console.log('👂 Инициализация обработчиков событий...');
    // Вспомогательная функция: безопасное добавление обработчика
    const safeAdd = (id, event, handler) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(event, handler);
        else console.warn(`⚠️ Элемент #${id} не найден`);
    };
    // === УПРАВЛЕНИЕ МАСШТАБОМ ===
    safeAdd('zoom-in', 'click', () => map.getView().animate({ zoom: map.getView().getZoom() + 1, duration: 200 }));
    safeAdd('zoom-out', 'click', () => map.getView().animate({ zoom: map.getView().getZoom() - 1, duration: 200 }));
    // === ЗАГРУЗКА ДАННЫХ ===
    let isFileDialogOpen = false;
    safeAdd('load-json-btn', 'click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isFileDialogOpen) {
            console.log('📁 Диалог уже открыт, игнорируем');
            return;
        }
        console.log('📁 Кнопка "Загрузить данные" нажата');
        const input = document.getElementById('json-upload');
        if (input) {
            input.value = '';
            input.click();
            isFileDialogOpen = true;
            setTimeout(() => { isFileDialogOpen = false; }, 100);
        }
    });
    // Отдельный обработчик для инпута
    const fileInput = document.getElementById('json-upload');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            console.log('📁 Файл выбран:', e.target.files);
            if (e.target.files.length > 0) {
                const file = e.target.files[0];
                console.log('📁 Загрузка файла:', file.name);
                const reader = new FileReader();
                reader.onload = function(e) {
                    console.log('📁 Файл прочитан, парсинг JSON...');
                    try {
                        const geojsonData = JSON.parse(e.target.result);
                        console.log('✅ JSON распарсен, объектов:',
                            geojsonData.features ? geojsonData.features.length : 'неизвестно');
                        processGeoJSON(geojsonData);
                    } catch (error) {
                        console.error('❌ Ошибка парсинга JSON:', error);
                        updateStatusInfo(`❌ Ошибка: ${error.message}`, 'error');
                    }
                };
                reader.onerror = function() {
                    console.error('❌ Ошибка чтения файла');
                    updateStatusInfo('❌ Ошибка чтения файла', 'error');
                };
                reader.readAsText(file);
            }
        });
    } else {
        console.warn('⚠️ Инпут #json-upload не найден при инициализации');
    }
    // === ИНСТРУМЕНТЫ ===
    safeAdd('measure-btn', 'click', toggleMeasureTool);
    safeAdd('clear-all-btn', 'click', clearAllMeasurements);
    safeAdd('geolocation-btn', 'click', getUserLocation);
    // === ВЕКТОР ===
    safeAdd('load-vector-btn', 'click', loadVectorData);
    safeAdd('toggle-vector-btn', 'click', toggleVectorLayer);
    // === ПОПАП И ПАНЕЛИ ===
    safeAdd('popup-more-btn', 'click', () => {
        if (currentFeature) { showDetailPanel(currentFeature); popup.setPosition(undefined); }
    });
    safeAdd('close-detail-btn', 'click', hideDetailPanel);
    // === АТРИБУЦИЯ ===
    setTimeout(() => {
        const attrBtn = document.getElementById('attribution-btn');
        const attrContent = document.getElementById('attribution-content');
        if (attrBtn && attrContent) {
            console.log('✅ Атрибуция: элементы найдены');
            const newBtn = attrBtn.cloneNode(true);
            attrBtn.parentNode.replaceChild(newBtn, attrBtn);
            const newContent = attrContent.cloneNode(true);
            attrContent.parentNode.replaceChild(newContent, attrContent);
            const btn = document.getElementById('attribution-btn');
            const content = document.getElementById('attribution-content');
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                console.log('© Кнопка атрибуции нажата');
                content.classList.toggle('show');
            });
            document.addEventListener('click', function(e) {
                if (content.classList.contains('show') &&
                    !btn.contains(e.target) && !content.contains(e.target)) {
                    content.classList.remove('show');
                }
            });
            updateAttribution();
        } else {
            console.error('❌ Атрибуция: элементы не найдены');
        }
    }, 100);
    // === ИНИЦИАЛИЗАЦИЯ ВЫПАДАЮЩИХ МЕНЮ ===
    ['layer', 'buffer'].forEach(type => {
        const btn = document.getElementById(`${type}-btn`);
        const menu = document.getElementById(`${type}-menu`);
        if (!btn || !menu) {
            console.warn(`⚠️ Меню ${type} не инициализировано (элементы отсутствуют)`);
            return;
        }
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.dropdown-menu').forEach(m => {
                if (m !== menu && m.classList.contains('show')) {
                    m.classList.remove('show');
                }
            });
            if (type === 'buffer') {
                if (!isBufferActive) {
                    toggleBufferTool();
                    menu.classList.add('show');
                } else {
                    toggleBufferTool();
                    menu.classList.remove('show');
                }
            } else {
                menu.classList.toggle('show');
            }
        });
        document.addEventListener('click', (e) => {
            if (menu.classList.contains('show') &&
                !btn.contains(e.target) && !menu.contains(e.target)) {
                menu.classList.remove('show');
            }
        });
        menu.querySelectorAll('.dropdown-item').forEach(item => {
            item.addEventListener('click', () => {
                if (type === 'layer') {
                    const layerName = item.getAttribute('data-layer');
                    switchBaseLayer(layerName);
                    menu.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
                    item.classList.add('active');
                } else if (type === 'buffer') {
                    window.selectedBufferRadius = item.getAttribute('data-radius');
                    updateStatusInfo(`Буфер: ${window.selectedBufferRadius}м`, 'success');
                }
                menu.classList.remove('show');
            });
        });
    });
    // === НАВЕДЕНИЕ НА КАРТУ ДЛЯ ТУЛТИПА ===
    map.on('pointermove', function(e) {
        if (e.dragging) {
            tooltipOverlay.setPosition(undefined);
            return;
        }
        const pixel = map.getEventPixel(e.originalEvent);
        const feature = map.forEachFeatureAtPixel(pixel, function(feature) {
            return feature;
        }, {
            layerFilter: function(layer) {
                return layer === markersLayer;
            }
        });
        if (feature) {
            const tooltipEl = tooltipOverlay.getElement();
            const properties = feature.getProperties().properties;
            if (properties) {
                let tooltipValue = null;
                const tooltipFields = FIELDS_CONFIG.getTooltipFields();
                for (const field of tooltipFields) {
                    const value = properties[field.key];
                    if (value && value !== '' && value !== '-') {
                        tooltipValue = value;
                        break;
                    }
                }
                if (!tooltipValue && properties.devShortNm) {
                    tooltipValue = properties.devShortNm;
                }
                if (!tooltipValue && properties.objAddress) {
                    tooltipValue = properties.objAddress;
                }
                if (!tooltipValue && properties.id) {
                    tooltipValue = `ID: ${properties.id}`;
                }
                if (tooltipValue) {
                    tooltipEl.innerHTML = tooltipValue;
                    tooltipEl.style.display = 'block';
                    tooltipOverlay.setPosition(e.coordinate);
                    return;
                }
            }
        }
        tooltipOverlay.setPosition(undefined);
    });
    // === КЛИК ПО КАРТЕ ===
    map.on('click', function(e) {
        tooltipOverlay.setPosition(undefined);
        if ((isMeasureActive && drawInteraction) || isBufferActive) {
            if (isBufferActive) {
                const radius = window.selectedBufferRadius ? parseInt(window.selectedBufferRadius) : 500;
                createBufferAtCoordinate(e.coordinate, radius);
            }
            return;
        }
        const feature = map.forEachFeatureAtPixel(e.pixel, function(f) {
            return f;
        }, {
            layerFilter: function(layer) {
                return layer === markersLayer;
            },
            hitTolerance: 8
        });
        if (feature) {
            currentFeature = feature;
            if (detailPanelVisible) {
                updateDetailPanel(feature);
            } else {
                showPopup(feature, e.coordinate);
            }
        } else {
            popup.setPosition(undefined);
        }
    });
    console.log('✅ Обработчики событий инициализированы');
}
/**
 * ========================================
 * РАБОТА С БАЗОВЫМИ СЛОЯМИ
 * ========================================
 */
function switchBaseLayer(layerName) {
    console.log(`🔄 Переключение слоя на: ${layerName}`);
    if (baseLayers[activeBaseLayer]) {
        baseLayers[activeBaseLayer].setVisible(false);
    }
    if (baseLayers[layerName]) {
        baseLayers[layerName].setVisible(true);
        activeBaseLayer = layerName;
        updateStatusInfo(`Слой: ${layerName}`, 'success');
    } else {
        console.error(`Слой "${layerName}" не найден`);
        updateStatusInfo(`Ошибка: слой "${layerName}" не найден`, 'error');
    }
    updateAttribution();
}
/**
 * ========================================
 * ЗАГРУЗКА ДАННЫХ
 * ========================================
 */
function processGeoJSON(geojsonData) {
    console.log('⚙️ Обработка данных JSON...');
    markersSource.clear();
    allFeatures = [];
    let dataArray = [];
    if (Array.isArray(geojsonData)) {
        dataArray = geojsonData;
    } else if (geojsonData.features && Array.isArray(geojsonData.features)) {
        dataArray = geojsonData.features;
    } else if (geojsonData.data && Array.isArray(geojsonData.data)) {
        dataArray = geojsonData.data;
    } else {
        console.error('❌ Неподдерживаемый формат данных');
        console.error('Ключи объекта:', Object.keys(geojsonData));
        updateStatusInfo('Ошибка: неподдерживаемый формат данных', 'error');
        return;
    }
    dataArray.forEach(function(item, index) {
        try {
            const properties = item.properties || item;
            let coordinates = null;
            if (properties.objCoordinates) {
                const coordStr = String(properties.objCoordinates).trim();
                const parts = coordStr.split(',').map(s => s.trim());
                if (parts.length === 2) {
                    const lat = parseFloat(parts[0]);
                    const lon = parseFloat(parts[1]);
                    if (!isNaN(lat) && !isNaN(lon)) {
                        coordinates = [lon, lat];
                    } else {
                        console.warn(`⚠️ Неверные координаты в объекте #${index}: ${coordStr}`);
                    }
                } else {
                    console.warn(`⚠️ Неверный формат координат в объекте #${index}: ${coordStr}`);
                }
            }
            if (!coordinates || isNaN(coordinates[0]) || isNaN(coordinates[1])) {
                return;
            }
            const feature = new ol.Feature({
                geometry: new ol.geom.Point(ol.proj.fromLonLat(coordinates)),
                properties: properties
            });
            allFeatures.push({ properties: properties });
            markersSource.addFeature(feature);
        } catch (error) {
            console.error(`❌ Ошибка обработки объекта #${index}:`, error, item);
        }
    });
    console.log(`✅ Обработано ${allFeatures.length} объектов`);
    if (allFeatures.length > 0) {
        centerMapOnFeatures();
        updateStatusInfo(`Загружено ${allFeatures.length} объектов`, 'success');
        updateClearButtonState();
    } else {
        updateStatusInfo('⚠️ Не найдено объектов с корректными координатами', 'error');
    }
}
function centerMapOnFeatures() {
    const extent = markersSource.getExtent();
    if (!ol.extent.isEmpty(extent)) {
        const padding = ol.extent.getWidth(extent) * 0.1;
        const paddedExtent = ol.extent.buffer(extent, padding);
        map.getView().fit(paddedExtent, {
            padding: [70, 350, 70, 70],
            duration: 1000,
            maxZoom: 15
        });
        console.log('✅ Карта центрирована на объектах');
    } else {
        console.warn('⚠️ Невозможно центрировать: нет объектов');
    }
}
/**
 * ========================================
 * ГЕОЛОКАЦИЯ
 * ========================================
 */
function getUserLocation() {
    if (!navigator.geolocation) {
        updateStatusInfo('❌ Геолокация не поддерживается', 'error');
        return;
    }
    updateStatusInfo('📍 Определение местоположения...', 'success');
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const [lon, lat] = [position.coords.longitude, position.coords.latitude];
            const coordinate = ol.proj.fromLonLat([lon, lat]);
            map.getView().animate({
                center: coordinate,
                zoom: 13,
                duration: 1000
            });
            updateStatusInfo(`📍 Центр: ${lat.toFixed(5)}, ${lon.toFixed(5)}`, 'success');
        },
        (error) => {
            console.error('Ошибка геолокации:', error);
            updateStatusInfo(`❌ Ошибка: ${error.message}`, 'error');
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
}
/**
 * ========================================
 * ПОПАП И ДЕТАЛЬНАЯ ПАНЕЛЬ
 * ========================================
 */
function showPopup(feature, coordinate) {
    const properties = feature.getProperties().properties;
    if (!properties) {
        console.warn('⚠️ У объекта нет свойств');
        popup.setPosition(undefined);
        return;
    }
    const popupContent = document.getElementById('popup-content');
    if (!popupContent) {
        console.error('❌ Элемент #popup-content не найден!');
        return;
    }
    const contentHTML = generatePopupContent(properties);
    popupContent.innerHTML = contentHTML;
    const popupElement = popup.getElement();
    if (popupElement) {
        popupElement.style.display = 'block';
    }
    popup.setPosition(coordinate);
}
function generatePopupContent(properties) {
    let html = '';
    const popupFields = FIELDS_CONFIG.getPopupFields();
    popupFields.forEach(function(field) {
        const value = properties[field.key];
        if (value !== undefined && value !== null && value !== '') {
            const formattedValue = FIELDS_CONFIG.formatValue(field.key, value);
            const icon = field.icon || '';
            html += `
                <div class="popup-field">
                    <span class="popup-field-label">${icon} ${field.label}:</span>
                    <div class="popup-field-value">${formattedValue}</div>
                </div>
            `;
        }
    });
    if (html === '') {
        html = '<p style="color: #7f8c8d; text-align: center;">Нет данных</p>';
    }
    return html;
}

function showDetailPanel(feature) {
    const properties = feature.getProperties().properties;
    if (!properties) return;
    const detailContent = document.getElementById('detail-content');
    detailContent.innerHTML = generateDetailContent(properties);
    const detailPanel = document.getElementById('detail-panel');
    detailPanel.style.display = 'flex';
    detailPanelVisible = true;
    updateStatusInfo('Детальная информация открыта', 'success');
}
function hideDetailPanel() {
    const detailPanel = document.getElementById('detail-panel');
    detailPanel.style.display = 'none';
    detailPanelVisible = false;
    updateStatusInfo('Детальная информация закрыта', 'success');
}
/**
 * ========================================
 * ГЛАВНАЯ ФУНКЦИЯ - ГЕНЕРАЦИЯ ДЕТАЛЬНОЙ ПАНЕЛИ (ИСПРАВЛЕНА)
 * ========================================
 */
function generateDetailContent(properties) {
    // === ПОЛЕ 1: Название ЖК и Застройщик ===
    // Используем правильные поля из вашего JSON: nameObj и developer
    let projectName = properties.nameObj || properties.objAddress || 'Без названия';
    let developer = properties.developer || properties.devShortNm || 'Не указан';
    let html = `
        <div class="detail-field-main">
            <h4>🏗️ ${projectName}</h4>
            <p class="developer">👤 ${developer}</p>
        </div>
    `;
    
    // === ПОЛЕ 2: Фото ===
    let photoUrl = properties.miniUrl || null;
    if (photoUrl && photoUrl !== '-' && photoUrl.trim() !== '') {
        html += `
            <div class="detail-field-photo">
                <div class="field-image-wrapper">
                    <img src="${photoUrl}" alt="Фото объекта" class="field-image" 
                         onerror="this.parentElement.innerHTML='<div class=\\'no-image\\'>📷 Фото недоступно</div>'">
                </div>
            </div>
        `;
    } else {
        html += `
            <div class="detail-field-photo">
                <div class="field-image-wrapper">
                    <div class="no-image">📷 Фото отсутствует</div>
                </div>
            </div>
        `;
    }    
    // === ПОЛЕ 3: Основная информация (таблица) ===
    html += `
        <div class="detail-field-info">
            <h4>📋 Основная информация</h4>
            <table class="detail-info-table">
    `;
    
    // Адрес (на всю ширину)
    if (properties.objAddress && properties.objAddress !== '-') {
        html += `
            <tr>
                <td>📍 Адрес:</td>
                <td colspan="2">${properties.objAddress}</td>
            </tr>
        `;
    }    
    // Этап строительства
    if (properties.objStageNm && properties.objStageNm !== '-') {
        html += `
            <tr>
                <td>🏗️ Этап:</td>
                <td>${properties.objStageNm}</td>
            </tr>
        `;
    }    
    // Статус
    if (properties.objStatusNm && properties.objStatusNm !== '-') {
        html += `
            <tr>
                <td>📊 Статус:</td>
                <td>${properties.objStatusNm}</td>
            </tr>
        `;
    }    
    // Дата ввода в эксплуатацию
    if (properties.objReady100PercDt && properties.objReady100PercDt !== '-') {
        html += `
            <tr>
                <td>📅 Ввод:</td>
                <td>${properties.objReady100PercDt}</td>
            </tr>
        `;
    }    
    // Кол-во квартир
    if (properties.objFlatCnt && properties.objFlatCnt !== '-') {
        html += `
            <tr>
                <td>🏠 Квартир:</td>
                <td>${properties.objFlatCnt}</td>
            </tr>
        `;
    }    
    // Ссылка на сайт
    if (properties.devSite && properties.devSite !== '-') {
        html += `
            <tr>
                <td>🌐 Сайт:</td>
                <td><a href="${properties.devSite}" target="_blank" rel="noopener noreferrer">${properties.devSite}</a></td>
            </tr>
        `;
    }    
    html += `
            </table>
        </div>
    `;    
    // === АТРИБУЦИЯ (незаметная внизу) ===
    if (properties.id) {
        html += `
            <div class="detail-attribution">
                <span>ID: ${properties.id}</span>
            </div>
        `;
    }    
    return html;
}
function updateDetailPanel(feature) {
    if (!detailPanelVisible) return;
    const properties = feature.getProperties().properties;
    if (!properties) return;
    const detailContent = document.getElementById('detail-content');
    detailContent.innerHTML = generateDetailContent(properties);
    currentFeature = feature;
}
/**
 * ========================================
 * БУФЕРНЫЕ ЗОНЫ
 * ========================================
 */
function toggleBufferTool() {
    const bufferBtn = document.getElementById('buffer-btn');
    isBufferActive = !isBufferActive;
    if (isBufferActive) {
        bufferBtn.classList.add('active');
        updateStatusInfo('⭕ Кликните по карте для создания буферной зоны', 'success');
    } else {
        bufferBtn.classList.remove('active');
        updateStatusInfo('Буфер деактивирован', 'success');
    }
}
function createBufferAtCoordinate(coordinate, radiusMeters = (window.selectedBufferRadius || 500)) {
    console.log(`🔵 Создание буферной зоны: ${radiusMeters}м`);
    const center = coordinate;
    const points = 64;
    const coordinates = [];
    for (let i = 0; i <= points; i++) {
        const angle = (i * 2 * Math.PI) / points;
        const dx = radiusMeters * Math.cos(angle);
        const dy = radiusMeters * Math.sin(angle);
        coordinates.push([center[0] + dx, center[1] + dy]);
    }
    const polygon = new ol.geom.Polygon([coordinates]);
    const bufferFeature = new ol.Feature({ geometry: polygon, radius: radiusMeters });
    bufferSource.addFeature(bufferFeature);
    updateStatusInfo(`🔵 Буфер ${radiusMeters}м создан`, 'success');
    updateClearButtonState();
}
/**
 * ========================================
 * ИЗМЕРЕНИЕ РАССТОЯНИЙ
 * ========================================
 */
function toggleMeasureTool() {
    const measureBtn = document.getElementById('measure-btn');
    isMeasureActive = !isMeasureActive;
    if (isMeasureActive) {
        measureBtn.classList.add('active');
        drawInteraction = new ol.interaction.Draw({
            source: measureSource,
            type: 'LineString',
            style: createMeasureStyle
        });
        map.addInteraction(drawInteraction);
        drawInteraction.on('drawend', function(event) {
            const line = event.feature.getGeometry();
            const length = calculateLength(line);
            updateStatusInfo(`Длина: ${length}`, 'success');
            updateClearButtonState();
        });
        updateStatusInfo('Рисуйте линию (двойной клик для завершения)', 'success');
    } else {
        measureBtn.classList.remove('active');
        if (drawInteraction) {
            map.removeInteraction(drawInteraction);
            drawInteraction = null;
        }
        updateStatusInfo('Линейка деактивирована', 'success');
    }
}
function calculateLength(line) {
    const coordinates = line.getCoordinates();
    let totalLength = 0;
    for (let i = 0; i < coordinates.length - 1; i++) {
        const coord1 = ol.proj.toLonLat(coordinates[i]);
        const coord2 = ol.proj.toLonLat(coordinates[i + 1]);
        totalLength += haversineDistance(coord1, coord2);
    }
    if (totalLength < 1000) {
        return `${totalLength.toFixed(1)} м`;
    } else {
        return `${(totalLength / 1000).toFixed(2)} км`;
    }
}
function haversineDistance(coord1, coord2) {
    const R = 6371000;
    const lat1 = toRadians(coord1[1]);
    const lon1 = toRadians(coord1[0]);
    const lat2 = toRadians(coord2[1]);
    const lon2 = toRadians(coord2[0]);
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
function toRadians(degrees) {
    return degrees * Math.PI / 180;
}
/**
 * ========================================
 * ВЕКТОРНЫЕ СЛОИ
 * ========================================
 */
function loadVectorData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.geojson';
    input.onchange = function(e) {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = function(event) {
                try {
                    const data = JSON.parse(event.target.result);
                    vectorSource.clear();
                    const features = new ol.format.GeoJSON().readFeatures(data, {
                        dataProjection: 'EPSG:4326',
                        featureProjection: map.getView().getProjection()
                    });
                    vectorSource.addFeatures(features);
                    document.getElementById('toggle-vector-btn').disabled = false;
                    updateStatusInfo(`🗺️ Загружено ${features.length} объектов`, 'success');
                    const extent = vectorSource.getExtent();
                    if (!ol.extent.isEmpty(extent)) {
                        map.getView().fit(extent, {
                            padding: [70, 350, 70, 70],
                            duration: 1000
                        });
                    }
                } catch (error) {
                    console.error('Ошибка загрузки векторных данных:', error);
                    updateStatusInfo('❌ Ошибка формата данных', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}
function toggleVectorLayer() {
    const isVisible = vectorLayer.getVisible();
    const toggleBtn = document.getElementById('toggle-vector-btn');
    vectorLayer.setVisible(!isVisible);
    if (isVisible) {
        updateStatusInfo('🗺️ Векторный слой скрыт', 'success');
    } else {
        updateStatusInfo('🗺️ Векторный слой показан', 'success');
    }
}

/**
 * ========================================
 * ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
 * ========================================
 */
function updateStatusInfo(message, type = '') {
    const statusElement = document.getElementById('status-info');
    statusElement.className = 'info-display';
    if (type) {
        statusElement.classList.add(type);
    }
    statusElement.textContent = message;
}
function clearMeasurements(suppressStatus = false) {
    measureSource.clear();
    if (!suppressStatus) updateStatusInfo('Измерения очищены', 'success');
    updateClearButtonState();
}
function clearBuffers(suppressStatus = false) {
    bufferSource.clear();
    if (!suppressStatus) updateStatusInfo('Очищено', 'success');
    updateClearButtonState();
}
function clearAllMeasurements() {
    clearMeasurements(true);
    clearBuffers(true);
    updateStatusInfo('Все измерения очищены', 'success');
    updateClearButtonState();
}
function updateClearButtonState() {
    const clearBtn = document.getElementById('clear-all-btn');
    if (!clearBtn) return;
    setTimeout(() => {
        const hasMeasurements = measureSource.getFeatures().length > 0;
        const hasBuffers = bufferSource.getFeatures().length > 0;
        clearBtn.disabled = !(hasMeasurements || hasBuffers);
    }, 50);
}
function updateAttribution() {
    const attrContent = document.getElementById('attribution-content');
    if (!attrContent) {
        console.warn('⚠️ Элемент атрибуции не найден');
        return;
    }
    let text = '';
    switch(activeBaseLayer) {
        case 'osm': text = '© OpenStreetMap contributors'; break;
        case 'satellite': text = '© Esri, Maxar, GeoEye, Earthstar Geographics, CNES/Airbus DS, USDA, USGS, AeroGRID, IGN, and the GIS User Community'; break;
        case 'topo': text = 'Map © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap'; break;
        case 'dark': text = '© OpenStreetMap contributors © CARTO'; break;
    }
    attrContent.innerHTML = text;
    console.log('© Атрибуция обновлена:', text);
}
console.log('✅ Скрипт загружен и готов к работе');