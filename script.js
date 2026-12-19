const LEVEL_NAMES = {
    Beginner: 'Начальный',
    Intermediate: 'Средний',
    Advanced: 'Продвинутый'
};

let courses = [];
let tutors = [];

const courseList = document.getElementById('course-list');
const courseStatus = document.getElementById('course-status');
const tutorList = document.getElementById('tutor-list');
const tutorStatus = document.getElementById('tutor-status');
const tutorLanguage = document.getElementById('tutor-language');



function addCell(row, value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
    return cell;
}

function renderCourses() {
    courseList.replaceChildren();
    courses.forEach((course) => {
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
        courseList.append(row);
    });
    courseStatus.textContent = courses.length
        ? `Найдено курсов: ${courses.length}`
        : 'Курсы не найдены.';
}

function renderTutors() {
    tutorList.replaceChildren();
    tutors.forEach((tutor) => {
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
        tutorList.append(row);
    });
    tutorStatus.textContent = tutors.length
        ? `Найдено репетиторов: ${tutors.length}`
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

loadRecords();
