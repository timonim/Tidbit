/**
 * TidBit E-Ink MagSafe Display Controller + Standalone Hardware Studio
 * Clean custom SVG iconography, authentic Carta refresh physics, and spring-damped studio controls.
 */

// Unified bespoke hardware SVG icons (1.6px stroke, rounded geometry)
const ICONS = {
  calendar: '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="12" rx="2.5"/><path d="M6 2v3M12 2v3M2.5 7.5h13"/></svg>',
  bell: '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 7a4.5 4.5 0 1 0-9 0c0 4.5-2 5.75-2 5.75h13s-2-1.25-2-5.75"/><path d="M7.7 15a1.5 1.5 0 0 0 2.6 0"/></svg>',
  music: '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 13.5V4.5l7.5-1.5v9"/><circle cx="5" cy="13.5" r="2"/><circle cx="12.5" cy="12" r="2"/></svg>',
  focus: '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9.5" r="6"/><path d="M9 6.5V9.5l2 1.5M7 2h4"/></svg>',
  batteryFull: '<svg width="18" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1" y="1.5" width="15.5" height="9" rx="2"/><rect x="3" y="3.5" width="11.5" height="5" rx="0.8" fill="currentColor" stroke="none"/><path d="M18.5 4.2v3.6" stroke-linecap="round"/></svg>',
  batteryThreeQ: '<svg width="18" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1" y="1.5" width="15.5" height="9" rx="2"/><rect x="3" y="3.5" width="8.5" height="5" rx="0.8" fill="currentColor" stroke="none"/><path d="M18.5 4.2v3.6" stroke-linecap="round"/></svg>',
  batteryHalf: '<svg width="18" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1" y="1.5" width="15.5" height="9" rx="2"/><rect x="3" y="3.5" width="5.5" height="5" rx="0.8" fill="currentColor" stroke="none"/><path d="M18.5 4.2v3.6" stroke-linecap="round"/></svg>',
  sun: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="3.2"/><path d="M9 2.2v1.6M9 14.2v1.6M2.2 9h1.6M14.2 9h1.6M4.2 4.2l1.1 1.1M12.7 12.7l1.1 1.1M13.8 4.2l-1.1 1.1M5.3 12.7l-1.1 1.1"/></svg>',
  cloudSun: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 7.2a2.5 2.5 0 0 1 4.4-1.4"/><path d="M8.5 2.5v1.1M4.5 4.2l.8.8M12.5 4.2l-.8.8"/><path d="M5.5 14h7.2a2.8 2.8 0 0 0 .3-5.58 3.6 3.6 0 0 0-6.9-1.12A2.5 2.5 0 0 0 5.5 14Z"/></svg>',
  cloud: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.2 13.5h8a2.8 2.8 0 0 0 .3-5.58A4 4 0 0 0 5.7 6.8 2.8 2.8 0 0 0 5.2 13.5Z"/></svg>',
  rain: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11.2h8a2.6 2.6 0 0 0 .3-5.18A3.8 3.8 0 0 0 5.6 5a2.6 2.6 0 0 0-.6 6.2Z"/><path d="M6.5 13.5l-.8 2M9.5 13.5l-.8 2M12.5 13.5l-.8 2"/></svg>',
  moon: '<svg width="13" height="13" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 10.6A5.8 5.8 0 0 1 7.4 3.5a6 6 0 1 0 7.1 7.1Z"/></svg>',
  snow: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><path d="M9 2.5v13M3.4 5.75l11.2 6.5M14.6 5.75l-11.2 6.5"/></svg>',
  comment: '<svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9a6 6 0 1 1 2.2 4.65L2.5 14.5l.85-2.7A5.96 5.96 0 0 1 3 9Z"/></svg>',
  clock: '<svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="6.25"/><path d="M9 5.5V9l2.4 1.6"/></svg>',
  prev: '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="3" y="4" width="2" height="10" rx="1"/><path d="M14.2 4.4a.8.8 0 0 0-1.22-.68l-6.6 4.6a.8.8 0 0 0 0 1.36l6.6 4.6a.8.8 0 0 0 1.22-.68V4.4Z"/></svg>',
  next: '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="13" y="4" width="2" height="10" rx="1"/><path d="M3.8 4.4a.8.8 0 0 1 1.22-.68l6.6 4.6a.8.8 0 0 1 0 1.36l-6.6 4.6a.8.8 0 0 1-1.22-.68V4.4Z"/></svg>',
  play: '<svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true" style="transform:translateX(1px)"><path d="M5 3.6a.9.9 0 0 1 1.38-.76l8.2 5.4a.9.9 0 0 1 0 1.52l-8.2 5.4A.9.9 0 0 1 5 14.4V3.6Z"/></svg>',
  pause: '<svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="4.5" y="3.5" width="3.2" height="11" rx="1"/><rect x="10.3" y="3.5" width="3.2" height="11" rx="1"/></svg>',
  reset: '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 9a5.5 5.5 0 1 1-1.45-3.75"/><path d="M14.5 3.5v2.75h-2.75"/></svg>',
};

