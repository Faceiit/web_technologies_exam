const LEVEL_NAMES = {
    Beginner: 'Начальный',
    Intermediate: 'Средний',
    Advanced: 'Продвинутый'
};

let courses = [];
let tutors = [];
let currentPage = 1;
let selectedRecord = null;

const courseList = document.getElementById('course-list');
const courseStatus = document.getElementById('course-status');
const tutorList = document.getElementById('tutor-list');
const tutorStatus = document.getElementById('tutor-status');
const courseName = document.getElementById('course-name');
const courseLevel = document.getElementById('course-level');
const tutorLanguage = document.getElementById('tutor-language');
const tutorLevel = document.getElementById('tutor-level');
const tutorExperience = document.getElementById('tutor-experience');



function addCell(row, value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
    return cell;
}

function selectRecord(record, type, row) {
    selectedRecord = { id: record.id, type };
    document.querySelectorAll('.table-primary').forEach((item) => {
        item.classList.remove('table-primary');
    });
    row.classList.add('table-primary');
    if (type === 'course') {
        tutorLevel.value = record.level;
        document.getElementById('selected-course').textContent = `Выбран курс «${record.name}».`;
        renderTutors();
    }
    document.getElementById('request-button').disabled = false;
}

function addSelectButton(row, record, type) {
    const cell = document.createElement('td');
    const button = document.createElement('button');
    button.className = 'btn btn-outline-primary btn-sm';
    button.textContent = 'Выбрать';
    if (selectedRecord && selectedRecord.id === record.id && selectedRecord.type === type) {
        row.classList.add('table-primary');
    }
    button.addEventListener('click', () => selectRecord(record, type, row));
    cell.append(button);
    row.append(cell);
}

function renderPagination(pageCount) {
    const pagination = document.getElementById('course-pagination');
    pagination.replaceChildren();
    for (let page = 1; page <= pageCount; page += 1) {
        const item = document.createElement('li');
        item.className = 'page-item';
        const button = document.createElement('button');
        button.className = 'page-link';
        button.textContent = page;
        if (page === currentPage) {
            item.classList.add('active');
        }
        button.addEventListener('click', () => {
            currentPage = page;
            renderCourses();
        });
        item.append(button);
        pagination.append(item);
    }
}

function renderCourses() {
    const name = courseName.value.trim().toLowerCase();
    const filteredCourses = courses.filter((course) =>
        course.name.toLowerCase().includes(name) &&
        (!courseLevel.value || course.level === courseLevel.value)
    );
    const firstIndex = (currentPage - 1) * 5;
    courseList.replaceChildren();
    filteredCourses.slice(firstIndex, firstIndex + 5).forEach((course) => {
        const row = document.createElement('tr');
        const nameCell = addCell(row, course.name);
        const description = document.createElement('p');
        description.className = 'small text-secondary mb-0 mt-1';
        description.textContent = course.description;
        nameCell.append(description);
        addCell(row, LEVEL_NAMES[course.level] || course.level);
        addCell(row, course.teacher);
        addCell(row, course.total_length);
        addCell(row, course.week_length);
        addCell(row, `${course.course_fee_per_hour} ₽`);
        addSelectButton(row, course, 'course');
        courseList.append(row);
    });
    courseStatus.textContent = filteredCourses.length
        ? `Найдено курсов: ${filteredCourses.length}`
        : 'Курсы не найдены.';
    renderPagination(Math.ceil(filteredCourses.length / 5));
}

function renderTutors() {
    const experience = Number(tutorExperience.value);
    const filteredTutors = tutors.filter((tutor) =>
        (!tutorLanguage.value || tutor.languages_offered.includes(tutorLanguage.value)) &&
        (!tutorLevel.value || tutor.language_level === tutorLevel.value) &&
        tutor.work_experience >= experience
    );
    tutorList.replaceChildren();
    filteredTutors.forEach((tutor) => {
        const row = document.createElement('tr');
        const photoCell = document.createElement('td');
        const photo = document.createElement('span');
        photo.className = 'tutor-photo bg-light text-secondary';
        photo.textContent = tutor.name.slice(0, 1);
        photoCell.append(photo);
        row.append(photoCell);
        addCell(row, tutor.name);
        addCell(row, LEVEL_NAMES[tutor.language_level] || tutor.language_level);
        addCell(row, tutor.languages_spoken.join(', '));
        addCell(row, tutor.work_experience);
        addCell(row, `${tutor.price_per_hour} ₽`);
        addSelectButton(row, tutor, 'tutor');
        tutorList.append(row);
    });
    tutorStatus.textContent = filteredTutors.length
        ? `Найдено репетиторов: ${filteredTutors.length}`
        : 'Репетиторы не найдены.';
}


async function loadRecords() {
    const coursesResponse = await fetch(`https://web-basics-api-gagashaggy.msk1.amvera.tech/exam/api/courses?api_key=d53cef82-af1f-3da3-856e-edc2b918bce0`);
    courses = await coursesResponse.json();
    renderCourses();

    const tutorsResponse = await fetch(`https://web-basics-api-gagashaggy.msk1.amvera.tech/exam/api/tutors?api_key=d53cef82-af1f-3da3-856e-edc2b918bce0`);
    tutors = await tutorsResponse.json();
    const languages = new Set(tutors.flatMap((tutor) => tutor.languages_offered));
    Array.from(languages).sort().forEach((language) => {
        const option = document.createElement('option');
        option.value = language;
        option.textContent = language;
        tutorLanguage.append(option);
    });
    renderTutors();
}

document.getElementById('course-search').addEventListener('submit', (event) => {
    event.preventDefault();
    currentPage = 1;
    renderCourses();
});

tutorLanguage.addEventListener('change', renderTutors);
tutorLevel.addEventListener('change', renderTutors);
tutorExperience.addEventListener('input', renderTutors);

loadRecords();
