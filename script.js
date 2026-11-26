/* =================================
   NOVACALC
   SMART CALCULATOR ENGINE
================================= */


// GET HTML ELEMENTS

const expressionDisplay =
document.getElementById("expression");

const resultDisplay =
document.getElementById("result");

const displayStatus =
document.getElementById("displayStatus");

const themeToggle =
document.getElementById("themeToggle");

const buttons =
document.querySelector(".buttons");


// GLOBAL VARIABLES

let expression = "";

let calculated = false;


// OPERATOR LIST

const operators = ["+", "-", "*", "/"];


// FORMAT RESULT

function formatResult(number) {

    if (Object.is(number, -0)) {

        number = 0;

    }

    return Number(number.toPrecision(12))
        .toLocaleString("en-US", {
            maximumFractionDigits: 10
        });

}


// UPDATE DISPLAY

function updateDisplay() {

    let visualExpression = expression
        .replace(/\*/g, "×")
        .replace(/\//g, "÷")
        .replace(/-/g, "−");

    expressionDisplay.textContent =
        visualExpression || "0";

    if (!expression) {

        resultDisplay.textContent = "0";

        displayStatus.textContent = "LIVE PREVIEW";

        return;

    }

    try {

        let answer = evaluate(expression);

        resultDisplay.textContent =
            formatResult(answer);

        displayStatus.textContent = "LIVE PREVIEW";

    }

    catch(error) {

        resultDisplay.textContent = "—";

        displayStatus.textContent = "ENTER EXPRESSION";

    }

}


// SAFE CALCULATION ENGINE

function evaluate(input) {

    let position = 0;

    function parseExpression() {

        let value = parseTerm();

        while (
            input[position] === "+" ||
            input[position] === "-"
        ) {

            let operator = input[position++];

            let next = parseTerm();

            if (operator === "+") {

                value += next;

            } else {

                value -= next;

            }

        }

        return value;

    }


    function parseTerm() {

        let value = parseFactor();

        while (
            input[position] === "*" ||
            input[position] === "/"
        ) {

            let operator = input[position++];

            let next = parseFactor();

            if (operator === "/" && next === 0) {

                throw Error("Cannot divide by zero");

            }

            if (operator === "*") {

                value *= next;

            } else {

                value /= next;

            }

        }

        return value;

    }


    function parseFactor() {

        // POSITIVE NUMBERS

        if (input[position] === "+") {

            position++;

            return parseFactor();

        }


        // NEGATIVE NUMBERS

        if (input[position] === "-") {

            position++;

            return -parseFactor();

        }


        // PARENTHESES

        if (input[position] === "(") {

            position++;

            let value = parseExpression();

            if (input[position] !== ")") {

                throw Error("Missing closing bracket");

            }

            position++;

            return value;

        }


        // NUMBER PARSING

        let start = position;

        let decimalCount = 0;

        while (
            position < input.length &&
            /[0-9.]/.test(input[position])
        ) {

            if (input[position] === ".") {

                decimalCount++;

            }

            if (decimalCount > 1) {

                throw Error("Invalid decimal");

            }

            position++;

        }


        if (start === position) {

            throw Error("Invalid expression");

        }


        let number = Number(
            input.slice(start, position)
        );


        if (!Number.isFinite(number)) {

            throw Error("Invalid number");

        }


        return number;

    }


    if (!input) {

        return 0;

    }


    let answer = parseExpression();


    if (
        position !== input.length ||
        !Number.isFinite(answer)
    ) {

        throw Error("Invalid calculation");

    }


    return answer;

}


// ADD VALUE TO EXPRESSION

function append(value) {

    let last = expression.slice(-1);


    // START NEW EXPRESSION AFTER RESULT

    if (
        calculated &&
        /[0-9.(]/.test(value)
    ) {

        expression = "";

        last = "";

    }


    calculated = false;


    // OPERATORS

    if (operators.includes(value)) {

        if (!expression && value !== "-") {

            return;

        }

        if (operators.includes(last)) {

            expression = expression.slice(0, -1);

        }

        expression += value;

    }


    // DECIMAL

    else if (value === ".") {

        let currentNumber =
            expression.split(/[+\-*/()]/).pop();

        if (currentNumber.includes(".")) {

            return;

        }

        expression +=
            currentNumber === "" ? "0." : ".";

    }


    // OPENING BRACKET

    else if (value === "(") {

        if (/[0-9)]/.test(last)) {

            expression += "*";

        }

        expression += "(";

    }


    // CLOSING BRACKET

    else if (value === ")") {

        let openCount =
            (expression.match(/\(/g) || []).length;

        let closeCount =
            (expression.match(/\)/g) || []).length;

        if (
            openCount > closeCount &&
            last !== "(" &&
            !operators.includes(last)
        ) {

            expression += ")";

        }

    }


    // NUMBERS

    else {

        if (last === ")") {

            expression += "*";

        }

        expression += value;

    }


    updateDisplay();

}


// CLEAR ALL

function clearScreen() {

    expression = "";

    calculated = false;

    updateDisplay();

}


// DELETE LAST CHARACTER

function deleteLast() {

    expression = expression.slice(0, -1);

    calculated = false;

    updateDisplay();

}


// CALCULATE FINAL RESULT

function calculate() {

    if (!expression) {

        return;

    }

    try {

        let answer = evaluate(expression);

        expression = String(
            Number(answer.toPrecision(12))
        );

        calculated = true;

        updateDisplay();

        displayStatus.textContent = "CALCULATION COMPLETE";

    }

    catch(error) {

        resultDisplay.textContent = "Error";

        displayStatus.textContent = error.message;

    }

}


// POSITIVE / NEGATIVE CONVERSION

function toggleSign() {

    if (!expression) {

        return;

    }

    try {

        let answer = evaluate(expression);

        expression = String(-answer);

        calculated = false;

        updateDisplay();

    }

    catch(error) {

        displayStatus.textContent = "INVALID EXPRESSION";

    }

}


// BUTTON EVENT HANDLING

buttons.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) {

        return;

    }

    const action = button.dataset.action;

    const value = button.dataset.value;


    if (action === "clear") {

        clearScreen();

    }

    else if (action === "delete") {

        deleteLast();

    }

    else if (action === "calculate") {

        calculate();

    }

    else if (action === "sign") {

        toggleSign();

    }

    else if (value !== undefined) {

        append(value);

    }

});


// KEYBOARD SUPPORT

document.addEventListener("keydown", function(event) {

    let key = event.key;


    // NUMBERS AND OPERATORS

    if (/^[0-9.+\-*/()]$/.test(key)) {

        event.preventDefault();

        append(key);

    }


    // CALCULATE

    else if (
        key === "Enter" ||
        key === "="
    ) {

        event.preventDefault();

        calculate();

    }


    // DELETE

    else if (key === "Backspace") {

        event.preventDefault();

        deleteLast();

    }


    // CLEAR

    else if (
        key === "Escape" ||
        key === "Delete"
    ) {

        clearScreen();

    }

});


// THEME SWITCHING

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("light");

    if (document.body.classList.contains("light")) {

        themeToggle.textContent = "☾";

    }

    else {

        themeToggle.textContent = "☼";

    }

});


// INITIAL DISPLAY

updateDisplay();