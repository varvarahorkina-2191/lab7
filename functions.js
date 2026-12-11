"use strict";

// Умножение и деление выполняются раньше сложения и вычитания.
function priority(operation) {
    if (operation === "u-" || operation === "u+") {
        return 3;
    }
    if (operation === "*" || operation === "/") {
        return 2;
    }
    return 1;
}

// Переводим обычное выражение в обратную польскую запись.
// Например, "2 + 3 * 4" превращается в "2 3 4 * +".
function toPolish(expression) {
    // Разбиваем строку на числа, знаки действий и скобки.
    let tokens = expression.match(/\d+(\.\d*)?|\.\d+|[()+\-*/]/g);
    let answer = [];
    let operations = [];

    for (let i = 0; i < tokens.length; i++) {
        let token = tokens[i];

        if (!isNaN(Number(token))) {
            answer.push(token);
        } else if (token === "(") {
            operations.push(token);
        } else if (token === ")") {
            while (operations.length > 0 && operations[operations.length - 1] !== "(") {
                answer.push(operations.pop());
            }
            // Открывающую скобку удаляем, в ответ она не попадает.
            operations.pop();
        } else {
            let previous = tokens[i - 1];
            // Знак перед числом или скобками: -5, 2 * -3, -(2 + 3).
            if ((token === "-" || token === "+")
                && (i === 0 || previous === "(" || "+-*/".includes(previous))) {
                operations.push("u" + token);
            } else {
                while (operations.length > 0
                    && operations[operations.length - 1] !== "("
                    && priority(operations[operations.length - 1]) >= priority(token)) {
                    answer.push(operations.pop());
                }
                operations.push(token);
            }
        }
    }

    // Переносим оставшиеся операции в ответ.
    while (operations.length > 0) {
        answer.push(operations.pop());
    }
    return answer.join(" ");
}

// Вычисляем выражение, уже записанное в обратной польской записи.
function evaluate(expression) {
    let tokens = expression.trim().split(/\s+/);
    let stack = [];

    for (let i = 0; i < tokens.length; i++) {
        let token = tokens[i];

        if (!isNaN(Number(token))) {
            stack.push(Number(token));
        } else if (token === "u-") {
            stack.push(-stack.pop());
        } else if (token === "u+") {
            stack.push(+stack.pop());
        } else {
            // Сначала достаём правое число, затем левое.
            let b = stack.pop();
            let a = stack.pop();

            if (token === "+") {
                stack.push(a + b);
            } else if (token === "-") {
                stack.push(a - b);
            } else if (token === "*") {
                stack.push(a * b);
            } else if (token === "/") {
                if (b === 0) {
                    throw new Error("На ноль делить нельзя.");
                }
                stack.push(a / b);
            }
        }
    }
    return stack.pop();
}

// Округляем результат и сохраняем два знака после точки.
function formatResult(value) {
    if (!Number.isFinite(value)) {
        throw new Error("Не удалось получить конечный результат.");
    }
    // toFixed для чисел от 10^21 возвращает экспоненциальную запись.
    if (Math.abs(value) >= 1e21) {
        throw new Error("Результат слишком велик для вывода с двумя знаками после точки.");
    }
    let text = value.toFixed(2);
    if (text === "-0.00") {
        text = "0.00";
    }
    return text;
}