// Clean monochrome outline weather icons (24x24, 1.55px stroke, matching TidBit's hardware icon set)
const WEATHER_ICONS = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.25"/><path d="M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.46 5.46l1.42 1.42M17.12 17.12l1.42 1.42M18.54 5.46l-1.42 1.42M6.88 17.12l-1.42 1.42"/></svg>',
  cloudSun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.8 8.3a3.1 3.1 0 0 1 5.65 1.85c0 .78-.29 1.5-.76 2.04"/><path d="M16.35 3.25v1.4M20.5 5.2l-1 1M21.75 9.75h-1.4"/><path d="M6.4 19.25h9.2a3.15 3.15 0 0 0 .35-6.28 4.45 4.45 0 0 0-8.65-.78 3.55 3.55 0 0 0-.9 7.06Z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 18.25h10a3.4 3.4 0 0 0 .35-6.77 4.85 4.85 0 0 0-9.4-.83 3.85 3.85 0 0 0-.95 7.6Z"/></svg>',
  rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 15.25h10a3.2 3.2 0 0 0 .35-6.37 4.65 4.65 0 0 0-9.05-.8 3.65 3.65 0 0 0-1.3 7.17Z"/><path d="M8.5 18l-1 2.75M12.5 18l-1 2.75M16.5 18l-1 2.75"/></svg>',
  snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.8 5.2L12 7.2l2.2-2M9.8 18.8L12 16.8l2.2 2M5.4 10.4l2.4-.6-.6-2.4M18.6 13.6l-2.4.6.6 2.4M18.6 10.4l-2.4-.6.6-2.4M5.4 13.6l2.4.6-.6 2.4"/></svg>',
};

const CONFIG = {
  refreshInterval: 120000,
  timeUpdateInterval: 60000,
  demoTimeOffsetHours: 0,
  indicators: { enabled: true },
  weatherData: {
    conditions: [
      { temp: { min: 85, max: 100 }, description: 'Heat wave today', cue: 'Stay in shade', dither: 'sun' },
      { temp: { min: 75, max: 84 }, description: 'Warm and sunny', cue: 'Clear evening', dither: 'sun' },
      { temp: { min: 65, max: 74 }, description: 'Pleasant weather', cue: 'Light breeze', dither: 'cloudSun' },
      { temp: { min: 55, max: 64 }, description: 'Cool and breezy', cue: 'Light jacket', dither: 'cloud' },
      { temp: { min: 32, max: 54 }, description: 'Cold today', cue: 'Warm coat', dither: 'snow' },
      { temp: { min: -10, max: 31 }, description: 'Freezing weather', cue: 'Bundle up', dither: 'snow' },
    ],
    precipitation: [
      { chance: 90, description: 'Heavy rain expected', cue: 'Take umbrella', dither: 'rain' },
      { chance: 70, description: 'Rain after 4pm', cue: 'Take a jacket', dither: 'rain' },
      { chance: 50, description: 'Chance of showers', cue: 'Light jacket', dither: 'cloud' },
      { chance: 30, description: 'Partly cloudy', cue: 'Dry commute', dither: 'cloudSun' },
      { chance: 10, description: 'Clear skies ahead', cue: 'No jacket', dither: 'sun' },
    ],
    location: 'New York',
    tempRange: { min: 30, max: 95 },
  },
  widgetTitles: ['Today', 'Shortlist', 'Music', 'Focus'],
  widgets: [
    { id: 'combined', title: 'Today', icon: ICONS.calendar },
    { id: 'notifications', title: 'Shortlist', icon: ICONS.bell },
    { id: 'media', title: 'Music', icon: ICONS.music },
    { id: 'productivity', title: 'Focus', icon: ICONS.focus },
  ],
  mediaPlayer: {
    currentTrack: 0,
    isPlaying: false,
    tracks: [
      { title: 'Midnight City', artist: 'M83', cover: 'images/cover-midnight-city.png' },
      { title: 'Starboy', artist: 'The Weeknd', cover: 'images/cover-starboy.png' },
      { title: 'Another Sky', artist: 'Novo Amor', cover: 'images/cover-another-sky.png' },
    ],
  },
  pomodoro: {
    workDuration: 25 * 60,
    shortBreakDuration: 5 * 60,
    longBreakDuration: 15 * 60,
    sessionsBeforeLongBreak: 4,
    currentSessionType: 'work',
    sessionsCompleted: 0,
    timerId: null,
    remainingTime: 25 * 60,
    isRunning: false,
  },
  mindfulnessPrompts: [
    'Step away from the desk and look at something far away.',
    'Drink a full glass of water before the next block.',
    'Drop your shoulders and take three slow breaths.',
    'Walk to the window and notice the light outside.',
    'Close your eyes for thirty quiet seconds.',
    'Stretch your neck and unclench your jaw.',
  ],
  currentMindfulnessPromptIndex: 0,
  focusTask: 'Draft the proposal',
};

const elements = {};
const state = {
  isRefreshing: false,
  currentView: 0,
  lastRefreshTime: 0,
  isFlat: document.documentElement.classList.contains('flat'),
};

