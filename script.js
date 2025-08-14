function getState() {
  return JSON.parse(localStorage.getItem('paymentState') || '{"people":[],"payments":{},"settings":{}}');
}
function setState(newState) {
  localStorage.setItem('paymentState', JSON.stringify({...getState(), ...newState}));
}
function getTodayKey(){
  return new Date().toISOString().slice(0,10);
}
function showToast(msg){
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast show';
  setTimeout(()=> toast.className = 'toast', 3000);
}
function renderPeople(){
  const {people, payments} = getState();
  const today = getTodayKey();
  const list = document.getElementById('personList');
  list.innerHTML = '';
  let total = 0;
  people.forEach((name,i)=>{
    const div = document.createElement('div');
    div.className = 'person-item';

    const span = document.createElement('span');
    span.textContent = name;

    const amtInput = document.createElement('input');
    amtInput.type = 'number';
    amtInput.placeholder = 'Amount';
    amtInput.value = payments[today] && payments[today][i] ? payments[today][i] : '';
    amtInput.oninput = () => setAmount(i, amtInput.value);

    [100,200,300,400,500].forEach(val=>{
      const btn = document.createElement('button');
      btn.textContent = val;
      btn.className = 'amount-btn';
      btn.onclick = () => setAmount(i, val);
      div.appendChild(btn);
    });

    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'remove-btn';
    removeBtn.onclick = () => removePerson(i);

    div.appendChild(span);
    div.appendChild(amtInput);
    div.appendChild(removeBtn);
    list.appendChild(div);

    if (payments[today] && payments[today][i]) {
      total += Number(payments[today][i]);
    }
  });

  document.getElementById('totalDisplay').textContent = `Total Paid Today: ₹${total}`;
}
function setAmount(i, amount){
  const state = getState();
  const today = getTodayKey();
  if(!state.payments[today]) state.payments[today] = {};
  state.payments[today][i] = amount;
  setState({payments: state.payments});
  renderPeople();
}
function addPerson(){
  const inp = document.getElementById('newPerson');
  if(inp.value.trim() === '') return;
  const state = getState();
  state.people.push(inp.value.trim());
  setState({people: state.people});
  inp.value = '';
  renderPeople();
}
function removePerson(index){
  const state = getState();
  state.people.splice(index,1);
  for(let day in state.payments){
    delete state.payments[day][index];
  }
  setState({people: state.people, payments: state.payments});
  renderPeople();
}
function saveSettings(){
  const phone = document.getElementById('phone').value.trim();
  const state = getState();
  state.settings.phone = phone;
  setState({settings: state.settings});
  showToast('Settings saved');
}
function compileSummary(dateKey){
  const {people, payments} = getState();
  let total = 0;
  let lines = people.map((name,i)=> {
    const amount = payments[dateKey] && payments[dateKey][i] ? payments[dateKey][i] : 0;
    total += Number(amount);
    return `${name}: ₹${amount}`;
  });
  lines.push(`-------------------`);
  lines.push(`TOTAL: ₹${total}`);
  return `Daily Payment Summary (${dateKey}):\n` + lines.join('\n');
}
function sendSummary(dateKey){
  const {settings} = getState();
  if (!settings.phone){ showToast('Set your WhatsApp number first.'); return; }
  const summary = encodeURIComponent(compileSummary(dateKey));
  const phoneNum = settings.phone.replace(/[^0-9]/g,'');
  const url = `https://wa.me/${phoneNum}?text=${summary}`;
  window.open(url, '_blank');
  showToast('WhatsApp summary prepared ✔');
}
document.addEventListener('DOMContentLoaded', renderPeople);
