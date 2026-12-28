export const TODO_STATUS = {
  BELUM: 'belum_dikerjakan',
  SEDANG: 'sedang_dikerjakan',
  DITUNDA: 'ditunda',
  SELESAI: 'selesai_dikerjakan',
};

export const STATUS_LIST = [
  TODO_STATUS.BELUM,
  TODO_STATUS.SEDANG,
  TODO_STATUS.DITUNDA,
  TODO_STATUS.SELESAI,
];

export const STATUS_META = {
  [TODO_STATUS.BELUM]: {
    label: 'Belum dikerjakan',
    shortLabel: 'Belum dikerjakan',
    dotClass: 'bg-ink/25',
    selectedDotClass: 'bg-cream/40',
    chipClass: 'border-line bg-cream/70 text-ink-soft',
    textClass: 'text-ink-soft',
    titleClass: 'text-ink-soft',
    selectedTitleClass: 'text-cream/85',
  },
  [TODO_STATUS.SEDANG]: {
    label: 'Sedang dikerjakan',
    shortLabel: 'Sedang dikerjakan',
    dotClass: 'bg-lilac-400',
    selectedDotClass: 'bg-lilac-300',
    chipClass: 'border-lilac-200 bg-lilac-50 text-lilac-600',
    textClass: 'text-lilac-600',
    titleClass: 'font-medium text-ink',
    selectedTitleClass: 'font-medium text-cream/90',
  },
  [TODO_STATUS.DITUNDA]: {
    label: 'Ditunda',
    shortLabel: 'Ditunda',
    dotClass: 'bg-lilac-300',
    selectedDotClass: 'bg-lilac-200',
    chipClass: 'border-lilac-200 bg-lilac-50/80 text-lilac-700',
    textClass: 'text-lilac-700',
    titleClass: 'text-ink-soft',
    selectedTitleClass: 'text-cream/85',
  },
  [TODO_STATUS.SELESAI]: {
    label: 'Selesai dikerjakan',
    shortLabel: 'Selesai dikerjakan',
    dotClass: 'bg-mint-500',
    selectedDotClass: 'bg-mint-300',
    chipClass: 'border-mint-200 bg-mint-50 text-mint-700',
    textClass: 'text-mint-700',
    titleClass: 'text-ink-faint line-through decoration-mint-500/60',
    selectedTitleClass: 'text-cream/80 line-through decoration-cream/50',
  },
};

export const STATUS_RANK = {
  [TODO_STATUS.SEDANG]: 0,
  [TODO_STATUS.DITUNDA]: 1,
  [TODO_STATUS.BELUM]: 2,
  [TODO_STATUS.SELESAI]: 3,
};

export function normalizeTodoStatus(status, isDone = false) {
  if (isDone) return TODO_STATUS.SELESAI;
  if (
    status === TODO_STATUS.SEDANG ||
    status === TODO_STATUS.DITUNDA ||
    status === TODO_STATUS.SELESAI
  ) {
    return status;
  }
  return TODO_STATUS.BELUM;
}

export function getTodoStatus(todo) {
  return normalizeTodoStatus(todo?.status, Boolean(todo?.is_done));
}

export function getMaterialStatus(material) {
  return normalizeTodoStatus(material?.status);
}

export function isTodoSelesai(todo) {
  return getTodoStatus(todo) === TODO_STATUS.SELESAI;
}

export function countTodosByStatus(todos = []) {
  const counts = {
    [TODO_STATUS.BELUM]: 0,
    [TODO_STATUS.SEDANG]: 0,
    [TODO_STATUS.DITUNDA]: 0,
    [TODO_STATUS.SELESAI]: 0,
  };

  for (const todo of todos) {
    counts[getTodoStatus(todo)] += 1;
  }

  return counts;
}
