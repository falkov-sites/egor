// Проверяем при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Приоритет: сохранённая тема > системная настройка
  const isDark = savedTheme ? savedTheme === 'dark' : systemPrefersDark;
  
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
});

function toggleDropdown(dropdown_num) {
  document.querySelector(`.dropdown-${dropdown_num} .list`).classList.toggle('open')
  document.querySelector(`.dropdown-${dropdown_num} .shevron`).classList.toggle('open')
}

function foldAll() {
  const dropdownLists = document.querySelectorAll('.list')
  const dropdownShevrons = document.querySelectorAll('.shevron')

  dropdownLists.forEach(list => {
    if (list.classList.contains('open')) {
      list.classList.remove('open')
    }
  })

  dropdownShevrons.forEach(shevron => {
    if (shevron.classList.contains('open')) {
      shevron.classList.remove('open')
    }
  })
}

function unfoldAll() {
  const dropdownLists = document.querySelectorAll('.list')
  const dropdownShevrons = document.querySelectorAll('.shevron')

  dropdownLists.forEach(list => {
    if (!list.classList.contains('open')) {
      list.classList.add('open')
    }
  })

  dropdownShevrons.forEach(shevron => {
    if (!shevron.classList.contains('open')) {
      shevron.classList.add('open')
    }
  })
}

function setTheme_light() {
  document.documentElement.classList.remove('dark')
  localStorage.setItem('theme', 'light')
}

function setTheme_dark() {
  document.documentElement.classList.add('dark')
  localStorage.setItem('theme', 'dark')
}