function seededRandom(key) {
  let h = 2166136261;
  for (const ch of String(key)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getDisplayDate() {
  const date = new Date();
  date.setHours(date.getHours() + CONFIG.demoTimeOffsetHours);
  return date;
}

function cacheElements() {
  elements.display = document.querySelector('.epaper-display');
  elements.content = document.querySelector('.content');
  elements.screenContent = document.querySelector('.screen-content');
  elements.timeEl = document.querySelector('.status-bar .time');
  elements.statusFocusPill = document.getElementById('statusFocusPill');
  elements.batteryStatus = document.querySelector('.battery-status');
  elements.widgets = document.querySelectorAll('.widget');
  elements.widgetArray = Array.from(elements.widgets);

  const weatherSection = document.querySelector('.weather-section');
  elements.weatherTemp = weatherSection?.querySelector('.temp');
  elements.weatherDesc = weatherSection?.querySelector('.forecast');
  elements.weatherLocation = weatherSection?.querySelector('.location');
  elements.weatherRange = weatherSection?.querySelector('.weather-range');
  elements.weatherDither = weatherSection?.querySelector('.weather-dither');

  const calendarSection = document.querySelector('.calendar-section');
  elements.calendarWeekday = calendarSection?.querySelector('.weekday');
  elements.calendarDay = calendarSection?.querySelector('.day');
  elements.calendarMonth = calendarSection?.querySelector('.month');
  elements.calendarEvents = calendarSection?.querySelector('.events');

  elements.pomodoroTime = document.querySelector('.pomodoro-time');
  elements.pomodoroSessionType = document.querySelector('.pomodoro-session-type');
  elements.pomodoroStartBtn = document.querySelector('.pomodoro-start');
  elements.pomodoroPauseBtn = document.querySelector('.pomodoro-pause');
  elements.pomodoroResetBtn = document.querySelector('.pomodoro-reset');
  elements.pomodoroSessionsCompleted = document.querySelector('.pomodoro-sessions-completed');
  elements.focusProgress = document.getElementById('focusProgress');
  elements.focusTask = document.querySelector('.focus__task');
  elements.focusNote = document.querySelector('.focus__note');
}

function createScreenReaderAnnouncer() {
  let announcer = document.getElementById('sr-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'sr-announcer';
    announcer.setAttribute('aria-live', 'polite');
    document.body.appendChild(announcer);
  }
  return announcer;
}

function announceToScreenReader(message) {
  const announcer = document.getElementById('sr-announcer');
  if (announcer) announcer.textContent = message;
}

function createPageIndicators() {
  if (!CONFIG.indicators.enabled || !elements.screenContent) return;
  const container = document.createElement('div');
  container.className = 'page-indicators';
  container.setAttribute('role', 'group');
  container.setAttribute('aria-label', 'Display screens');

  CONFIG.widgets.forEach((widget, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'page-indicator';
    btn.setAttribute('aria-label', widget.title);
    btn.setAttribute('data-index', String(index));
    btn.innerHTML = widget.icon;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateToView(index);
      simulateEinkRefresh();
    });
    container.appendChild(btn);
  });

  elements.screenContent.appendChild(container);
  elements.pageIndicators = container;
  updatePageIndicators();
}

function updateNotificationBadge(container) {
  if (!container) return;
  const idx = CONFIG.widgets.findIndex((w) => w.id === 'notifications');
  const indicator = container.querySelector(`[data-index="${idx}"]`);
  if (!indicator) return;

  const focusActive = CONFIG.pomodoro.isRunning && CONFIG.pomodoro.currentSessionType === 'work';
  const countEl = document.querySelector('.widget.notifications .notifications-count');
  const count = focusActive ? 0 : (countEl ? parseInt(countEl.textContent, 10) : 0);

  let badge = indicator.querySelector('.notification-badge');
  if (count > 0) {
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'notification-badge';
      indicator.appendChild(badge);
    }
    badge.textContent = String(count);
  } else if (badge) {
    badge.remove();
  }
}

function updatePageIndicators() {
  const indicators = elements.pageIndicators?.querySelectorAll('.page-indicator');
  if (indicators) {
    indicators.forEach((btn, i) => {
      const active = i === state.currentView;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    updateNotificationBadge(elements.pageIndicators);
  }
  // Sync standalone studio dock pills
  document.querySelectorAll('#dockScreens .dock-pill').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.screen) === state.currentView));
  });
}

function navigateToView(index) {
  if (!elements.widgetArray || index < 0 || index >= elements.widgetArray.length) return;
  elements.widgetArray.forEach((w, i) => {
    w.style.display = i === index ? 'flex' : 'none';
  });
  state.currentView = index;
  updatePageIndicators();
  announceToScreenReader(`Showing ${CONFIG.widgetTitles[index] || 'screen'}`);
}

function showNextView() {
  navigateToView((state.currentView + 1) % elements.widgetArray.length);
}

