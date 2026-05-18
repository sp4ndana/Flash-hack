const patients = [];
let currentSchedule = [];
let agingInterval;

const samplePatients = [
  { id:'P101', name:'Aarav', hr:140, bp:180, oxygen:82, symptom:'Chest Pain', treat:18 },
  { id:'P102', name:'Meera', hr:95, bp:120, oxygen:97, symptom:'Fever', treat:10 },
  { id:'P103', name:'Rohan', hr:150, bp:190, oxygen:76, symptom:'Stroke', treat:25 },
  { id:'P104', name:'Diya', hr:88, bp:118, oxygen:95, symptom:'Fracture', treat:14 },
  { id:'P105', name:'Kabir', hr:130, bp:170, oxygen:84, symptom:'Burn', treat:20 },
  { id:'P106', name:'Isha', hr:70, bp:110, oxygen:99, symptom:'Fever', treat:8 },
  { id:'P107', name:'Vihaan', hr:160, bp:200, oxygen:70, symptom:'Unconscious', treat:30 },
  { id:'P108', name:'Anaya', hr:90, bp:115, oxygen:96, symptom:'Fracture', treat:12 },
  { id:'P109', name:'Advik', hr:145, bp:175, oxygen:81, symptom:'Chest Pain', treat:22 },
  { id:'P110', name:'Sara', hr:85, bp:122, oxygen:98, symptom:'Fever', treat:9 },
  { id:'P111', name:'Arjun', hr:155, bp:185, oxygen:79, symptom:'Stroke', treat:26 },
  { id:'P112', name:'Kiara', hr:92, bp:118, oxygen:95, symptom:'Burn', treat:15 },
  { id:'P113', name:'Reyansh', hr:138, bp:168, oxygen:83, symptom:'Chest Pain', treat:19 },
  { id:'P114', name:'Myra', hr:76, bp:112, oxygen:97, symptom:'Fever', treat:7 },
  { id:'P115', name:'Dev', hr:165, bp:205, oxygen:68, symptom:'Unconscious', treat:35 }
];

const patientTableBody = document.getElementById('patientTableBody');
const sortTableBody = document.getElementById('sortTableBody');
const schedTableBody = document.getElementById('schedTableBody');
const ganttWrap = document.getElementById('ganttWrap');
const ganttTimeline = document.getElementById('ganttTimeline');
const currentBox = document.getElementById('currentlyTreating');
const patientForm = document.getElementById('patientForm');
const randomBtn = document.getElementById('randomBtn');
const clearBtn = document.getElementById('clearBtn');
const searchInput = document.getElementById('searchInput');
const darkToggle = document.getElementById('darkToggle');
const liveClock = document.getElementById('liveClock');

const navLinks = document.querySelectorAll('.nav-link');
const views = document.querySelectorAll('.view');
const viewTitle = document.getElementById('viewTitle');

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();

    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    const view = link.dataset.view;

    views.forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');

    viewTitle.textContent = link.textContent.trim();
  });
});

setInterval(() => {
  const now = new Date();
  liveClock.textContent = now.toLocaleTimeString();
}, 1000);

darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

function calculatePriority(patient) {

  let score = 0;

  // Oxygen
  if (patient.oxygen < 70) score += 100;
  else if (patient.oxygen < 80) score += 80;
  else if (patient.oxygen < 90) score += 60;
  else score += 10;

  // Heart Rate
  if (patient.hr > 150 || patient.hr < 50) score += 50;
  else if (patient.hr > 130) score += 35;
  else if (patient.hr > 110) score += 20;

  // Blood Pressure
  if (patient.bp > 190) score += 50;
  else if (patient.bp > 160) score += 35;
  else if (patient.bp > 140) score += 20;

  const symptomWeights = {
    'Stroke': 90,
    'Unconscious': 100,
    'Chest Pain': 70,
    'Burn': 50,
    'Fracture': 30,
    'Fever': 10
  };

  score += symptomWeights[patient.symptom] || 0;

  patient.priority = score;

  if (score >= 180) patient.status = 'Critical';
  else if (score >= 100) patient.status = 'Moderate';
  else patient.status = 'Stable';

  return score;
}

function renderPatients(data = patients) {

  patientTableBody.innerHTML = '';

  data.forEach((p, index) => {

    const row = document.createElement('tr');

    row.innerHTML = `
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${p.hr}</td>
      <td>${p.bp}</td>
      <td>${p.oxygen}%</td>
      <td>${p.symptom}</td>
      <td>${p.treat}</td>
      <td>${p.priority}</td>
      <td>${p.status}</td>
      <td>
        <button onclick="removePatient(${index})">❌</button>
      </td>
    `;

    patientTableBody.appendChild(row);
  });

  updateStats();
  updateQueueMonitor();
}

