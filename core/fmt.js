const D = (isoDate) => new Date(isoDate + 'T12:00');
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const weekday = (d, long = false) => (long ? WDL : WD)[D(d).getDay()];
export const dayMonth = (d) => `${D(d).getDate()} ${MO[D(d).getMonth()]}`;
export const fullDate = (d) => `${weekday(d)} ${dayMonth(d)}`;
export const weekRange = (w) => { const e = new Date(D(w.start)); e.setDate(e.getDate() + 6); return `${dayMonth(w.start)} – ${e.getDate()} ${MO[e.getMonth()]}`; };
export const SESSION_NAME = { A: 'Jumps + lower body', B: 'Upper body + shoulders', C: 'Isometrics, back + hips' };