function showPreviousView() {
  navigateToView((state.currentView - 1 + elements.widgetArray.length) % elements.widgetArray.length);
}

function simulateEinkRefresh(full = true) {
  const display = elements.display;
  if (!display || state.isRefreshing) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (!display.querySelector('.eink-flash')) {
    const flash = document.createElement('div');
    flash.className = 'eink-flash';
    flash.setAttribute('aria-hidden', 'true');
    display.appendChild(flash);
  }

  const frames = full
    ? [['invert', 65], ['black', 80], ['white', 85]]
    : [['ghost', 55]];

  state.isRefreshing = true;
  let idx = 0;
  const step = () => {
    if (idx >= frames.length) {
      delete display.dataset.flash;
      state.isRefreshing = false;
      return;
    }
    const [frame, dur] = frames[idx++];
    display.dataset.flash = frame;
    setTimeout(step, dur);
  };
  step();
}

function updateStatusBar() {
  if (elements.timeEl) {
    elements.timeEl.textContent = getDisplayDate().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
  if (elements.statusFocusPill) {
    const focusActive = CONFIG.pomodoro.isRunning && CONFIG.pomodoro.currentSessionType === 'work';
    elements.statusFocusPill.hidden = !focusActive;
  }
  if (elements.batteryStatus) {
    const dayNumber = Math.floor(getDisplayDate().getTime() / 86400000);
    const daysLeft = 21 - (dayNumber % 14);
    const icon = daysLeft <= 7 ? ICONS.batteryHalf : daysLeft <= 14 ? ICONS.batteryThreeQ : ICONS.batteryFull;
    elements.batteryStatus.innerHTML = `<span class="battery-icon" aria-hidden="true">${icon}</span><span class="battery-level">${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}</span>`;
  }
}

function updateWeather() {
  if (!elements.weatherTemp || !elements.weatherDesc) return;
  const { conditions, precipitation, location, tempRange } = CONFIG.weatherData;
  const rnd = seededRandom(`weather ${getDisplayDate().toDateString()}`);
  const temp = Math.round(52 + rnd() * 24);
  const condition = conditions.find((c) => temp >= c.temp.min && temp <= c.temp.max) || conditions[2];
  const rainy = precipitation.filter((p) => p.chance >= 50);
  const weatherInfo = rnd() < 0.35 ? rainy[Math.floor(rnd() * rainy.length)] : condition;

  const highTemp = Math.min(temp + 4 + Math.floor(rnd() * 4), tempRange.max);
  const lowTemp = Math.max(temp - 7 - Math.floor(rnd() * 4), tempRange.min);

  elements.weatherTemp.textContent = `${temp}°`;
  elements.weatherDesc.textContent = weatherInfo.description;
  if (elements.weatherLocation) elements.weatherLocation.textContent = location;
  if (elements.weatherRange) elements.weatherRange.textContent = `${lowTemp}°–${highTemp}° · ${weatherInfo.cue}`;
  if (elements.weatherDither) elements.weatherDither.innerHTML = WEATHER_ICONS[weatherInfo.dither] || WEATHER_ICONS.cloud;
}

function getEventDate(date, time) {
  const [hours, minutes] = time.split(':').map(Number);
  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function getNextCalendarItem(date, events) {
  let upcoming = events
    .map((ev) => ({ ...ev, date: getEventDate(date, ev.time), tomorrow: false }))
    .filter((ev) => ev.date >= date)
    .sort((a, b) => a.date - b.date)[0];

  if (!upcoming) {
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    upcoming = { ...events[0], date: getEventDate(tomorrow, events[0].time), tomorrow: true };
  }

  let kicker;
  if (upcoming.tomorrow) {
    kicker = `Tomorrow · ${upcoming.time}`;
  } else {
    const mins = Math.max(1, Math.ceil((upcoming.date - date) / 60000));
    kicker = mins < 60 ? `In ${mins}m · ${upcoming.time}` : `Next · ${upcoming.time}`;
  }
  return { item: upcoming, kicker };
}

function updateCalendar() {
  if (!elements.calendarWeekday || !elements.calendarDay || !elements.calendarMonth || !elements.calendarEvents) return;
  const now = getDisplayDate();
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  elements.calendarWeekday.textContent = weekdays[now.getDay()];
  elements.calendarDay.textContent = String(now.getDate());
  elements.calendarMonth.textContent = now.toLocaleString('en-US', { month: 'short' });

  const schedule = [
    { time: '09:00', text: 'Team Standup', room: 'Room 4', priority: 'high' },
    { time: '11:30', text: 'Client Meeting', room: 'Studio B', priority: 'medium' },
    { time: '14:30', text: 'Project Review', room: 'Room 2', priority: 'medium' },
    { time: '16:00', text: 'Team Coffee', room: 'Lounge', priority: 'low' },
  ];

  const { item: nextItem, kicker } = getNextCalendarItem(now, schedule);
  // Show only upcoming events after nextItem — never past meetings under "Later today"
  let following;
  let groupHeading;
  if (nextItem.tomorrow) {
    following = schedule.slice(1);
    groupHeading = 'Tomorrow';
  } else {
    following = schedule.filter((ev) => getEventDate(now, ev.time) > nextItem.date);
    if (following.length > 0) {
      groupHeading = 'Later today';
    } else {
      following = schedule.slice(0, 3);
      groupHeading = 'Tomorrow';
    }
  }

  elements.calendarEvents.innerHTML = `
    <div class="next-action">
      <span class="next-action__top"><span>${kicker}</span><em>${nextItem.room}</em></span>
      <strong class="next-action__title">${nextItem.text}</strong>
    </div>
    <div class="event-category">
      <span class="category-label">${groupHeading}</span>
      ${following.map((ev) => `
        <div class="event priority-${ev.priority}">
          <div class="priority-indicator"></div>
          <span class="time">${ev.time}</span>
          <span class="text">${ev.text}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function updateNotifications() {
  const widget = document.querySelector('.widget.notifications');
  const list = widget?.querySelector('.notification-list');
  if (!widget || !list) return;

  const pool = [
    { icon: ICONS.comment, category: 'Messages', texts: ['Emma: Running five minutes late, start without me', 'Sam: Got groceries, home by 7'] },
    { icon: ICONS.calendar, category: 'Reminders', texts: ['Standup moved to room 4', 'Design critique starts in 15m'] },
    { icon: ICONS.clock, category: 'Reminders', texts: ['Call Mom before dinner', 'Leave for the station at 5:20'] },
  ];

  const now = getDisplayDate();
  const rnd = seededRandom(`notifications ${now.toDateString()} ${now.getHours()}`);
  const count = Math.floor(rnd() * 2) + 2;
  const quietCount = Math.floor(rnd() * 8) + 12;
  const items = [];

  for (let i = 0; i < count; i++) {
    const entry = pool[i % pool.length];
    const text = entry.texts[Math.floor(rnd() * entry.texts.length)];
    const mins = Math.floor(rnd() * 28) + 2;
    items.push({ icon: entry.icon, category: entry.category, text, time: `${mins}m ago` });
  }

  const focusActive = CONFIG.pomodoro.isRunning && CONFIG.pomodoro.currentSessionType === 'work';
  const held = quietCount + (focusActive ? items.length : 0);
  if (focusActive) items.length = 0;

  const countEl = widget.querySelector('.notifications-count');
  if (countEl) countEl.textContent = String(items.length).padStart(2, '0');

  const titleEl = widget.querySelector('.header .title');
  if (titleEl) titleEl.textContent = focusActive ? 'Focus is on' : 'From people you chose';

  const grouped = {};
  items.forEach((it) => {
    (grouped[it.category] ||= []).push(it);
  });

  let html = '';
  Object.entries(grouped).forEach(([cat, group]) => {
    html += `
      <li class="notification-category">
        <span class="category-label">${cat}</span>
        ${group.map((n) => `
          <div class="notification-item">
            <div class="notification-icon">${n.icon}</div>
            <div class="notification-content">
              <span class="notification-text">${n.text}</span>
              <span class="notification-time">${n.time}</span>
            </div>
          </div>`).join('')}
      </li>`;
  });

  const until = new Date(now.getTime() + CONFIG.pomodoro.remainingTime * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  html += `<li class="notification-held">${focusActive ? `${held} held · quiet until ${until}` : `${held} held · next check 5:00 PM`}</li>`;
  list.innerHTML = html;
  updateNotificationBadge(elements.pageIndicators);
}

function updateMedia(direction = 'none') {
  const widget = document.querySelector('.widget.media');
  if (!widget) return;
  let { currentTrack, tracks, isPlaying } = CONFIG.mediaPlayer;
  if (direction === 'next') currentTrack = (currentTrack + 1) % tracks.length;
  else if (direction === 'prev') currentTrack = (currentTrack - 1 + tracks.length) % tracks.length;
  CONFIG.mediaPlayer.currentTrack = currentTrack;

  const track = tracks[currentTrack];
  widget.innerHTML = `
    <div class="media-content">
      <img src="${track.cover}" alt="${track.title} album cover" class="album-cover">
      <div class="track-info">
        <h2 class="track-title">${track.title}</h2>
        <span class="text">${track.artist}</span>
        <span class="track-meta">AirPods Pro · ${currentTrack + 1} of ${tracks.length}</span>
      </div>
      <div class="controls">
        <button type="button" class="prev" aria-label="Previous track">${ICONS.prev}</button>
        <button type="button" class="play ${isPlaying ? 'playing' : ''}" aria-label="${isPlaying ? 'Pause' : 'Play'}">${isPlaying ? ICONS.pause : ICONS.play}</button>
        <button type="button" class="next" aria-label="Next track">${ICONS.next}</button>
      </div>
    </div>`;

  widget.querySelector('.play')?.addEventListener('click', (e) => {
    e.stopPropagation();
    CONFIG.mediaPlayer.isPlaying = !CONFIG.mediaPlayer.isPlaying;
    updateMedia('none');
    simulateEinkRefresh(false);
  });
  widget.querySelector('.prev')?.addEventListener('click', (e) => {
    e.stopPropagation();
    updateMedia('prev');
    simulateEinkRefresh();
  });
  widget.querySelector('.next')?.addEventListener('click', (e) => {
    e.stopPropagation();
    updateMedia('next');
    simulateEinkRefresh();
  });
}

/* ---------- Pomodoro Focus Timer ---------- */

function getCurrentSessionTotalDuration() {
  const t = CONFIG.pomodoro.currentSessionType;
  return t === 'work' ? CONFIG.pomodoro.workDuration : t === 'shortBreak' ? CONFIG.pomodoro.shortBreakDuration : CONFIG.pomodoro.longBreakDuration;
}

function updatePomodoroDisplay() {
  if (!elements.pomodoroTime || !elements.pomodoroSessionType || !elements.pomodoroSessionsCompleted) return;
  const p = CONFIG.pomodoro;
  const total = getCurrentSessionTotalDuration();
  const isBreak = p.currentSessionType !== 'work';
  const isReady = !p.isRunning && p.remainingTime === total;

  elements.pomodoroTime.textContent = String(Math.max(1, Math.ceil(p.remainingTime / 60)));
  const names = { work: 'Focus', shortBreak: 'Short break', longBreak: 'Long break' };
  elements.pomodoroSessionType.textContent = names[p.currentSessionType] + (!p.isRunning && !isReady ? ' · paused' : '');

  const done = p.sessionsCompleted % p.sessionsBeforeLongBreak;
  elements.pomodoroSessionsCompleted.innerHTML = Array.from({ length: p.sessionsBeforeLongBreak }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('');
  elements.pomodoroSessionsCompleted.setAttribute('aria-label', `${done} of ${p.sessionsBeforeLongBreak} sessions done`);

  if (elements.focusProgress) {
    const elapsedRatio = Math.max(0, Math.min(1, (total - p.remainingTime) / Math.max(1, total)));
    const filled = Math.round(elapsedRatio * 12);
    elements.focusProgress.innerHTML = Array.from({ length: 12 }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('');
  }

  if (elements.statusFocusPill) {
    elements.statusFocusPill.hidden = !(p.isRunning && p.currentSessionType === 'work');
  }

  if (elements.focusTask) {
    elements.focusTask.textContent = isBreak ? CONFIG.mindfulnessPrompts[CONFIG.currentMindfulnessPromptIndex] : CONFIG.focusTask;
  }
  if (elements.focusNote) {
    const until = new Date(getDisplayDate().getTime() + p.remainingTime * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (p.isRunning) elements.focusNote.textContent = isBreak ? `Back to focus at ${until}` : `Notifications held until ${until}`;
    else if (isReady) elements.focusNote.textContent = isBreak ? 'Tap play to start the break' : 'Tap play to hold notifications';
    else elements.focusNote.textContent = 'Paused. Notifications come through.';
  }
}

function startPomodoro() {
  const p = CONFIG.pomodoro;
  if (p.isRunning) return;
  if (p.remainingTime <= 0) p.remainingTime = getCurrentSessionTotalDuration();
  clearInterval(p.timerId);
  p.isRunning = true;
  elements.pomodoroStartBtn.style.display = 'none';
  elements.pomodoroPauseBtn.style.display = 'grid';
  updateNotifications();
  updatePomodoroDisplay();
  simulateEinkRefresh();

  p.timerId = setInterval(() => {
    if (!p.isRunning) return;
    p.remainingTime--;
    if (p.remainingTime <= 0) {
      p.remainingTime = 0;
      handlePomodoroSessionEnd();
      return;
    }
    if (p.remainingTime % 60 === 0) {
      updatePomodoroDisplay();
      simulateEinkRefresh(false);
    }
  }, 1000);
}

function pausePomodoro() {
  const p = CONFIG.pomodoro;
  if (!p.isRunning) return;
  p.isRunning = false;
  clearInterval(p.timerId);
  p.timerId = null;
  elements.pomodoroStartBtn.style.display = 'grid';
  elements.pomodoroPauseBtn.style.display = 'none';
  updateNotifications();
  updatePomodoroDisplay();
  simulateEinkRefresh();
}

function resetPomodoro() {
  const p = CONFIG.pomodoro;
  p.isRunning = false;
  clearInterval(p.timerId);
  p.timerId = null;
  p.currentSessionType = 'work';
  p.remainingTime = p.workDuration;
  p.sessionsCompleted = 0;
  elements.pomodoroStartBtn.style.display = 'grid';
  elements.pomodoroPauseBtn.style.display = 'none';
  updateNotifications();
  updatePomodoroDisplay();
  simulateEinkRefresh();
}

function handlePomodoroSessionEnd() {
  const p = CONFIG.pomodoro;
  p.isRunning = false;
  clearInterval(p.timerId);
  p.timerId = null;
  if (p.currentSessionType === 'work') {
    p.sessionsCompleted++;
    p.currentSessionType = p.sessionsCompleted % p.sessionsBeforeLongBreak === 0 ? 'longBreak' : 'shortBreak';
    p.remainingTime = getCurrentSessionTotalDuration();
    CONFIG.currentMindfulnessPromptIndex = (CONFIG.currentMindfulnessPromptIndex + 1) % CONFIG.mindfulnessPrompts.length;
  } else {
    p.currentSessionType = 'work';
    p.remainingTime = p.workDuration;
  }
  elements.pomodoroStartBtn.style.display = 'grid';
  elements.pomodoroPauseBtn.style.display = 'none';
  updateNotifications();
  updatePomodoroDisplay();
  simulateEinkRefresh();
}

function initPomodoro() {
  if (!elements.pomodoroStartBtn) return;
  elements.pomodoroStartBtn.innerHTML = ICONS.play;
  elements.pomodoroPauseBtn.innerHTML = ICONS.pause;
  elements.pomodoroResetBtn.innerHTML = ICONS.reset;
  elements.pomodoroStartBtn.addEventListener('click', startPomodoro);
  elements.pomodoroPauseBtn.addEventListener('click', pausePomodoro);
  elements.pomodoroResetBtn.addEventListener('click', resetPomodoro);
  updatePomodoroDisplay();
}

/* ---------- Standalone Interactive Hardware Studio ---------- */

function initStudio() {
  if (state.isFlat) return;

  const rig = document.getElementById('deviceRig');
  const mock = document.getElementById('iphoneMock');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let cachedMockRect = null;

  // Responsive scale so the full 375x783 iPhone always has generous gallery margin above the dock
  function fitDevice() {
    const stage = document.querySelector('.studio-stage');
    if (!stage || !rig) return;
    const barH = document.querySelector('.studio-bar')?.getBoundingClientRect().height || 56;
    const dockH = document.querySelector('.studio-dock')?.getBoundingClientRect().height || 64;
    const availH = Math.max(260, window.innerHeight - barH - dockH - 56);
    const availW = Math.max(200, window.innerWidth - 40);
    const scale = Math.max(0.42, Math.min(availH / 783, availW / 375, 0.86));
    rig.style.setProperty('--rig-scale', String(scale));
    rig.style.transform = `scale(${scale.toFixed(4)})`;
    const stageRect = stage.getBoundingClientRect();
    cachedMockRect = {
      cx: stageRect.left + stageRect.width / 2,
      cy: stageRect.top + stageRect.height / 2,
      hw: (375 * scale) / 2,
      hh: (783 * scale) / 2,
    };
  }
  fitDevice();
  addEventListener('resize', fitDevice);

  // Breathing concentric zen ripples around the phone (matching the homepage hero)
  const rippleCanvas = document.getElementById('studioRipple');
  if (rippleCanvas && mock) {
    const rctx = rippleCanvas.getContext('2d');
    if (rctx) {
      const BREATH = 10000;
      let rw = 0;
      let rh = 0;
      let lastR = 0;
      let rippleRaf = 0;

      const sizeRipple = () => {
        const isNarrow = window.innerWidth < 900;
        const dpr = isNarrow ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        rw = window.innerWidth;
        rh = window.innerHeight;
        rippleCanvas.width = Math.round(rw * dpr);
        rippleCanvas.height = Math.round(rh * dpr);
        rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const drawRing = (x, y, w, h, r) => {
        r = Math.min(r, w / 2, h / 2);
        rctx.beginPath();
        rctx.moveTo(x + r, y);
        rctx.arcTo(x + w, y, x + w, y + h, r);
        rctx.arcTo(x + w, y + h, x, y + h, r);
        rctx.arcTo(x, y + h, x, y, r);
        rctx.arcTo(x, y, x + w, y, r);
        rctx.closePath();
        rctx.stroke();
      };

      const drawRipple = (t) => {
        rctx.clearRect(0, 0, rw, rh);
        if (!cachedMockRect) return;
        const { cx, cy, hw, hh } = cachedMockRect;
        const light = document.documentElement.dataset.light || 'daylight';
        const rgb = light === 'daylight' ? '31, 25, 22' : light === 'night' ? '204, 220, 234' : '244, 237, 230';
        const peak = light === 'daylight' ? 0.068 : light === 'night' ? 0.055 : 0.082;
        const breath = reduceMotion ? 0.5 : (1 - Math.cos((t / BREATH) * Math.PI * 2)) / 2;
        const gap = 28 + breath * 5;
        const reach = Math.max(rw, rh) * 0.72;
        rctx.lineWidth = 1;
        for (let off = 22 + breath * 10; off < reach; off += gap) {
          const a = peak * Math.pow(1 - off / reach, 1.55);
          if (a < 0.004) break;
          rctx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
          drawRing(cx - hw - off, cy - hh - off, (hw + off) * 2, (hh + off) * 2, Math.min(hw, hh) * 0.35 + off * 0.9);
        }
      };

      sizeRipple();
      addEventListener('resize', () => { sizeRipple(); drawRipple(performance.now()); });

      if (reduceMotion) {
        drawRipple(0);
        new MutationObserver(() => drawRipple(0)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-light'] });
      } else {
        const tickRipple = (t) => {
          rippleRaf = 0;
          if (document.hidden) return;
          const minInterval = window.innerWidth < 900 ? 66 : 33;
          if (t - lastR >= minInterval) {
            lastR = t;
            drawRipple(t);
          }
          rippleRaf = requestAnimationFrame(tickRipple);
        };
        const syncRipple = () => {
          if (!document.hidden && !rippleRaf) rippleRaf = requestAnimationFrame(tickRipple);
          else if (document.hidden && rippleRaf) {
            cancelAnimationFrame(rippleRaf);
            rippleRaf = 0;
          }
        };
        document.addEventListener('visibilitychange', syncRipple);
        syncRipple();
      }
    }
  }

  // On-demand spring-damped subtle 3D tilt following mouse pointer (zero idle rAF loop on mobile/touch)
  if (mock && !reduceMotion) {
    let targetRx = 5;
    let targetRy = -8;
    let curRx = targetRx;
    let curRy = targetRy;
    let tiltRaf = 0;

    mock.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;

    function animateTilt() {
      tiltRaf = 0;
      curRx += (targetRx - curRx) * 0.08;
      curRy += (targetRy - curRy) * 0.08;
      if (Math.abs(targetRx - curRx) + Math.abs(targetRy - curRy) < 0.02) {
        curRx = targetRx;
        curRy = targetRy;
        mock.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
        return;
      }
      mock.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
      tiltRaf = requestAnimationFrame(animateTilt);
    }

    const wakeTilt = () => {
      if (!tiltRaf) tiltRaf = requestAnimationFrame(animateTilt);
    };

    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / innerWidth - 0.5) * 2;
      const ny = (e.clientY / innerHeight - 0.5) * 2;
      targetRy = -6 + nx * 12;
      targetRx = 4 - ny * 8;
      wakeTilt();
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      targetRx = 5;
      targetRy = -8;
      wakeTilt();
    });
  }

  document.querySelectorAll('#dockScreens .dock-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateToView(Number(btn.dataset.screen));
      simulateEinkRefresh();
    });
  });

  const themeColors = { daylight: '#dcd6cc', lamp: '#1c1613', night: '#100e0d' };
  const setLight = (mode) => {
    document.documentElement.dataset.light = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[mode] || '#ebe6de');
    document.querySelectorAll('#dockLight .dock-pill').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.light === mode));
    });
  };
  setLight(document.documentElement.dataset.light || 'daylight');
  document.querySelectorAll('#dockLight .dock-pill').forEach((btn) => {
    btn.addEventListener('click', () => setLight(btn.dataset.light));
  });

  const btnDetach = document.getElementById('btnDetach');
  const toggleDetach = () => {
    const detached = mock.classList.toggle('is-detached');
    btnDetach.setAttribute('aria-pressed', String(detached));
    btnDetach.querySelector('span').textContent = detached ? 'Snap back' : 'Detach';
    announceToScreenReader(detached ? 'TidBit detached from MagSafe' : 'TidBit snapped onto MagSafe');
  };
  btnDetach?.addEventListener('click', toggleDetach);

  document.getElementById('btnRefresh')?.addEventListener('click', () => {
    updateAllWidgets();
    simulateEinkRefresh(true);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      toggleDetach();
    }
  });
}

