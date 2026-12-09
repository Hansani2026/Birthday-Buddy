



// 1. GET HTML ELEMENTS

const addBirthdayBtn = document.getElementById("addBirthdayBtn");
const birthdayList = document.getElementById("birthdayList");
const searchInput = document.getElementById("searchInput");

const totalBirthdays = document.getElementById("totalBirthdays");
const upcomingBirthdays = document.getElementById("upcomingBirthdays");
const todayBirthdays = document.getElementById("todayBirthdays");

const totalCard = document.getElementById("totalCard");
const upcomingCard = document.getElementById("upcomingCard");
const todayCard = document.getElementById("todayCard");


// 2. LOAD SAVED DATA

let birthdays = JSON.parse(localStorage.getItem("birthdays")) || [];

let selectedFilter = "all";


// 3. SAVE DATA

function saveBirthdays() {
    localStorage.setItem("birthdays", JSON.stringify(birthdays));
}


// 4. GET TODAY'S DATE

function getToday() {
    const today = new Date();

    return new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );
}


// 5. CALCULATE AGE

function calculateAge(dateOfBirth) {

    const birthDate = new Date(dateOfBirth + "T00:00:00");
    const today = getToday();

    let age = today.getFullYear() - birthDate.getFullYear();

    const birthdayThisYear = new Date(
        today.getFullYear(),
        birthDate.getMonth(),
        birthDate.getDate()
    );

    if (today < birthdayThisYear) {
        age--;
    }

    return age;
}


// 6. GET NEXT BIRTHDAY

function getNextBirthday(dateOfBirth) {

    const birthDate = new Date(dateOfBirth + "T00:00:00");
    const today = getToday();

    let nextBirthday = new Date(
        today.getFullYear(),
        birthDate.getMonth(),
        birthDate.getDate()
    );

    if (nextBirthday < today) {
        nextBirthday.setFullYear(today.getFullYear() + 1);
    }

    return nextBirthday;
}


// 7. CALCULATE REMAINING DAYS

function getDaysRemaining(dateOfBirth) {

    const today = getToday();
    const nextBirthday = getNextBirthday(dateOfBirth);

    const difference = nextBirthday.getTime() - today.getTime();

    return Math.round(difference / (1000 * 60 * 60 * 24));
}


// 8. BIRTHDAY MESSAGE

function getBirthdayMessage(days) {

    if (days === 0) {
        return "🎉 Birthday Today!";
    }

    if (days === 1) {
        return "🎂 Tomorrow!";
    }

    return days + " days remaining";
}


// 9. OPEN ADD / EDIT FORM

function openBirthdayForm(birthday = null) {

    const oldModal = document.querySelector(".modal-overlay");

    if (oldModal) {
        oldModal.remove();
    }

    const isEditing = birthday !== null;

    const modal = document.createElement("div");

    modal.className = "modal-overlay";

    modal.innerHTML = `
        <div class="birthday-modal">

            <h2>${isEditing ? "Edit Birthday" : "Add Birthday"}</h2>

            <form id="birthdayForm">

                <label>Full Name</label>

                <input
                    type="text"
                    id="personName"
                    placeholder="Enter person's name"
                    maxlength="60"
                    required
                >

                <label>Date of Birth</label>

                <input
                    type="date"
                    id="birthDate"
                    required
                    max="${new Date().toLocaleDateString("en-CA")}"
                >

                <div class="modal-buttons">

                    <button type="submit" class="save-btn">
                        ${isEditing ? "Update Birthday" : "Save Birthday"}
                    </button>

                    <button type="button" class="cancel-btn">
                        Cancel
                    </button>

                </div>

            </form>

        </div>
    `;

    document.body.appendChild(modal);

    const nameInput = modal.querySelector("#personName");
    const dateInput = modal.querySelector("#birthDate");
    const form = modal.querySelector("#birthdayForm");

    if (isEditing) {
        nameInput.value = birthday.name;
        dateInput.value = birthday.date;
    }

    nameInput.focus();


    // SAVE OR UPDATE

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = nameInput.value.trim();
        const date = dateInput.value;

        if (!name || !date) {
            alert("Please fill in all fields.");
            return;
        }

        const birthDate = new Date(date + "T00:00:00");

        if (
            Number.isNaN(birthDate.getTime()) ||
            birthDate > getToday()
        ) {
            alert("Please enter a valid date of birth.");
            return;
        }

        if (isEditing) {

            const index = birthdays.findIndex(
                item => item.id === birthday.id
            );

            if (index !== -1) {
                birthdays[index].name = name;
                birthdays[index].date = date;
            }

        } else {

            const newBirthday = {
                id: Date.now().toString(),
                name: name,
                date: date
            };

            birthdays.push(newBirthday);
        }

        saveBirthdays();

        displayBirthdays();

        modal.remove();

    });


    // CANCEL BUTTON

    modal.querySelector(".cancel-btn").addEventListener("click", function() {
        modal.remove();
    });


    // CLOSE MODAL

    modal.addEventListener("click", function(event) {

        if (event.target === modal) {
            modal.remove();
        }

    });

}