function updateStats() {

  document.getElementById('statCritical').textContent =
    patients.filter(p => p.status === 'Critical').length;

  document.getElementById('statModerate').textContent =
    patients.filter(p => p.status === 'Moderate').length;

  document.getElementById('statStable').textContent =
    patients.filter(p => p.status === 'Stable').length;

  document.getElementById('statTotal').textContent = patients.length;
}

function updateQueueMonitor() {

  const critical = document.getElementById('qCritical');
  const moderate = document.getElementById('qModerate');
  const stable = document.getElementById('qStable');

  critical.innerHTML = '';
  moderate.innerHTML = '';
  stable.innerHTML = '';

  patients.forEach(p => {

    const li = document.createElement('li');
    li.textContent = `${p.name} (${p.priority})`;

    if (p.status === 'Critical') critical.appendChild(li);
    else if (p.status === 'Moderate') moderate.appendChild(li);
    else stable.appendChild(li);
  });
}

patientForm.addEventListener('submit', e => {

  e.preventDefault();

  const form = new FormData(patientForm);

  const patient = {
    id: form.get('id'),
    name: form.get('name'),
    hr: Number(form.get('hr')),
    bp: Number(form.get('bp')),
    oxygen: Number(form.get('oxygen')),
    symptom: form.get('symptom'),
    treat: Number(form.get('treat')),
    arrival: Date.now(),
    wait: 0
  };

  calculatePriority(patient);

  patients.push(patient);

// Automatically re-sort queue
patients.sort((a, b) => b.priority - a.priority);

renderPatients();

  patientForm.reset();

  alert(`${patient.name} added successfully.`);
});

randomBtn.addEventListener('click', () => {

  patients.length = 0;

  samplePatients.forEach(p => {

    const patient = {
      ...p,
      arrival: Date.now(),
      wait: 0
    };

    calculatePriority(patient);

    patients.push(patient);
  });

  // Automatically sort queue
patients.sort((a, b) => b.priority - a.priority);

renderPatients();
});

clearBtn.addEventListener('click', () => {

  patients.length = 0;

  renderPatients();

  sortTableBody.innerHTML = '';
  schedTableBody.innerHTML = '';
  ganttWrap.innerHTML = '';
  ganttTimeline.innerHTML = '';

  currentBox.textContent = 'No patient being treated';
});

//  REMOVE //

function removePatient(index) {
  patients.splice(index, 1);
  renderPatients();
}

searchInput.addEventListener('input', () => {

  const value = searchInput.value.toLowerCase();

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(value) ||
    p.id.toLowerCase().includes(value)
  );

  renderPatients(filtered);
});

function selectionSort(arr) {

  let comparisons = 0;

  for (let i = 0; i < arr.length; i++) {

    let max = i;

    for (let j = i + 1; j < arr.length; j++) {

      comparisons++;

      if (arr[j].priority > arr[max].priority) {
        max = j;
      }
    }

    [arr[i], arr[max]] = [arr[max], arr[i]];
  }

  return comparisons;
}

function mergeSort(arr) {

  if (arr.length <= 1) return arr;

  const mid = Math.floor(arr.length / 2);

  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));

  return merge(left, right);
}

function merge(left, right) {

  const result = [];

  while (left.length && right.length) {

    if (left[0].priority > right[0].priority) {
      result.push(left.shift());
    } else {
      result.push(right.shift());
    }
  }

  return [...result, ...left, ...right];
}

function runSort(type) {

  if (patients.length === 0) {
    alert('No patients available.');
    return;
  }

  let arr = [...patients];

  const start = performance.now();

  let comparisons = 0;

  if (type === 'selection') {
    comparisons = selectionSort(arr);
  } else {
    arr = mergeSort(arr);
  }

  const end = performance.now();

  sortTableBody.innerHTML = '';

  arr.forEach((p, i) => {

    const row = document.createElement('tr');

    row.innerHTML = `
      <td>${i + 1}</td>
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${p.symptom}</td>
      <td>${p.priority}</td>
    `;

    sortTableBody.appendChild(row);

  });

  document.getElementById('sortResult').innerHTML = `
    <strong>${type.toUpperCase()} SORT COMPLETE</strong><br>
    Execution Time: ${(end - start).toFixed(4)} ms<br>
    ${
      type === 'selection'
      ? `Comparisons: ${comparisons}`
      : 'Efficient divide-and-conquer sorting'
    }
  `;
}

