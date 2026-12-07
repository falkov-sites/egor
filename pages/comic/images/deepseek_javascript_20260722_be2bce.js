// Находим кнопку по id
const button = document.getElementById('colorBtn');

// Массив цветов для фона
const colors = ['#f0f0f0', '#ffd1dc', '#c8e6c9', '#bbdefb', '#fff9c4'];

let index = 0;

// Обработчик клика
button.addEventListener('click', function() {
    // Меняем цвет фона body на следующий цвет из массива
    document.body.style.backgroundColor = colors[index];
    // Увеличиваем индекс, возвращаемся к началу, если массив закончился
    index = (index + 1) % colors.length;
});