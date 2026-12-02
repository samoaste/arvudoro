// UI strings. English is the source; pt is Brazilian Portuguese.

const STRINGS = {
  en: {
    focus: 'Focus', short: 'Short break', long: 'Long break',
    round: 'Round {n} of {total}',
    start: 'Start', pause: 'Pause', resume: 'Resume', skip: 'Skip', restart: 'Restart phase',
    resetAll: 'Reset session',
    timer: 'Timer', stats: 'Stats', settings: 'Settings',
    // workout
    seriesOf: 'Set {n} of {total}', workoutDone: 'Workout done',
    openWorkout: 'Workout · set {n} of {total}', reopenDone: 'Workout done',
    finishSet: 'Set done', startSet: 'Start set {n}', close: 'Close', back: 'Back',
    rest: 'Rest {time}', restHint: 'Go through all {n} moves, rest, repeat.',
    doneSummary: '{n} sets of {moves} moves', breakEnded: 'Break is over',
    reps: '{n}×', perSide: '{n}× each side', perSideShort: '{n}× /side',
    breakOver: 'Break over. Ready to focus?',
    // stats
    today: 'Today', pomodoros: 'Pomodoros', focusMin: 'Focus min', repsTotal: 'Reps',
    last7: 'Last 7 days', allTime: 'All time', streak: 'Day streak',
    clearStats: 'Clear history', clearConfirm: 'Delete all history?', clearDetail: 'Pomodoros and workouts will be erased. This cannot be undone.',
    // settings
    sTimer: 'Timer', focusLen: 'Focus', shortLen: 'Short break', longLen: 'Long break', roundsLen: 'Rounds',
    min: 'min',
    sWorkout: 'Workout', series: 'Sets per break',
    sBehavior: 'Behavior', autoStartBreak: 'Auto-start breaks', autoStartWork: 'Auto-start focus',
    autoStartOnLaunch: 'Start timer when the app opens', showOnBreak: 'Bring window forward on breaks',
    alwaysOnTop: 'Always on top', notifications: 'Notifications',
    minimizeToTrayOnClose: 'Close button hides to tray', startMinimized: 'Start minimized',
    launchAtLogin: 'Launch at login',
    sSound: 'Sound', muted: 'Mute', volume: 'Volume', tickWork: 'Tick during focus', tickBreak: 'Tick during breaks',
    sAppearance: 'Appearance', theme: 'Theme', themeSystem: 'System', themeDark: 'Dark', themeLight: 'Light',
    language: 'Language', langAuto: 'Automatic',
    sAbout: 'About',
    aboutBy: 'Made by {author}. Free and open source.',
    healthNote: 'Move within your limits. If something hurts, stop.',
    updateAvailable: 'Version {v} is available', update: 'Update', later: 'Later',
    updating: 'Updating…', updateFailed: 'Update failed: {msg}',
    updateConfirm: 'Update now?', updateDetail: 'The running timer will stop while Arvudoro restarts.',
  },
  pt: {
    focus: 'Foco', short: 'Pausa curta', long: 'Pausa longa',
    round: 'Rodada {n} de {total}',
    start: 'Iniciar', pause: 'Pausar', resume: 'Continuar', skip: 'Pular', restart: 'Reiniciar etapa',
    resetAll: 'Reiniciar sessão',
    timer: 'Timer', stats: 'Estatísticas', settings: 'Ajustes',
    seriesOf: 'Série {n} de {total}', workoutDone: 'Treino concluído',
    openWorkout: 'Treino · série {n} de {total}', reopenDone: 'Treino concluído',
    finishSet: 'Série feita', startSet: 'Começar série {n}', close: 'Fechar', back: 'Voltar',
    rest: 'Descanso {time}', restHint: 'Faça os {n} exercícios em sequência, descanse e repita.',
    doneSummary: '{n} séries de {moves} exercícios', breakEnded: 'Pausa encerrada',
    reps: '{n}×', perSide: '{n}× cada lado', perSideShort: '{n}× /lado',
    breakOver: 'Pausa encerrada. Pronto para focar?',
    today: 'Hoje', pomodoros: 'Pomodoros', focusMin: 'Min de foco', repsTotal: 'Repetições',
    last7: 'Últimos 7 dias', allTime: 'Desde o início', streak: 'Dias seguidos',
    clearStats: 'Apagar histórico', clearConfirm: 'Apagar todo o histórico?', clearDetail: 'Pomodoros e treinos serão apagados. Não dá para desfazer.',
    sTimer: 'Timer', focusLen: 'Foco', shortLen: 'Pausa curta', longLen: 'Pausa longa', roundsLen: 'Rodadas',
    min: 'min',
    sWorkout: 'Treino', series: 'Séries por pausa',
    sBehavior: 'Comportamento', autoStartBreak: 'Iniciar pausas automaticamente', autoStartWork: 'Iniciar foco automaticamente',
    autoStartOnLaunch: 'Iniciar o timer ao abrir o app', showOnBreak: 'Trazer a janela para frente nas pausas',
    alwaysOnTop: 'Sempre no topo', notifications: 'Notificações',
    minimizeToTrayOnClose: 'Fechar esconde na bandeja', startMinimized: 'Iniciar minimizado',
    launchAtLogin: 'Abrir ao iniciar o sistema',
    sSound: 'Som', muted: 'Mudo', volume: 'Volume', tickWork: 'Tique durante o foco', tickBreak: 'Tique durante as pausas',
    sAppearance: 'Aparência', theme: 'Tema', themeSystem: 'Sistema', themeDark: 'Escuro', themeLight: 'Claro',
    language: 'Idioma', langAuto: 'Automático',
    sAbout: 'Sobre',
    aboutBy: 'Feito por {author}. Gratuito e de código aberto.',
    healthNote: 'Respeite seus limites. Se sentir dor, pare.',
    updateAvailable: 'A versão {v} está disponível', update: 'Atualizar', later: 'Depois',
    updating: 'Atualizando…', updateFailed: 'Falha ao atualizar: {msg}',
    updateConfirm: 'Atualizar agora?', updateDetail: 'O timer em andamento vai parar enquanto o Arvudoro reinicia.',
  },
};

let lang = 'en';

export function resolveLang(setting) {
  if (setting === 'en' || setting === 'pt') return setting;
  return (navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function setLang(l) { lang = l; document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'; }
export function getLang() { return lang; }

export function t(key, vars) {
  let s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return s;
}

// fill every [data-i18n] element in the static markup
export function translateDom(root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
}
