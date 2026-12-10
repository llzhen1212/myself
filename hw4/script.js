// 讀取 JSON，轉換成 JavaScript Object，並將 Array 資料顯示在網頁上。
fetch('data.json')
  .then(function (response) {
    if (!response.ok) throw new Error('JSON 讀取失敗');
    return response.json();
  })
  .then(function (data) {
    showProfile(data);
    showSchedule(data.course_schedule);
    showGrades(data.course_grades);
  })
  .catch(function (error) {
    console.error(error);
    document.getElementById('schedule-semester').textContent = '無法讀取 data.json，請確認檔案位置及 JSON 格式。';
    document.getElementById('grades-status').textContent = '資料讀取失敗。';
  });

function showList(id, items) {
  const list = document.getElementById(id);
  list.textContent = '';
  items.forEach(function (item) {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  });
}

function showProfile(data) {
  document.getElementById('about-name').textContent = '嗨，我是' + data.name + '！';
  document.getElementById('about-intro').textContent = data.introduction;
  showList('about-keywords', data.personality);
  showList('hobby-list', data.hobbies);
  showList('goal-list', data.goals);
  showList('profile-list', [
    '暱稱：' + data.name,
    '身分：' + data.identity,
    '學校與科系：' + data.university_and_major,
    '年級：' + data.year
  ]);
}

function showSchedule(schedule) {
  const days = ['星期一', '星期二', '星期三', '星期四', '星期五'];
  // 空白課程為預留填寫位置，不列入課表或學分。
  const courses = schedule.courses.filter(function (course) {
    return course.course_name.trim() !== '';
  });
  document.getElementById('schedule-semester').textContent = schedule.semester;
  const body = document.getElementById('schedule-body');
  body.textContent = '';
  let maxPeriod = 10;
  courses.forEach(function (course) {
    course.periods.forEach(function (period) {
      if (Number.isInteger(period) && period > maxPeriod) maxPeriod = period;
    });
  });
  // 逐節、逐日找出對應的課程，再建立表格。
  for (let period = 1; period <= maxPeriod; period++) {
    const row = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = period;
    row.appendChild(th);
    days.forEach(function (day) {
      const cell = document.createElement('td');
      const matches = courses.filter(function (course) {
        return course.day === day && course.periods.includes(period);
      });
      cell.textContent = matches.map(function (course) {
        return course.course_name;
      }).join('\n');
      if (matches.length) cell.classList.add('has-course');
      row.appendChild(cell);
    });
    body.appendChild(row);
  }
  // 同一課程若分成多天上課，只加一次學分。
  const counted = new Set();
  let total = 0;
  courses.forEach(function (course) {
    const key = course.course_name.trim();
    if (!counted.has(key)) {
      total += Number(course.credits) || 0;
      counted.add(key);
    }
  });
  document.getElementById('total-credits').textContent = total;
  document.getElementById('schedule-status').textContent = courses.length ? '' : '課表尚未填寫。';
}

function showGrades(grades) {
  const body = document.getElementById('grades-body');
  body.textContent = '';
  grades.forEach(function (course) {
    const row = document.createElement('tr');
    [course.semester, course.course_name, course.credits, course.grade].forEach(function (value) {
      const td = document.createElement('td');
      td.textContent = value;
      row.appendChild(td);
    });
    body.appendChild(row);
  });
  document.getElementById('grades-status').textContent = grades.length ? '' : '目前沒有修課成績資料。';
}
