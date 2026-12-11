const xpText = document.getElementById("xp");
const levelText = document.getElementById("level");
const streakText = document.getElementById("streak");
const sizeSelect = document.getElementById("size");
const box = document.getElementById("box");
const list = document.getElementById("list");
const fill = document.getElementById("fill");
const levelupText = document.getElementById("levelup");

// ---- LOAD: read everything saved, or start fresh ----
let xp = Number(localStorage.getItem("xp")) || 0;
let streak = Number(localStorage.getItem("streak")) || 0;
let lastDay = localStorage.getItem("lastDay") || "";
// JSON.parse turns saved text back into a real array
let quests = JSON.parse(localStorage.getItem("quests")) || [];

function today() { return new Date().toDateString(); }
function yesterday() { return new Date(Date.now() - 864e5).toDateString(); }

function showStreak() {
    streakText.textContent = (lastDay === today() || lastDay === yesterday()) ? streak : 0;
}

function bumpStreak() {
    if (lastDay === today()) return;
    streak = (lastDay === yesterday()) ? streak + 1 : 1;
    lastDay = today();
    localStorage.setItem("streak", streak);
    localStorage.setItem("lastDay", lastDay);
}

// ---- SAVE: JSON.stringify turns the array into text ----
function save() {
    localStorage.setItem("quests", JSON.stringify(quests));
    localStorage.setItem("xp", xp);
}

function showLevelUp() {
    levelupText.classList.remove("hidden");                          // make it visible
    setTimeout(function () { levelupText.classList.add("hidden"); }, 2000);   // hide it after 2 seconds
}

// ---- DRAW: rebuild the whole list on screen from the quests array ----
function render() {
    xpText.textContent = xp;
    levelText.textContent = Math.floor(xp / 50) + 1;
    fill.style.width = (xp % 50) / 50 * 100 + "%";
    showStreak();
    list.innerHTML = "";

    quests.forEach(function (q) {
        const li = document.createElement("li");
        li.textContent = q.text + " (" + q.points + " XP) ";
        if (q.done) li.style.textDecoration = "line-through";

        li.onclick = function () {
            if (q.done) return;
            const levelBefore = Math.floor(xp / 50) + 1;    // remember the level first
            q.done = true;
            xp = xp + q.points;
            const levelAfter = Math.floor(xp / 50) + 1;    // then check it again
            console.log("before:", levelBefore, "after:", levelAfter);
            if (levelAfter > levelBefore) showLevelUp();    // went up? show the message
            bumpStreak();
            save();
            render();
        };

        // delete button: now inside forEach, so q and li exist
        const del = document.createElement("button");
        del.textContent = "✕";
        del.onclick = function (e) {
            e.stopPropagation();   // don't also "finish" the quest
            quests = quests.filter(function (x) { return x !== q; });
            save();
            render();
        };
        li.appendChild(del);

        list.appendChild(li);
    });
}

document.getElementById("add").onclick = function () {
    if (box.value.trim() === "") return;
    quests.push({ text: box.value, points: Number(sizeSelect.value), done: false });
    box.value = "";
    save();
    render();
};

box.addEventListener("keydown", function (e) {
    if (e.key === "Enter") document.getElementById("add").click();
});

render();
