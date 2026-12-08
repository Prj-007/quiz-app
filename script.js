
let quizData = null;

const quizContainer = document.getElementById("quiz-container");
const questionContainer = document.getElementById("question-container");

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");
const scoreElement = document.getElementById("score");
const nextButton = document.getElementById("next-button");

let currentSection = 0;
let currentQuestion = 0;
let score = 0;
let answered = false;

// Load quiz data from JSON file
fetch("./quiz.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Unable to load quiz data");
        }
        return response.json();
    })
    .then(data => {
        quizData = data;
        initializeQuiz();
    })
    .catch(error => {
        console.error(error);
        quizContainer.textContent = "Error loading quiz. Please try again.";
    });


// Initialize section selection
function initializeQuiz() {
    const sections = document.querySelectorAll(".section");

    sections.forEach(section => {
        const index = Number(section.dataset.section);

        if (quizData.sections[index]) {
            section.textContent = quizData.sections[index].sectionTitle;

            section.addEventListener("click", () => {
                startQuiz(index);
            });
        }
    });
}


// Start a particular section
function startQuiz(sectionIndex) {
    currentSection = sectionIndex;
    currentQuestion = 0;
    score = 0;

    quizContainer.style.display = "none";
    questionContainer.style.display = "block";

    nextButton.style.display = "inline-block";

    showQuestion();
}


// Display current question
function showQuestion() {
    const questions = quizData.sections[currentSection].questions;
    const question = questions[currentQuestion];

    answered = false;

    scoreElement.textContent = `Score: ${score}`;

    questionElement.textContent =
        `Q${currentQuestion + 1}. ${question.question}`;

    optionsElement.innerHTML = "";

    nextButton.disabled = true;
    nextButton.textContent =
        currentQuestion === questions.length - 1 ? "Finish" : "Next";

    // MCQ question
    if (question.questionType === "mcq") {
        question.options.forEach(option => {
            const div = document.createElement("div");

            div.textContent = option;

            div.addEventListener("click", () => {
                if (answered) return;

                submitAnswer(option, question.answer, div);
            });

            optionsElement.appendChild(div);
        });
    }

    // Text or number question
    else {
        const input = document.createElement("input");

        input.type =
            question.questionType === "number" ? "number" : "text";

        input.placeholder =
            question.questionType === "number"
                ? "Enter a number"
                : "Enter your answer";

        input.id = "answer-input";

        const submitButton = document.createElement("button");

        submitButton.textContent = "Submit Answer";
        submitButton.className = "submit-answer";

        submitButton.addEventListener("click", () => {
            const userAnswer = input.value.trim();

            if (userAnswer === "") {
                alert("Please enter your answer!");
                return;
            }

            submitAnswer(userAnswer, question.answer);
        });

        optionsElement.appendChild(input);
        optionsElement.appendChild(submitButton);

        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                submitButton.click();
            }
        });
    }
}


// Check answer and update score
function submitAnswer(userAnswer, correctAnswer, selectedElement) {
    if (answered) return;

    answered = true;

    let isCorrect;

    // Number comparison
    if (
        quizData.sections[currentSection]
            .questions[currentQuestion].questionType === "number"
    ) {
        isCorrect = Number(userAnswer) === Number(correctAnswer);
    }

    // Text and MCQ comparison
    else {
        isCorrect =
            String(userAnswer).trim().toLowerCase() ===
            String(correctAnswer).trim().toLowerCase();
    }

    // Update score
    if (isCorrect) {
        score++;
    }

    // Highlight selected MCQ option
    if (selectedElement) {
        selectedElement.classList.add("selected");
    }

    // Disable further answers
    const allOptions = optionsElement.querySelectorAll("div");

    allOptions.forEach(option => {
        option.style.pointerEvents = "none";
    });

    const input = document.getElementById("answer-input");

    if (input) {
        input.disabled = true;
    }

    const submitButton =
        optionsElement.querySelector(".submit-answer");

    if (submitButton) {
        submitButton.disabled = true;
    }

    // Display feedback
    const feedback = document.createElement("div");

    feedback.id = "feedback";

    if (isCorrect) {
        feedback.textContent = "Correct Answer!";
        feedback.style.color = "green";
    } else {
        feedback.textContent =
            `Incorrect! Correct answer: ${correctAnswer}`;

        feedback.style.color = "red";
    }

    optionsElement.appendChild(feedback);

    scoreElement.textContent = `Score: ${score}`;

    nextButton.disabled = false;
}


// Move to next question
nextButton.addEventListener("click", () => {
    if (!answered) return;

    const questions =
        quizData.sections[currentSection].questions;

    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        showResult();
    }
});


// Display final result
function showResult() {
    questionElement.textContent = "Quiz Completed!";

    optionsElement.innerHTML = "";

    scoreElement.textContent =
        `Final Score: ${score} / ${quizData.sections[currentSection].questions.length}`;

    const totalQuestions =
        quizData.sections[currentSection].questions.length;

    const percentage = Math.round((score / totalQuestions) * 100);

    const result = document.createElement("p");

    result.textContent = `You scored ${percentage}%`;

    optionsElement.appendChild(result);

    nextButton.style.display = "none";

    // Back to sections button
    const backButton = document.createElement("button");

    backButton.textContent = "Back to Sections";
    backButton.className = "submit-answer";

    backButton.addEventListener("click", () => {
        questionContainer.style.display = "none";
        quizContainer.style.display = "grid";

        nextButton.style.display = "inline-block";
    });

    optionsElement.appendChild(backButton);
};