function updateAllWidgets() {
  updateStatusBar();
  updateWeather();
  updateCalendar();
  updateNotifications();
  updateMedia();
}

function setUpInteractions() {
  if (elements.display) {
    let touchStartX = 0;
    elements.display.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    elements.display.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        dx > 0 ? showPreviousView() : showNextView();
        simulateEinkRefresh();
      }
    }, { passive: true });
  }

  // Keyboard shortcuts switch immediately without flash delay (Emil remove-animations rule);
  // R explicitly runs a full e-ink refresh cycle.
  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'r':
      case 'R':
        e.preventDefault();
        updateAllWidgets();
        simulateEinkRefresh(true);
        break;
      case 'ArrowRight':
        e.preventDefault();
        showNextView();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        showPreviousView();
        break;
      case '1':
      case '2':
      case '3':
      case '4':
        navigateToView(parseInt(e.key, 10) - 1);
        break;
    }
  });
}

function initApp() {
  cacheElements();
  createScreenReaderAnnouncer();
  updateAllWidgets();
  initPomodoro();
  createPageIndicators();

  const screen = new URLSearchParams(location.search).get('screen');
  const idx = CONFIG.widgets.findIndex((w) => w.id === screen);
  navigateToView(Math.max(0, idx));

  setInterval(updateStatusBar, CONFIG.timeUpdateInterval);
  setInterval(() => {
    if (state.isRefreshing) return;
    updateNotifications();
    simulateEinkRefresh(false);
  }, CONFIG.refreshInterval);

  setUpInteractions();
  initStudio();
}

// Expose API for parent homepage iframe
window.navigateToView = navigateToView;
window.simulateEinkRefresh = simulateEinkRefresh;

document.addEventListener('DOMContentLoaded', initApp);