// 10. ADD BIRTHDAY BUTTON

addBirthdayBtn.addEventListener("click", function() {
    openBirthdayForm();
});


// 11. DELETE BIRTHDAY

function deleteBirthday(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this birthday?"
    );

    if (confirmDelete) {

        birthdays = birthdays.filter(
            birthday => birthday.id !== id
        );

        saveBirthdays();

        displayBirthdays();
    }
}


// 12. EDIT BIRTHDAY

function editBirthday(id) {

    const birthday = birthdays.find(
        item => item.id === id
    );

    if (birthday) {
        openBirthdayForm(birthday);
    }
}


// 13. DISPLAY ALL BIRTHDAYS

function displayBirthdays() {

    const searchText = searchInput.value.toLowerCase().trim();

    birthdayList.innerHTML = "";


    // UPDATE DASHBOARD

    totalBirthdays.textContent = birthdays.length;

    todayBirthdays.textContent = birthdays.filter(
        birthday => getDaysRemaining(birthday.date) === 0
    ).length;

    upcomingBirthdays.textContent = birthdays.filter(
        birthday => {

            const days = getDaysRemaining(birthday.date);

            return days > 0 && days <= 30;

        }
    ).length;


    // SEARCH AND FILTER

    const filteredBirthdays = birthdays.filter(birthday => {

        const matchesSearch = birthday.name
            .toLowerCase()
            .includes(searchText);

        const days = getDaysRemaining(birthday.date);

        let matchesFilter = true;

        if (selectedFilter === "today") {
            matchesFilter = days === 0;
        }

        else if (selectedFilter === "upcoming") {
            matchesFilter = days > 0 && days <= 30;
        }

        return matchesSearch && matchesFilter;

    });


    // SORT BIRTHDAYS

    filteredBirthdays.sort((a, b) =>
        getDaysRemaining(a.date) - getDaysRemaining(b.date)
    );


    // EMPTY MESSAGE

    if (filteredBirthdays.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";

        if (birthdays.length === 0) {
            emptyMessage.textContent =
                "🎂 No birthdays added yet. Add your first birthday!";
        }

        else if (selectedFilter === "today") {
            emptyMessage.textContent =
                "🎂 No birthdays today.";
        }

        else if (selectedFilter === "upcoming") {
            emptyMessage.textContent =
                "🎉 No upcoming birthdays in the next 30 days.";
        }

        else {
            emptyMessage.textContent = "No birthdays found.";
        }

        birthdayList.appendChild(emptyMessage);

    } else {


        // CREATE BIRTHDAY CARDS

        filteredBirthdays.forEach(birthday => {

            const days = getDaysRemaining(birthday.date);

            const age = calculateAge(birthday.date);

            const card = document.createElement("div");

            card.className = "birthday-card";


            const info = document.createElement("div");

            info.className = "birthday-info";


            const name = document.createElement("h3");

            name.textContent = "🎂 " + birthday.name;


            const date = document.createElement("p");

            date.textContent = "Date of Birth: " + birthday.date;


            const ageText = document.createElement("p");

            ageText.textContent = "Age: " + age + " years";


            const remaining = document.createElement("p");

            remaining.className = "remaining";

            remaining.textContent = getBirthdayMessage(days);


            info.append(name, date, ageText, remaining);


            // ACTION BUTTONS

            const actions = document.createElement("div");

            actions.className = "card-actions";


            const editButton = document.createElement("button");

            editButton.className = "edit-btn";

            editButton.textContent = "Edit";

            editButton.addEventListener("click", function() {
                editBirthday(birthday.id);
            });


            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function() {
                deleteBirthday(birthday.id);
            });


            actions.append(editButton, deleteButton);

            card.append(info, actions);

            birthdayList.appendChild(card);

        });

    }

}


// 14. DASHBOARD CARD FILTERS

function changeFilter(filter) {

    selectedFilter = filter;

    displayBirthdays();

    document.querySelector(".birthday-section").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


totalCard.addEventListener("click", function() {
    changeFilter("all");
});

upcomingCard.addEventListener("click", function() {
    changeFilter("upcoming");
});

todayCard.addEventListener("click", function() {
    changeFilter("today");
});


// KEYBOARD SUPPORT

[totalCard, upcomingCard, todayCard].forEach(card => {

    card.addEventListener("keydown", function(event) {

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            card.click();
        }

    });

});


// 15. SEARCH BIRTHDAYS

searchInput.addEventListener("input", function() {
    displayBirthdays();
});


// 16. INITIAL DISPLAY

displayBirthdays();
