const hallContainer = document.getElementById("hallContainer");
const loadingContainer = document.getElementById("loadingContainer");
const selectedSeats = new Set();

const halls = {
  concert: { rows: 12, seats: 18 },
  cinema: { rows: 10, seats: 15 },
  theatre: { rows: 8, seats: 12 }
};

function getPriceForRow(row) {
  if (row <= 3) return 150;
  if (row <= 7) return 180;
  return 210;
}

function generateHall(eventType) {
  hallContainer.innerHTML = "";
  selectedSeats.clear();

  if (!eventType || !halls[eventType]) return;

  loadingContainer.style.display = "block"; 

  setTimeout(() => {
    loadingContainer.style.display = "none"; 
    const { rows, seats } = halls[eventType];
    hallContainer.style.gridTemplateColumns = `repeat(${seats}, 35px)`;

    for (let row = 1; row <= rows; row++) {
      for (let seat = 1; seat <= seats; seat++) {
        const seatBtn = document.createElement("button");
        seatBtn.classList.add("seat", "free");
        seatBtn.textContent = seat;
        seatBtn.dataset.row = row;
        seatBtn.dataset.seat = seat;
        seatBtn.dataset.price = getPriceForRow(row);

        if (Math.random() < 0.1) {
          seatBtn.classList.remove("free");
          seatBtn.classList.add("occupied");
          seatBtn.disabled = true;
        }

        seatBtn.addEventListener("click", function (e) {
          e.preventDefault();
          const key = `Ряд ${row}, Місце ${seat}, ${seatBtn.dataset.price} грн`;

          if (seatBtn.classList.contains("selected")) {
            seatBtn.classList.remove("selected");
            seatBtn.classList.add("free");
            selectedSeats.delete(key);
          } else {
            seatBtn.classList.remove("free");
            seatBtn.classList.add("selected");
            selectedSeats.add(key);
          }
        });

        hallContainer.appendChild(seatBtn);
      }
    }
  }, 1500);
}

document.getElementById("event").addEventListener("change", (e) => {
  generateHall(e.target.value);
});


const timerDisplay = document.getElementById("time");
let timeLeft = 10 * 60;

function updateTimer() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerDisplay.textContent = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  if (timeLeft <= 0) {
    clearInterval(timerInterval);
    alert("⏰ Час вийшов! Ваше бронювання анульовано.");
    location.reload();
  }
  timeLeft--;
}

const timerInterval = setInterval(updateTimer, 1000);

const submitBtn = document.getElementById("submitBtn");
const result = document.getElementById("result");

submitBtn.addEventListener("click", function () {
  const name = document.getElementById("name").value.trim();
  const eventType = document.getElementById("event").value;
  const date = document.getElementById("date").value;
  const time = document.getElementById("timeSelect").value;

  if (!name || !eventType || !date) {
    alert("Будь ласка, заповніть усі поля форми!");
    return;
  }

  if (selectedSeats.size === 0) {
    alert("Оберіть хоча б одне місце!");
    return;
  }

  let total = 0;
  const seatList = Array.from(selectedSeats).map(s => {
    const price = parseInt(s.match(/\d+(?= грн)/));
    total += price;
    return s;
  }).join("; ");

  clearInterval(timerInterval);

  result.innerHTML = `
     <b>${name}</b>, ви забронювали квитки на подію "<b>${eventType}</b>":<br>
     Дата: <b>${date}</b> 🕒 Час: <b>${time}</b><br>
     ${seatList}<br>
     Загальна сума: <b>${total} грн</b><br>
    Бронювання підтверджено!
  `;

  document.querySelectorAll(".seat.selected").forEach(s => {
    s.classList.remove("selected");
    s.classList.add("occupied");
    s.disabled = true;
  });

  selectedSeats.clear();
});
