"use strict";

let screen = document.getElementById("screen");
let buttons = document.getElementById("buttons");
let expressionLine = document.getElementById("expression");
let statusLine = document.getElementById("status");
let resultShown = false;

// Один обработчик обслуживает все кнопки внутри общего контейнера.
function clickHandler(event) {
    let button = event.target.closest("button");
    if (button === null || !buttons.contains(button)) {
        return;
    }

    if (button.classList.contains("clear")) {
        screen.value = "";
        expressionLine.textContent = "Введите выражение";
        statusLine.textContent = "Нажимайте кнопки. Для дробных чисел используйте точку.";
        resultShown = false;
    } else if (button.classList.contains("result")) {
        if (screen.value === "" || resultShown) {
            return;
        }
        let expression = screen.value;
        try {
            let polish = toPolish(expression);
            let result = evaluate(polish);
            screen.value = formatResult(result);
            expressionLine.textContent = expression + " =";
            statusLine.textContent = "Результат: " + screen.value;
        } catch (error) {
            screen.value = "";
            expressionLine.textContent = expression;
            statusLine.textContent = error.message;
        }
        resultShown = true;
    } else if (button.classList.contains("backspace")) {
        screen.value = screen.value.slice(0, -1);
        expressionLine.textContent = "Введите выражение";
        statusLine.textContent = "Удалён последний символ.";
        resultShown = false;
    } else if (button.classList.contains("digit")
        || button.classList.contains("operation")
        || button.classList.contains("bracket")) {
        // После ответа цифра начинает новый расчёт, а действие продолжает его.
        if (resultShown && (button.classList.contains("digit") || button.value === "(")) {
            screen.value = "";
        }
        let lastCharacter = screen.value.slice(-1);
        // Если подряд нажаты два действия, оставляем последнее.
        if (button.classList.contains("operation")
            && lastCharacter !== "" && "+-*/".includes(lastCharacter)) {
            screen.value = screen.value.slice(0, -1) + button.value;
        } else {
            screen.value = screen.value + button.value;
        }
        expressionLine.textContent = "Введите выражение";
        statusLine.textContent = "Нажмите =, чтобы получить результат.";
        resultShown = false;
    }

    // Длинное выражение прокручивается к последнему символу.
    screen.scrollLeft = screen.scrollWidth;
}

buttons.onclick = clickHandler;
