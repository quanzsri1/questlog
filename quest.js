
    const xpText = document.getElementById("xp");
    const levelText = document.getElementById("level");
    const streakText = document.getElementById("streak");
    const sizeSelect = document.getElementById("size");
    const box = document.getElementById("box");
    const list = document.getElementById("list");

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

    // ---- SAVE: JSON.stringify turns the array into text, because localStorage only stores text ----
    function save() {
        localStorage.setItem("quests", JSON.stringify(quests));
        localStorage.setItem("xp", xp);
    }

    // ---- DRAW: rebuild the whole list on screen from the quests array ----
    function render() {
        xpText.textContent = xp;
        levelText.textContent = Math.floor(xp / 50) + 1;
        showStreak();
        list.innerHTML = "";                       // clear the list first

        quests.forEach(function (q) {              // do this once for every quest
            const li = document.createElement("li");
            li.textContent = q.text + " (" + q.points + " XP)";
            if (q.done) li.style.textDecoration = "line-through";

            li.onclick = function () {
                if (q.done) return;                // the same guard as before
                q.done = true;
                xp = xp + q.points;
                bumpStreak();
                save();
                render();                          // redraw so everything updates
            };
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

    render();   // draw once when the page opens