function renderGantt(gantt) {

  ganttWrap.innerHTML = '';
  ganttTimeline.innerHTML = '';

  ganttWrap.style.display = 'flex';
  ganttWrap.style.alignItems = 'center';

  gantt.forEach(block => {

    const task = document.createElement('div');

    task.className = 'gantt-block';

    // width based on execution time
    const duration = block.end - block.start;

    task.style.width = `${duration * 8}px`;

    task.innerHTML = `
      <div>${block.name}</div>
    `;

    ganttWrap.appendChild(task);

    // timeline start
    const start = document.createElement('span');

    start.className = 'time-marker';

    start.textContent = block.start;

    ganttTimeline.appendChild(start);
  });

  // final timeline number
  const end = document.createElement('span');

  end.className = 'time-marker';

  end.textContent = gantt[gantt.length - 1].end;

  ganttTimeline.appendChild(end);
}

function runPreemptivePriority() {

  if (patients.length === 0) {
    alert('No patients available.');
    return;
  }

  schedTableBody.innerHTML = '';

  const queue = patients.map(p => ({
    ...p,
    remaining: p.treat,
    completion: 0,
    turnaround: 0,
    wait: 0
  }));

  let time = 0;
  let completed = 0;

  const gantt = [];

  while (completed < queue.length) {

    // highest priority patient
    const available = queue
      .filter(p => p.remaining > 0)
      .sort((a, b) => b.priority - a.priority);

    if (available.length === 0) {
      time++;
      continue;
    }

    const current = available[0];

    // execute for 1 unit (preemptive)
    current.remaining--;

    // Merge continuous execution blocks

const last = gantt[gantt.length - 1];

if (last && last.name === current.id) {

  last.end++;

} else {

  gantt.push({
    name: current.id,
    start: time,
    end: time + 1
  });

}

    time++;

    // completed
    if (current.remaining === 0) {

      completed++;

      current.completion = time;

      current.turnaround =
        current.completion;

      current.wait =
        current.turnaround - current.treat;
    }
  }

  // render scheduling table
  queue.forEach((p, i) => {

    const row = document.createElement('tr');

    row.innerHTML = `
      <td>${i + 1}</td>
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${p.wait}</td>
      <td>${p.turnaround}</td>
      <td>${p.remaining}</td>
    `;

    schedTableBody.appendChild(row);
  });

  currentBox.textContent =
    'Priority Scheduling Completed';

  renderGantt(gantt);
}

function runRoundRobin() {

  if (patients.length === 0) {
    alert('No patients available.');
    return;
  }

  schedTableBody.innerHTML = '';

  const quantum =
    Number(document.getElementById('quantum').value) || 5;

  const queue = patients.map(p => ({
    ...p,
    remaining: p.treat,
    completion: 0,
    turnaround: 0,
    wait: 0
  }));

  const readyQueue = [...queue];

  const gantt = [];

  let time = 0;

  while (readyQueue.length > 0) {

    const current = readyQueue.shift();

    if (current.remaining <= 0) continue;

    const executeTime =
      Math.min(quantum, current.remaining);

    const startTime = time;

    time += executeTime;

    current.remaining -= executeTime;

    // merge gantt blocks if same process repeats
    const last = gantt[gantt.length - 1];

    if (last && last.name === current.id) {

      last.end += executeTime;

    } else {

      gantt.push({
        name: current.id,
        start: startTime,
        end: time
      });

    }

    // incomplete → back to queue
    if (current.remaining > 0) {

      readyQueue.push(current);

    } else {

      current.completion = time;

      current.turnaround =
        current.completion;

      current.wait =
        current.turnaround - current.treat;
    }
  }

  // render scheduling table
  queue.forEach((p, i) => {

    const row = document.createElement('tr');

    row.innerHTML = `
      <td>${i + 1}</td>
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${p.wait}</td>
      <td>${p.turnaround}</td>
      <td>${p.remaining}</td>
    `;

    schedTableBody.appendChild(row);
  });

  currentBox.textContent =
    `Round Robin Scheduling Completed (Quantum = ${quantum})`;

  renderGantt(gantt);
}

// ======================================================
// AUTO LOAD SAMPLE PATIENTS
// ======================================================

samplePatients.forEach(p => {

  const patient = {
    ...p,
    arrival: Date.now(),
    wait: 0
  };

  calculatePriority(patient);

  patients.push(patient);

});

// Automatically sort by highest priority
patients.sort((a, b) => b.priority - a.priority);

// Render immediately on page load
renderPatients();

window.runRoundRobin = runRoundRobin;
window.runPreemptivePriority = runPreemptivePriority;