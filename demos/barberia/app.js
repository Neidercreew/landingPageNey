/* Filo & Brocha · demo de barbería con reservas
   Todo corre en el navegador: las reservas se guardan en localStorage
   y no se envía ningún mensaje real. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- datos de ejemplo ---------- */
const SERVICES = [
  {id:'corte', cat:'corte', p:20000, m:30, es:['Corte clásico','Tijera y máquina, lavado y peinado.'], en:['Classic cut','Scissors and clippers, wash and style.']},
  {id:'fade', cat:'corte', p:25000, m:45, es:['Fade / degradado','Bajo, medio o alto, con acabado a navaja.'], en:['Fade','Low, mid or high, finished with a razor.']},
  {id:'combo', cat:'combo', p:32000, m:60, save:3000, es:['Corte + barba','El corte clásico y el perfilado de barba juntos.'], en:['Cut + beard','The classic cut and a beard trim together.']},
  {id:'barba', cat:'barba', p:15000, m:30, es:['Perfilado de barba','Forma, líneas con navaja y aceite.'], en:['Beard trim','Shape, razor lines and oil.']},
  {id:'toalla', cat:'barba', p:20000, m:30, es:['Afeitado con toalla caliente','Afeitado clásico a navaja.'], en:['Hot towel shave','Classic straight-razor shave.']},
  {id:'nino', cat:'nino', p:15000, m:30, es:['Corte niño','Hasta 12 años, con paciencia incluida.'], en:['Kids cut','Up to age 12, patience included.']},
  {id:'diseno', cat:'extra', p:8000, m:15, es:['Diseño con navaja','Líneas o figura en los lados.'], en:['Razor design','Lines or a shape on the sides.']},
  {id:'cejas', cat:'extra', p:7000, m:15, es:['Cejas','Perfilado con navaja o cera.'], en:['Eyebrows','Razor or wax shaping.']},
  {id:'mascarilla', cat:'extra', p:12000, m:15, es:['Mascarilla negra','Limpieza de puntos negros.'], en:['Black mask','Blackhead peel-off mask.']}
];
const CATS = ['all','corte','barba','combo','nino','extra'];
const BARBERS = [
  {id:'andres', n:'Andrés', c:'#d1182b', off:[1], es:'Fades y diseños', en:'Fades and designs'},
  {id:'kevin', n:'Kevin', c:'#2f54ff', off:[0,1], es:'Clásicos y barba', en:'Classics and beard'},
  {id:'laura', n:'Laura', c:'#0f8a6a', off:[1,3], es:'Niños y cabello largo', en:'Kids and longer hair'}
];
// minutos desde medianoche, por día de la semana (0 = domingo)
const HOURS = [[540,900],null,[540,1200],[540,1200],[540,1200],[540,1260],[480,1260]];
const STYLES = [
  {id:'fade', svc:'fade', es:['Fade','Degradado limpio'], en:['Fade','Clean fade']},
  {id:'classic', svc:'corte', es:['Clásico','Raya al lado'], en:['Classic','Side part']},
  {id:'crop', svc:'corte', es:['Crop','Flequillo texturizado'], en:['Crop','Textured fringe']},
  {id:'beard', svc:'combo', es:['Barba','Perfilada a navaja'], en:['Beard','Razor-lined beard']}
];
const CASES = [
  {sel:'#horario', to:'#horario .wrap', side:'left', es:['Horario confuso','Un salón de la zona muestra en Google Maps un horario de 10 a. m. a 9 a. m., y otro tiene el miércoles vacío y el viernes de 6 a 7 a. m. Quien lo busca puede creer que está cerrado.','Horario claro por día, el día de hoy resaltado y un aviso en vivo de abierto o cerrado con la hora de cierre, arriba de todo.'], en:['Confusing hours','One salon nearby shows 10 AM to 9 AM on Google Maps, and another has Wednesday missing and Friday as 6 to 7 AM. People may think they are closed.','Clear hours per day, today highlighted, and a live open or closed badge with the closing time, right at the top.']},
  {sel:'#servicios', es:['Servicios sin precios','Varios negocios de la lista tienen una lista larga de servicios y ningún precio publicado.','Cada servicio con precio y duración, filtros por tipo, y combos que dicen cuánto ahorras.'], en:['No prices','Several businesses on the list have a long service list and no published prices.','Every service with price and duration, filters by type, and combos that show the savings.']},
  {sel:'.booker', es:['Solo con cita, sin reserva en línea','Salones y barberías de la zona atienden solo con cita, pero no tienen dónde reservar: todo es por llamada o en persona.','Reserva en cuatro pasos a cualquier hora, con los turnos libres reales de cada barbero y la opción del primero disponible.'], en:['Appointment only, no online booking','Salons and barbers nearby work by appointment only but have nowhere to book: it is all calls or walk-ins.','Booking in four steps at any hour, with each barber\'s real free slots and a first-available option.']},
  {sel:'#busy', step:2, es:['Horas pico','Un negocio de la lista con cientos de reseñas aparece en Google con más movimiento en las noches y los sábados.','Una gráfica de qué tan lleno está el día y una sugerencia de la hora más tranquila, para repartir mejor a los clientes.'], en:['Peak hours','One business on the list with hundreds of reviews shows on Google as busiest in the evenings and on Saturdays.','A chart of how busy the day is and a tip for the quietest hour, to spread clients out.']},
  {sel:'.addr .cta', es:['Sin teléfono para contactar','Algunos negocios no publican teléfono ni redes en su ficha, y la única forma de contactarlos es ir en persona.','Botón de WhatsApp siempre visible, y al reservar el cliente recibe la confirmación con el mensaje ya escrito.'], en:['No way to get in touch','Some businesses list no phone or social page, so the only way to reach them is to walk in.','An always-visible WhatsApp button, and every booking ends with a ready-written confirmation message.']},
  {sel:'.addr .big', es:['Dirección confusa','Una ficha de la lista muestra dos direcciones pegadas, y no queda claro a dónde ir.','Una sola dirección con punto de referencia, igual en la página, en Maps y en Instagram, y un botón de cómo llegar.'], en:['Confusing address','One listing shows two addresses run together, so it is unclear where to go.','One address with a landmark, the same on the site, Maps and Instagram, plus a directions button.']},
  {sel:'.biolink', es:['Dos nombres y links largos','Un negocio se llama distinto en Instagram y en Maps, y otro comparte un link largo con códigos de rastreo.','Un solo nombre y un link corto para la bio de Instagram, la ficha de Maps y WhatsApp.'], en:['Two names, long links','One business uses a different name on Instagram and on Maps, and another shares a long link full of tracking codes.','One name and one short link for the Instagram bio, the Maps listing and WhatsApp.']},
  {sel:'.rate-card', es:['Buena nota, pocas reseñas','Hay barberías con 5,0 estrellas pero solo 6 o 14 reseñas, así que todavía no se ven establecidas.','Después de cada cita, la página invita al cliente a dejar su reseña en Google con un toque.'], en:['Great rating, few reviews','Some barbers have 5.0 stars but only 6 or 14 reviews, so they do not look established yet.','After every visit, the site invites the client to leave a Google review in one tap.']}
];

/* ---------- textos ---------- */
const EN = {nServ:'Services',nBook:'Book',nHours:'Hours',nLoc:'Location',pres:'Real cases',lede:'Neighborhood barbershop in San Cristóbal, south Bogotá. Cuts, beards and razor designs, with clear prices and online booking in under a minute.',ctaBook:'Book now',ctaPrices:'See prices',nextLbl:'Next free slot',nextTake:'Take it',f1:'Kids welcome',f2:'Cash, Nequi, Daviplata and card',f3:'Closed Mondays',demoNote:'Fictional demo business. Sample prices, barbers and data.',svcTitle:'Services and prices',svcSub:'Everything with price and duration. Tap a service to add it to your booking.',bookTitle:'Book your visit',bookSub:'Four steps, any time of day, with each barber\'s free slots.',s1t:'What are you getting?',s2t:'With whom?',s3t:'Pick a day and time',busyT:'How busy it is',s4t:'Your details',fName:'Name',eName:'Write your name',fPhone:'Mobile with WhatsApp',ePhone:'Must be a 10-digit mobile starting with 3',fNote:'Note for the barber (optional)',fRemind:'Remind me on WhatsApp 2 hours before',sumT:'Your booking',total:'Total',back:'Back',hTitle:'Opening hours',hSub:'The same hours on the site, on Google Maps and on Instagram. Today is highlighted and the line marks the current time in Bogotá.',baBefore:'Before',baAfter:'After',gTitle:'Before and after',gSub:'Drag to compare. On the real site this shows photos of each barber\'s work. Pick a style and we add it to your booking.',rTitle:'Reviews',rSub:'After every visit the site asks the client for a Google review in one tap. That is how a business with few reviews builds trust.',rAsk:'How did your cut go?',lTitle:'Location',lRef:'San Cristóbal, Bogotá. Corner shop facing the park. One address, the same everywhere.',lGo:'Get directions',sample:'sample data',card:'Card',bTitle:'One link for everything',bSub:'The same name and one short link for the Instagram bio, the Google Maps listing and the WhatsApp status.',pmKind:'Barbershop',pmBio:'Cuts, beard and designs. Book here:',foot:'Demo of a booking site for neighborhood businesses. Fictional business and data.',shProb:'Real problem nearby',shSol:'How the site solves it',prev:'Previous',next:'Next',mineT:'My bookings',phNote:'E.g. it is for my 8-year-old son',v3dEye:'Premium tier · 3D',v3dTitle:'3D showcase',v3dSub:'The same barbershop, with a 3D scene that moves under your finger. Spin the pole, change the brand colors and tap a service to add it to your booking.',v3dT0:'Classic',v3dT1:'Gold and black',v3dT2:'Tricolor',v3dF1:'Hand-built WebGL scene, no external libraries.',v3dF2:'It loads only when you get here and pauses off screen, to save mobile data.',v3dF3:'If the phone can\'t show 3D, you get a light version.',v3dFb:'This device can\'t show 3D, so you see the light version.',v3dHint:'Drag to spin',bpTitle:'Brand colors',bpSub:'Change the colors and see the whole site update right away. That is how it adapts to each barbershop\'s brand.',bpBg:'Background',bpAcc:'Buttons',bpDet:'Details',bpCopy:'Copy CSS',bpReset:'Reset'};
const T = {
  es:{bpText:'Texto',bpBtn:'Botón',bpLarge:'texto grande',bpAdj:'Oscurecimos un poco el fondo para que el texto se siga leyendo bien.',bpCopied:'Colores copiados como CSS',open:'Abierto ahora · cierra a las ',closed:'Cerrado ahora · abre ',today:'hoy',tomorrow:'mañana',at:' a las ',steps:['Servicio','Barbero','Fecha y hora','Datos','Listo'],cats:{all:'Todo',corte:'Cortes',barba:'Barba',combo:'Combos',nino:'Niños',extra:'Extras'},min:'min',add:'Agregar',added:'Agregado',save:'Ahorras ',any:'El primero disponible',anyD:'Te asignamos quien tenga el turno',off:'Descansa hoy',with:' con ',next:'Siguiente',confirm:'Confirmar reserva',again:'Nueva reserva',none:'Aún no eliges servicios',closedDay:'Cerrado',morning:'Mañana',afternoon:'Tarde',evening:'Noche',peak:'Hora pico',quiet:'Más tranquilo',taken:'Ocupado',tip:'Sugerencia: a las ',tip2:' hay menos gente',noSlots:'No quedan turnos este día',noSlotsD:'Prueba otro barbero o el siguiente día con espacio.',seeNext:'Ver el siguiente día',dayClosed:'Los lunes la barbería descansa.',full:'Lleno',ok:'¡Reserva confirmada!',okSub:'Te esperamos. Llega 5 minutos antes.',code:'Código',copy:'Copiar resumen',mine:'Mis citas',copied:'Copiado',copyFail:'No se pudo copiar en este navegador',dService:'Servicios',dBarber:'Barbero',dWhen:'Cuándo',dTotal:'Total',online:'en línea',chatNote:'Simulación. En el sitio real, el botón abre WhatsApp con este mensaje listo para enviar.',hi:'Hola, quiero confirmar mi cita en Filo & Brocha:',reply1:'¡Hola {n}! Quedaste agendado para {w} con {b}. Si no puedes venir, avísanos por aquí y movemos tu turno.',reply2:'Te escribimos 2 horas antes para recordarte.',noBookings:'Todavía no tienes citas. Las que reserves aquí quedan guardadas en este navegador.',resched:'Reprogramar',cancel:'Cancelar',cancelled:'Cita cancelada',undo:'Deshacer',movingFrom:'Moviendo tu cita ',addedT:'agregado a tu reserva',goBook:'Ir a reservar',comboT:'El combo ya incluye corte y barba',comboHint:'Con el combo ahorras $3.000',change:'Cambiar',mapT:'En el sitio real abre Google Maps con la ruta',waT:'En el sitio real abre WhatsApp con un saludo listo',linkT:'Link copiado',r4:'¡Gracias! ¿Nos ayudas con tu reseña en Google? Toma 20 segundos.',r3:'Gracias por decirnos. Puedes contarle al barbero qué mejorar, y también dejar tu reseña en Google.',gBtn:'Reseña en Google',msgBtn:'Escribirle al barbero',gT:'En el sitio real abre la ficha de Google Maps para reseñar',msgT:'En el sitio real abre WhatsApp con el barbero',sampleT:'Ejemplo',samples:[['Reseña de Google','Aquí aparece la reseña real de un cliente, con su nombre y fecha, tal como está en Google Maps.'],['Lo más reciente primero','El sitio muestra las reseñas nuevas arriba y un enlace para ver todas en Google.'],['Calificación promedio','El promedio y el número de reseñas se muestran junto al botón de reservar.']],todayIs:'Hoy ',openFrom:': abierto de ',to:' a ',closedToday:': cerrado. Abrimos ',dur:'Duración',barberLbl:'Barbero',when:'Día y hora',styleT:'agregado a tu reserva',rateHint:'Toca una estrella. Así se ve lo que recibe el cliente después de su cita.'},
  en:{bpText:'Text',bpBtn:'Button',bpLarge:'large text',bpAdj:'We darkened the background a little so the text stays easy to read.',bpCopied:'Colors copied as CSS',open:'Open now · closes at ',closed:'Closed now · opens ',today:'today',tomorrow:'tomorrow',at:' at ',steps:['Service','Barber','Date and time','Details','Done'],cats:{all:'All',corte:'Cuts',barba:'Beard',combo:'Combos',nino:'Kids',extra:'Extras'},min:'min',add:'Add',added:'Added',save:'Save ',any:'First available',anyD:'Whoever has the slot',off:'Off today',with:' with ',next:'Next',confirm:'Confirm booking',again:'New booking',none:'No services picked yet',closedDay:'Closed',morning:'Morning',afternoon:'Afternoon',evening:'Evening',peak:'Peak hour',quiet:'Quieter',taken:'Taken',tip:'Tip: at ',tip2:' it is quieter',noSlots:'No slots left this day',noSlotsD:'Try another barber or the next day with space.',seeNext:'See next day',dayClosed:'The shop is closed on Mondays.',full:'Full',ok:'Booking confirmed!',okSub:'See you soon. Arrive 5 minutes early.',code:'Code',copy:'Copy summary',mine:'My bookings',copied:'Copied',copyFail:'Copy is not available in this browser',dService:'Services',dBarber:'Barber',dWhen:'When',dTotal:'Total',online:'online',chatNote:'Simulation. On the real site, the button opens WhatsApp with this message ready to send.',hi:'Hi, I want to confirm my booking at Filo & Brocha:',reply1:'Hi {n}! You are booked for {w} with {b}. If you cannot make it, tell us here and we will move your slot.',reply2:'We will message you 2 hours before as a reminder.',noBookings:'No bookings yet. The ones you make here are saved in this browser.',resched:'Reschedule',cancel:'Cancel',cancelled:'Booking cancelled',undo:'Undo',movingFrom:'Moving your booking ',addedT:'added to your booking',goBook:'Go to booking',comboT:'The combo already includes cut and beard',comboHint:'The combo saves you $3,000',change:'Switch',mapT:'On the real site this opens Google Maps directions',waT:'On the real site this opens WhatsApp with a greeting ready',linkT:'Link copied',r4:'Thank you! Could you leave us a Google review? It takes 20 seconds.',r3:'Thanks for telling us. You can tell the barber what to improve, and also leave a Google review.',gBtn:'Google review',msgBtn:'Message the barber',gT:'On the real site this opens the Google Maps listing to review',msgT:'On the real site this opens WhatsApp with the barber',sampleT:'Example',samples:[['Google review','A real client review shows here, with name and date, exactly as on Google Maps.'],['Newest first','The site shows new reviews on top and a link to see them all on Google.'],['Average rating','The average and the number of reviews sit next to the book button.']],todayIs:'Today, ',openFrom:': open from ',to:' to ',closedToday:': closed. We open ',dur:'Length',barberLbl:'Barber',when:'Day and time',styleT:'added to your booking',rateHint:'Tap a star. This is what the client gets after the visit.'}
};
const DAYS = {es:['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};
const DS = {es:['dom','lun','mar','mié','jue','vie','sáb'],en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
const MS = {es:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']};

let L = 'es';
const t = k => T[L][k];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '$' + n.toLocaleString(L === 'es' ? 'es-CO' : 'en-US');
const svc = id => SERVICES.find(s => s.id === id);
const barber = id => BARBERS.find(b => b.id === id);

/* ---------- tiempo en Bogotá (UTC-5, sin horario de verano) ---------- */
const now = () => { const d = new Date(Date.now() - 5 * 36e5); return {y:d.getUTCFullYear(), m:d.getUTCMonth(), d:d.getUTCDate(), dow:d.getUTCDay(), min:d.getUTCHours() * 60 + d.getUTCMinutes()}; };
const day = off => { const n = now(); const d = new Date(Date.UTC(n.y, n.m, n.d + off)); return {key:d.toISOString().slice(0, 10), dow:d.getUTCDay(), d:d.getUTCDate(), m:d.getUTCMonth(), off}; };
const DAYLIST = Array.from({length:14}, (_, i) => day(i));
const dayByKey = k => DAYLIST.find(d => d.key === k);
const fmt = m => { let h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); const pm = h >= 12; h = h % 12 || 12; return L === 'es' ? `${h}:${mm} ${pm ? 'p. m.' : 'a. m.'}` : `${h}:${mm} ${pm ? 'PM' : 'AM'}`; };
const fmtDay = k => { const d = dayByKey(k) || (() => { const [y, m, dd] = k.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, dd)); return {dow:x.getUTCDay(), d:dd, m:m - 1, off:99}; })(); if (d.off === 0) return t('today'); if (d.off === 1) return t('tomorrow'); return L === 'es' ? `${DS.es[d.dow]} ${d.d} de ${MS.es[d.m]}` : `${DS.en[d.dow]}, ${MS.en[d.m]} ${d.d}`; };

/* ---------- disponibilidad simulada ---------- */
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const peakP = (dow, m) => { if (dow === 6 && m >= 600) return .62; if (dow === 5 && m >= 1020) return .62; if (dow === 0) return .45; if (m >= 1080) return .5; if (m < 660) return .14; return .3; };
let bookings = [];
try { bookings = JSON.parse(localStorage.getItem('fb-bookings') || '[]'); } catch (e) { bookings = []; }
const persist = () => { try { localStorage.setItem('fb-bookings', JSON.stringify(bookings)); } catch (e) {} };
const works = (b, dk) => { const d = dayByKey(dk); return d && HOURS[d.dow] && !barber(b).off.includes(d.dow); };
const blockTaken = (b, dk, m) => {
  const d = dayByKey(dk);
  if (bookings.some(x => x.code !== state.editing && x.barber === b && x.date === dk && m >= x.time && m < x.time + Math.ceil(x.dur / 30) * 30)) return true;
  return hash(dk + b + m) < peakP(d.dow, m);
};
const isFree = (b, dk, start, dur) => {
  if (!works(b, dk)) return false;
  const d = dayByKey(dk), [o, c] = HOURS[d.dow], need = Math.ceil(dur / 30) * 30;
  if (start < o || start + need > c) return false;
  if (d.off === 0 && start < now().min + 30) return false;
  for (let m = start; m < start + need; m += 30) if (blockTaken(b, dk, m)) return false;
  return true;
};
const slotsFor = (dk, bSel, dur) => {
  const d = dayByKey(dk); if (!HOURS[d.dow]) return [];
  const [o, c] = HOURS[d.dow], out = [];
  for (let m = o; m + 30 <= c; m += 30) {
    const who = bSel === 'any' ? BARBERS.map(b => b.id).filter(b => isFree(b, dk, m, dur)) : (isFree(bSel, dk, m, dur) ? [bSel] : []);
    out.push({m, who});
  }
  return out;
};
const busyByHour = dk => {
  const d = dayByKey(dk); if (!HOURS[d.dow]) return [];
  const [o, c] = HOURS[d.dow], out = [];
  for (let h = o; h < c; h += 60) {
    let n = 0, tk = 0;
    for (const b of BARBERS) { if (!works(b.id, dk)) continue; for (let m = h; m < h + 60 && m < c; m += 30) { n++; if (blockTaken(b.id, dk, m)) tk++; } }
    out.push({h, v:n ? tk / n : 0});
  }
  return out;
};

/* ---------- estado ---------- */
const state = {svc:new Set(), barber:'any', date:null, time:null, who:null, step:0, editing:null, cat:'all'};
const dur = () => Math.max(30, [...state.svc].reduce((a, id) => a + svc(id).m, 0));
const total = () => [...state.svc].reduce((a, id) => a + svc(id).p, 0);

/* ---------- utilidades de interfaz ---------- */
let toastT;
const toast = (msg, btn, fn) => {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${btn ? `<button type="button">${esc(btn)}</button>` : ''}`;
  if (btn) $('button', el).onclick = () => { el.classList.remove('on'); fn(); };
  el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3600);
};
const copy = async txt => { try { await navigator.clipboard.writeText(txt); toast(t('copied')); } catch (e) { toast(t('copyFail')); } };
const confetti = () => {
  if (RM) return;
  const box = $('#confetti'), cols = ['#d1182b', '#2f54ff', '#f4ede3', '#ffc53d'];
  box.innerHTML = Array.from({length:70}, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * 4)]};--dx:${(Math.random() - .5) * 300}px;--r:${Math.random() * 900}deg;animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .3}s"></i>`).join('');
  setTimeout(() => box.innerHTML = '', 3800);
};
let shown = 0;
const countTo = (el, to) => {
  const from = shown; shown = to;
  if (RM) { el.textContent = money(to); return; }
  const t0 = performance.now();
  const tick = n => { const p = Math.min(1, (n - t0) / 450), e = 1 - (1 - p) ** 3; el.textContent = money(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
const check = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';

/* ---------- cabezas ilustradas (antes / después y estilos) ---------- */
const head = (style, uid) => {
  const skin = '#c58c64', shade = '#a46d48', hair = '#22140f';
  const hairs = {
    messy:`<path d="M58 100C46 70 56 34 92 28c10-10 30-6 38 4 18 2 30 22 28 44 6 10 2 22-4 28-2-16-8-24-14-28 0 8-6 12-10 12 2-8-2-14-6-16-6 8-18 10-30 8 4-6 4-10 2-14-8 6-20 10-30 10 4 8 2 18-4 24z" fill="${hair}"/><path d="M70 56c6-10 16-14 26-14M120 46c8 2 16 8 20 16" stroke="#3a2a22" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    fade:`<path d="M64 84c0-30 16-46 38-46s36 14 36 44c-6-14-18-22-36-22-16 0-30 8-38 24z" fill="${hair}"/><path d="M64 80c-1 8 0 16 2 22h4c-1-7-1-14 0-22zM140 80c1 8 0 16-2 22h-4c1-7 1-14 0-22z" fill="url(#fd${uid})"/><path d="M70 66c10-12 30-16 50-8" stroke="#3a2a22" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    classic:`<path d="M62 92c-6-36 14-56 42-56 26 0 40 18 34 52-4-16-12-24-26-26-10 8-30 10-44 8-4 6-6 14-6 22z" fill="${hair}"/><path d="M84 40c-4 10-4 18-2 26" stroke="#5a463c" stroke-width="2" fill="none"/>`,
    crop:`<path d="M62 88c-4-34 12-52 40-52s42 18 36 50l-6-10-6 8-6-10-6 8-6-10-6 8-6-10-6 8-6-10-6 8-6-8z" fill="${hair}"/><path d="M64 82c-1 8 0 14 2 20h4c-1-6-1-13 0-20zM140 82c1 8 0 14-2 20h-4c1-6 1-13 0-20z" fill="url(#fd${uid})"/>`
  };
  const beardFull = `<path d="M64 100c0 34 16 50 38 50s38-16 38-50c-4 16-12 24-20 24-6-6-12-8-18-8s-12 2-18 8c-8 0-16-8-20-24z" fill="${hair}"/>`;
  const beardTrim = `<path d="M66 102c2 28 16 42 36 42s34-14 36-42c-4 12-10 18-16 20-6-4-12-6-20-6s-14 2-20 6c-6-2-12-8-16-20z" fill="${hair}"/><path d="M88 118c8-4 20-4 28 0" stroke="${hair}" stroke-width="5" stroke-linecap="round"/>`;
  const stubble = `<path d="M68 106c4 22 18 34 34 34s30-12 34-34c-6 14-18 22-34 22s-28-8-34-22z" fill="${hair}" opacity=".35"/>`;
  const hk = style === 'before' ? 'messy' : style === 'after' ? 'fade' : style === 'beard' ? 'classic' : style;
  const beard = style === 'before' ? beardFull : style === 'after' || style === 'beard' ? beardTrim : stubble;
  return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="fd${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hair}"/><stop offset="1" stop-color="${hair}" stop-opacity="0"/></linearGradient>
  <linearGradient id="bg${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${style === 'before' ? '#b9a891' : '#d9cbb6'}"/><stop offset="1" stop-color="${style === 'before' ? '#8d7c66' : '#b6a48b'}"/></linearGradient>
  <clipPath id="fc${uid}"><ellipse cx="102" cy="98" rx="38" ry="46"/></clipPath></defs>
  <rect width="200" height="200" fill="url(#bg${uid})"/>
  <ellipse cx="102" cy="196" rx="70" ry="8" fill="#000" opacity=".15"/>
  <path d="M28 210c6-38 38-56 74-56s68 18 74 56z" fill="${style === 'before' ? '#3b3f4a' : '#1b0b0d'}"/>
  <path d="M86 128h32v30c-10 6-22 6-32 0z" fill="${shade}"/>
  <ellipse cx="64" cy="102" rx="7" ry="11" fill="${shade}"/><ellipse cx="140" cy="102" rx="7" ry="11" fill="${skin}"/>
  <ellipse cx="102" cy="98" rx="38" ry="46" fill="${skin}"/>
  <path d="M64 60h-6v90h44c-22-6-36-30-38-90z" fill="${shade}" opacity=".55" clip-path="url(#fc${uid})"/>
  <path d="M128 70c6 14 8 30 4 46" stroke="#e7b48d" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
  ${beard}
  <ellipse cx="88" cy="96" rx="3.5" ry="4" fill="#1b0b0d"/><ellipse cx="116" cy="96" rx="3.5" ry="4" fill="#1b0b0d"/>
  <path d="M80 86c5-3 11-3 15 0M109 86c5-3 11-3 15 0" stroke="${hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M102 98c-2 8-4 12 0 14" stroke="${shade}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M92 122c6 4 14 4 20 0" stroke="#7a3b2a" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${hairs[hk]}
  </svg>`;
};

/* ---------- textos estáticos e idioma ---------- */
const applyLang = () => {
  document.documentElement.lang = L;
  $$('[data-i]').forEach(el => { if (el.dataset.es == null) el.dataset.es = el.innerHTML; el.innerHTML = L === 'es' ? el.dataset.es : (EN[el.dataset.i] ?? el.dataset.es); });
  $$('[data-iph]').forEach(el => { if (el.dataset.esph == null) el.dataset.esph = el.placeholder; el.placeholder = L === 'es' ? el.dataset.esph : EN[el.dataset.iph]; });
  $('#lang').classList.toggle('en', L === 'en');
  $$('#lang span').forEach((s, i) => s.classList.toggle('on', (i === 1) === (L === 'en')));
  renderAll();
};

/* ---------- héroe ---------- */
const splitTitle = () => {
  const h = $('#h1'); let i = 0;
  h.innerHTML = 'Filo & Brocha'.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c${c === '&' ? ' amp' : ''}" style="animation-delay:${.15 + (i++) * .05}s">${esc(c)}</span>`).join('')}</span>`).join(' ');
};
const nextOpen = n => {
  for (let i = 0; i < 8; i++) {
    const d = day(i), h = HOURS[d.dow]; if (!h) continue;
    if (i === 0 && n.min >= h[0]) continue;
    return {d, m:h[0]};
  }
};
const renderStatus = () => {
  const n = now(), h = HOURS[n.dow], el = $('#status');
  const open = h && n.min >= h[0] && n.min < h[1];
  el.classList.toggle('closed', !open);
  if (open) $('#statusText').textContent = t('open') + fmt(h[1]);
  else { const o = nextOpen(n); const when = o.d.off === 0 ? t('today') : o.d.off === 1 ? t('tomorrow') : (L === 'es' ? 'el ' : 'on ') + DAYS[L][o.d.dow]; $('#statusText').textContent = t('closed') + when + t('at') + fmt(o.m); }
};
let nextFree = null;
const renderNext = () => {
  nextFree = null;
  for (const d of DAYLIST) { const s = slotsFor(d.key, 'any', 30).find(x => x.who.length); if (s) { nextFree = {date:d.key, m:s.m, who:s.who[0]}; break; } }
  $('#nextSlot').textContent = nextFree ? `${fmtDay(nextFree.date)} · ${fmt(nextFree.m)}${t('with')}${barber(nextFree.who).n}` : '—';
};

/* ---------- servicios ---------- */
const renderFilters = () => {
  $('#filters').innerHTML = CATS.map(c => `<button role="tab" type="button" data-c="${c}" aria-selected="${state.cat === c}">${t('cats')[c]}</button>`).join('');
};
const renderServices = () => {
  const list = SERVICES.filter(s => state.cat === 'all' || s.cat === state.cat);
  $('#svcGrid').innerHTML = list.map((s, i) => `<button type="button" class="svc${state.svc.has(s.id) ? ' on' : ''}" data-s="${s.id}" style="animation-delay:${i * 40}ms">
    ${s.save ? `<span class="save">${t('save')}${money(s.save)}</span>` : ''}
    <span class="nm">${s[L][0]}</span><span class="price">${money(s.p)}</span><p>${s[L][1]}</p>
    <span class="meta"><span>${s.m} ${t('min')}</span><span class="add"><i>+</i>${state.svc.has(s.id) ? t('added') : t('add')}</span></span></button>`).join('');
};
const toggleSvc = (id, fromGrid) => {
  if (state.svc.has(id)) state.svc.delete(id);
  else {
    state.svc.add(id);
    if (id === 'combo' && (state.svc.has('corte') || state.svc.has('barba'))) { state.svc.delete('corte'); state.svc.delete('barba'); toast(t('comboT')); }
    else if (state.svc.has('corte') && state.svc.has('barba')) toast(t('comboHint'), t('change'), () => { state.svc.delete('corte'); state.svc.delete('barba'); state.svc.add('combo'); renderAll(); });
    else if (fromGrid) toast(`${svc(id)[L][0]} ${t('addedT')}`, t('goBook'), () => { goTo(state.svc.size ? Math.max(state.step, 1) : 0); $('#reservar').scrollIntoView({behavior:RM ? 'auto' : 'smooth'}); });
  }
  validateTime(); renderAll();
};

/* ---------- reserva ---------- */
const renderSteps = () => {
  $('#steps').innerHTML = t('steps').map((s, i) => `<li class="${i === state.step ? 'on' : i < state.step ? 'ok' : ''}"><b>${i < state.step ? '✓' : i + 1}</b><span>${s}</span></li>`).join('');
};
const renderPick = () => {
  $('#pickSvc').innerHTML = SERVICES.map(s => `<button type="button" class="opt${state.svc.has(s.id) ? ' on' : ''}" data-s="${s.id}"><span><strong>${s[L][0]}</strong><small>${money(s.p)} · ${s.m} ${t('min')}</small></span><span class="ck">${check}</span></button>`).join('');
};
const renderBarbers = () => {
  const dk = state.date;
  const any = `<button type="button" class="barber${state.barber === 'any' ? ' on' : ''}" data-b="any"><span class="av" style="background:linear-gradient(135deg,#d1182b,#2f54ff)">✦</span><strong>${t('any')}</strong><small>${t('anyD')}</small></button>`;
  $('#pickBarber').innerHTML = any + BARBERS.map(b => `<button type="button" class="barber${state.barber === b.id ? ' on' : ''}" data-b="${b.id}"><span class="av" style="background:${b.c}">${b.n[0]}</span><strong>${b.n}</strong><small>${b[L]}</small>${dk && !works(b.id, dk) ? `<span class="tag">${t('off')}</span>` : ''}</button>`).join('');
};
const dayCount = dk => slotsFor(dk, state.barber, dur()).filter(s => s.who.length).length;
const renderDates = () => {
  $('#dates').innerHTML = DAYLIST.map(d => {
    const closed = !HOURS[d.dow], n = closed ? 0 : dayCount(d.key);
    const lab = d.off === 0 ? t('today') : d.off === 1 ? t('tomorrow') : DS[L][d.dow];
    return `<button type="button" class="date${closed ? ' off' : ''}${state.date === d.key ? ' on' : ''}" data-d="${d.key}" ${closed ? `title="${t('closedDay')}"` : ''}><small>${lab}</small><strong>${d.d}</strong>${closed ? `<small>${t('closedDay')}</small>` : `<i class="${n === 0 ? 'full' : n < 5 ? 'few' : ''}"></i>`}</button>`;
  }).join('');
  const box = $('#dates'), on = $('.date.on', box);
  if (on) box.scrollLeft = on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
};
const renderBusy = () => {
  const dk = state.date, data = dk ? busyByHour(dk) : [];
  const box = $('#busy');
  if (!data.length) { box.hidden = true; return; }
  box.hidden = false;
  $('#busyBars').innerHTML = data.map((x, i) => `<div><i class="${x.v >= .55 ? 'hi' : x.v <= .25 ? 'lo' : ''}" style="height:${Math.max(8, x.v * 100)}%;animation-delay:${i * 35}ms"></i><small>${Math.floor(x.h / 60) % 12 || 12}</small></div>`).join('');
  const free = slotsFor(dk, state.barber, dur()).filter(s => s.who.length);
  const best = free.map(s => ({s, v:(data.find(x => s.m >= x.h && s.m < x.h + 60) || {v:1}).v})).sort((a, b) => a.v - b.v)[0];
  $('#busyTip').textContent = best ? t('tip') + fmt(best.s.m) + t('tip2') : '';
};
const renderSlots = () => {
  const box = $('#slots'), dk = state.date;
  if (!dk) { box.innerHTML = ''; return; }
  const d = dayByKey(dk);
  if (!HOURS[d.dow]) { box.innerHTML = `<div class="empty"><strong>${t('closedDay')}</strong>${t('dayClosed')}<br><button type="button" class="btn ghost sm" id="nextDay">${t('seeNext')}</button></div>`; return; }
  const slots = slotsFor(dk, state.barber, dur()), busy = busyByHour(dk);
  if (!slots.some(s => s.who.length)) { box.innerHTML = `<div class="empty"><strong>${t('noSlots')}</strong>${t('noSlotsD')}<br><button type="button" class="btn ghost sm" id="nextDay">${t('seeNext')}</button></div>`; return; }
  const groups = [[t('morning'), 0, 720], [t('afternoon'), 720, 1080], [t('evening'), 1080, 1500]];
  let k = 0;
  box.innerHTML = groups.map(([name, a, b]) => {
    const g = slots.filter(s => s.m >= a && s.m < b); if (!g.length) return '';
    return `<div class="slot-group"><h5>${name}</h5><div class="slots">${g.map(s => {
      const v = (busy.find(x => s.m >= x.h && s.m < x.h + 60) || {v:0}).v, ok = s.who.length;
      return `<button type="button" class="slot${ok && v >= .55 ? ' peak' : ''}${ok && v <= .25 ? ' quiet' : ''}${state.time === s.m ? ' on' : ''}" data-m="${s.m}" ${ok ? '' : `disabled aria-label="${fmt(s.m)} ${t('taken')}"`} style="animation-delay:${(k++) * 18}ms">${fmt(s.m)}</button>`;
    }).join('')}</div></div>`;
  }).join('') + `<div class="legend"><span><i style="background:#2fb36b"></i>${t('quiet')}</span><span><i style="background:var(--red)"></i>${t('peak')}</span><span><i style="background:rgba(27,11,13,.2)"></i>${t('taken')}</span></div>`;
};
const renderSummary = () => {
  const ids = [...state.svc];
  $('#sumList').innerHTML = ids.length ? ids.map(id => `<li><span>${svc(id)[L][0]}</span><b>${money(svc(id).p)}</b></li>`).join('') : `<li class="none">${t('none')}</li>`;
  const meta = [];
  if (ids.length) meta.push(`<div><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${t('dur')}: ${dur()} ${t('min')}</div>`);
  if (state.step >= 1) meta.push(`<div><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>${t('barberLbl')}: ${state.barber === 'any' ? (state.who ? barber(state.who).n : t('any')) : barber(state.barber).n}</div>`);
  if (state.date && state.time != null) meta.push(`<div><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18"/></svg>${fmtDay(state.date)} · ${fmt(state.time)}</div>`);
  $('#sumMeta').innerHTML = meta.join('');
  countTo($('#sumTotal'), total());
  const valid = [state.svc.size > 0, !!state.barber, state.date && state.time != null, true, true][state.step];
  $('#go').disabled = !valid;
  $('#goTxt').textContent = state.step === 3 ? t('confirm') : state.step === 4 ? t('again') : t('next');
  $('#back').hidden = !(state.step > 0 && state.step < 4);
};
const validateTime = () => {
  if (state.date && state.time != null) {
    const s = slotsFor(state.date, state.barber, dur()).find(x => x.m === state.time);
    if (!s || !s.who.length) { state.time = null; state.who = null; }
    else if (state.barber === 'any' && !s.who.includes(state.who)) state.who = s.who[0];
  }
};
const firstOpenDay = () => (DAYLIST.find(d => HOURS[d.dow] && dayCount(d.key) > 0) || DAYLIST[0]).key;
let lastStep = 0;
const goTo = s => {
  if (s === 2 && !state.date) state.date = firstOpenDay();
  lastStep = state.step; state.step = s; renderBooking();
  $$('.panel').forEach(p => { const on = +p.dataset.step === s; p.classList.toggle('on', on); p.classList.toggle('back', on && s < lastStep); });
};
const renderBooking = () => { renderSteps(); renderPick(); renderBarbers(); if (state.step === 2) { renderDates(); renderBusy(); renderSlots(); } renderSummary(); };

/* ---------- confirmación ---------- */
const phoneDigits = () => $('#fPhone').value.replace(/\D/g, '');
const validForm = () => {
  const nOk = $('#fName').value.trim().length > 1, pOk = /^3\d{9}$/.test(phoneDigits());
  $('#fName').closest('.field').classList.toggle('bad', !nOk);
  $('#fPhone').closest('.field').classList.toggle('bad', !pOk);
  return nOk && pOk;
};
const summaryText = b => `${T[L].hi}\n${b.svc.map(id => svc(id)[L][0]).join(' + ')}\n${fmtDay(b.date)} · ${fmt(b.time)}${t('with')}${barber(b.barber).n}\n${t('dTotal')}: ${money(b.total)}\n${t('code')}: ${b.code}`;
const confirmBooking = () => {
  if (!validForm()) { $('.field.bad input').focus(); return; }
  const who = state.barber === 'any' ? state.who : state.barber;
  if (state.editing) bookings = bookings.filter(x => x.code !== state.editing);
  const b = {code:'FB-' + String(1000 + Math.floor(Math.random() * 9000)), svc:[...state.svc], barber:who, date:state.date, time:state.time, dur:dur(), total:total(), name:$('#fName').value.trim(), phone:phoneDigits(), remind:$('#fRemind').checked, at:Date.now()};
  bookings.push(b); persist(); state.editing = null;
  goTo(4); renderDone(b); renderMine(); renderNext(); confetti();
  $('#reservar').scrollIntoView({behavior:RM ? 'auto' : 'smooth'});
};
const renderDone = b => {
  const first = b.name.split(' ')[0];
  $('#ticket').innerHTML = `<div class="ok">${check}</div><h3>${t('ok')}</h3><p style="color:var(--soft)">${t('okSub')}</p>
    <dl><dt>${t('dService')}</dt><dd>${b.svc.map(id => svc(id)[L][0]).join(' + ')}</dd><dt>${t('dBarber')}</dt><dd>${barber(b.barber).n}</dd><dt>${t('dWhen')}</dt><dd>${fmtDay(b.date)} · ${fmt(b.time)}</dd><dt>${t('dTotal')}</dt><dd>${money(b.total)}</dd></dl>
    <div class="code"><span>${t('code')}</span><strong>${b.code}</strong></div>
    <div class="acts"><button type="button" class="btn ghost sm" id="cpy">${t('copy')}</button><button type="button" class="btn ghost sm" id="openMine">${t('mine')}</button></div>`;
  $('#cpy').onclick = () => copy(summaryText(b));
  $('#openMine').onclick = openMine;
  const chat = $('#chat');
  chat.innerHTML = `<div class="chat-top"><span class="av">F&amp;B</span><div><b>Filo &amp; Brocha</b><small>${t('online')}</small></div></div><div class="chat-body" id="cb"></div><p class="chat-note">${t('chatNote')}</p>`;
  const cb = $('#cb'), clock = () => { const n = now(); return fmt(n.min); };
  const say = (txt, me) => { cb.insertAdjacentHTML('beforeend', `<div class="bub ${me ? 'me' : 'them'}">${esc(txt)}<time>${clock()}</time></div>`); };
  const typing = () => { cb.insertAdjacentHTML('beforeend', '<div class="typing"><i></i><i></i><i></i></div>'); };
  const untype = () => $('.typing', cb)?.remove();
  const when = `${fmtDay(b.date)}${t('at')}${fmt(b.time)}`;
  const steps = [() => say(summaryText(b), true), typing, () => { untype(); say(t('reply1').replace('{n}', first).replace('{w}', when).replace('{b}', barber(b.barber).n)); }];
  if (b.remind) steps.push(typing, () => { untype(); say(t('reply2')); });
  const gap = RM ? 0 : 900;
  steps.forEach((f, i) => setTimeout(f, 500 + i * gap));
};

/* ---------- mis citas ---------- */
const renderMine = () => {
  const n = bookings.length, c = $('#mineCount');
  c.hidden = !n; c.textContent = n;
  if ($('#drawer').hidden) return;
  $('#drList').innerHTML = n ? bookings.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(b => `<div class="bk" data-c="${esc(b.code)}"><strong>${fmtDay(b.date)} · ${fmt(b.time)}</strong><p>${b.svc.map(id => svc(id)[L][0]).join(' + ')} · ${barber(b.barber).n} · ${money(b.total)} · ${esc(b.code)}</p><div class="row"><button type="button" class="btn ghost sm" data-act="move">${t('resched')}</button><button type="button" class="btn ghost sm" data-act="cancel">${t('cancel')}</button></div></div>`).join('') : `<p class="empty">${t('noBookings')}</p>`;
};
const openMine = () => { $('#drawer').hidden = false; renderMine(); $('#drX').focus(); };
const closeMine = () => { $('#drawer').hidden = true; };

/* ---------- reseñas, estilos, horario ---------- */
let rating = 0;
const renderStars = () => {
  $('#stars').innerHTML = [1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="${rating === i}" aria-label="${i}" class="star${i <= rating ? ' on' : ''}" data-r="${i}"><svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg></button>`).join('');
  const out = $('#rateOut');
  if (!rating) { out.innerHTML = `<p class="rate-hint">${t('rateHint')}</p>`; return; }
  out.innerHTML = rating >= 4
    ? `<p>${t('r4')}</p><div class="row"><button type="button" class="btn primary sm" data-g>${t('gBtn')}</button></div>`
    : `<p>${t('r3')}</p><div class="row"><button type="button" class="btn primary sm" data-w>${t('msgBtn')}</button><button type="button" class="btn ghost sm" data-g>${t('gBtn')}</button></div>`;
};
const renderSamples = () => {
  $('#samples').innerHTML = t('samples').map((s, i) => `<div class="sample"><div class="top"><span class="av" style="background:${['#d1182b', '#2f54ff', '#0f8a6a'][i]}">${s[0][0]}</span><div><b>${s[0]}</b><small class="st">★★★★★</small></div><span class="tag">${t('sampleT')}</span></div><p>${s[1]}</p></div>`).join('');
};
let styleSel = null;
const renderStyles = () => {
  $('#styles').innerHTML = STYLES.map(s => `<button type="button" class="style${styleSel === s.id ? ' on' : ''}" data-st="${s.id}"><span class="thumb">${head(s.id, 's' + s.id)}</span><span><strong>${s[L][0]}</strong><small>${s[L][1]}</small></span></button>`).join('');
};
const renderWeek = () => {
  const n = now(), A = 360, Z = 1320, W = Z - A, order = [1, 2, 3, 4, 5, 6, 0];
  $('#week').innerHTML = order.map((dow, i) => {
    const h = HOURS[dow], today = dow === n.dow;
    const bar = h ? `<i style="left:${(h[0] - A) / W * 100}%;width:${(h[1] - h[0]) / W * 100}%;animation-delay:${i * 60}ms"></i>` : '';
    const nowL = today && n.min > A && n.min < Z ? `<span class="now" style="left:${(n.min - A) / W * 100}%"></span>` : '';
    return `<div class="day${today ? ' today' : ''}${h ? '' : ' off'}"><b>${DAYS[L][dow]}</b><div class="track">${bar}${nowL}</div><span class="rng">${h ? `${fmt(h[0])} – ${fmt(h[1])}` : t('closedDay')}</span></div>`;
  }).join('') + `<div class="axis"><span></span><div><span>6</span><span>10</span><span>14</span><span>18</span><span>22</span></div><span></span></div>`;
  const h = HOURS[n.dow], o = nextOpen(n);
  $('#todayLine').textContent = h
    ? `${t('todayIs')}${DAYS[L][n.dow]}${t('openFrom')}${fmt(h[0])}${t('to')}${fmt(h[1])}`
    : `${t('todayIs')}${DAYS[L][n.dow]}${t('closedToday')}${o.d.off === 1 ? t('tomorrow') : DAYS[L][o.d.dow]}${t('at')}${fmt(o.m)}`;
};

/* ---------- modo presentación ---------- */
let pres = false, caseI = 0;
const placeHots = () => {
  $$('.hot').forEach(h => h.remove());
  $$('.case-host').forEach(h => h.classList.remove('case-host'));
  if (!pres) return;
  CASES.forEach((c, i) => {
    const host = $(c.sel); if (!host) return;
    host.classList.add('case-host');
    host.insertAdjacentHTML('beforeend', `<button type="button" class="hot" data-case="${i}" aria-label="${esc(c[L][0])}" style="top:${/^#(horario|servicios)$/.test(c.sel) ? '24px' : '10px'};right:${/^#(horario|servicios)$/.test(c.sel) ? 'max(5vw,16px)' : '10px'};animation-delay:${i * 70}ms">${i + 1}</button>`);
  });
};
const showCase = i => {
  caseI = (i + CASES.length) % CASES.length;
  const c = CASES[caseI];
  if (c.step != null) { if (!state.svc.size) state.svc.add('corte'); goTo(c.step); placeHots(); }
  $('#sheet').hidden = false;
  $('#shN').textContent = `${caseI + 1}/${CASES.length}`;
  $('#shTitle').textContent = c[L][0]; $('#shProb').textContent = c[L][1]; $('#shSol').textContent = c[L][2];
  const host = $(c.sel);
  const sh = $('#sheet');
  if (host) { const r = host.getBoundingClientRect(); sh.classList.toggle('left', innerWidth > 900 && (c.side === 'left' || (r.width < innerWidth * .6 && r.left + r.width / 2 > innerWidth / 2))); }
  const tgt = (c.to && innerWidth > 900 && $(c.to)) || host;
  if (host) { tgt.scrollIntoView({behavior:RM ? 'auto' : 'smooth', block:'start'}); host.classList.remove('lit'); void host.offsetWidth; host.classList.add('lit'); }
};
const setPres = on => {
  pres = on; $('#pres').setAttribute('aria-pressed', on); placeHots();
  if (on) showCase(0); else $('#sheet').hidden = true;
};

/* ---------- render global ---------- */
const renderAll = () => {
  renderStatus(); renderNext(); renderFilters(); renderServices(); renderBooking(); renderWeek(); renderStars(); renderSamples(); renderStyles(); renderMine();
  if (state.step === 4) { const b = bookings[bookings.length - 1]; if (b) renderDone(b); }
  placeHots(); window.FB3D?.relabel(); if (!$('#brandPanel').hidden) renderBrand();
  if (pres && !$('#sheet').hidden) { const c = CASES[caseI]; $('#shTitle').textContent = c[L][0]; $('#shProb').textContent = c[L][1]; $('#shSol').textContent = c[L][2]; }
};

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const q = s => e.target.closest(s);
  let el;
  if ((el = q('.hot'))) { showCase(+el.dataset.case); return; }
  if ((el = q('#filters button'))) { state.cat = el.dataset.c; renderFilters(); renderServices(); return; }
  if ((el = q('.svc'))) { toggleSvc(el.dataset.s, true); return; }
  if ((el = q('.opt'))) { toggleSvc(el.dataset.s, false); return; }
  if ((el = q('.barber'))) { state.barber = el.dataset.b; state.who = null; validateTime(); renderBooking(); return; }
  if ((el = q('.date'))) { state.date = el.dataset.d; state.time = null; state.who = null; renderBooking(); return; }
  if ((el = q('.slot'))) { const m = +el.dataset.m; const s = slotsFor(state.date, state.barber, dur()).find(x => x.m === m); state.time = m; state.who = state.barber === 'any' ? s.who[0] : state.barber; renderSlots(); renderSummary(); return; }
  if (q('#nextDay')) { const i = DAYLIST.findIndex(d => d.key === state.date); const nx = DAYLIST.slice(i + 1).find(d => HOURS[d.dow] && dayCount(d.key) > 0); if (nx) { state.date = nx.key; state.time = null; renderBooking(); $(`.date[data-d="${nx.key}"]`)?.scrollIntoView({block:'nearest', inline:'center'}); } return; }
  if ((el = q('.star'))) { rating = +el.dataset.r; renderStars(); return; }
  if (q('[data-g]')) { toast(t('gT')); return; }
  if (q('[data-w]')) { toast(t('msgT')); return; }
  if ((el = q('.style'))) { const s = STYLES.find(x => x.id === el.dataset.st); styleSel = s.id; if (!state.svc.has(s.svc)) toggleSvc(s.svc, false); renderStyles(); toast(`${s[L][0]} ${t('styleT')}`, t('goBook'), () => { goTo(Math.max(1, state.step === 4 ? 1 : state.step)); $('#reservar').scrollIntoView({behavior:RM ? 'auto' : 'smooth'}); }); return; }
  if ((el = q('.bk [data-act]'))) {
    const code = el.closest('.bk').dataset.c, b = bookings.find(x => x.code === code); if (!b) return;
    if (el.dataset.act === 'cancel') {
      const idx = bookings.indexOf(b); el.closest('.bk').classList.add('gone');
      setTimeout(() => { bookings.splice(bookings.indexOf(b), 1); persist(); renderMine(); renderNext(); toast(t('cancelled'), t('undo'), () => { bookings.splice(idx, 0, b); persist(); renderMine(); renderNext(); }); }, 380);
    } else {
      state.editing = b.code; state.svc = new Set(b.svc); state.barber = b.barber; state.who = b.barber; state.date = b.date; state.time = b.time;
      $('#fName').value = b.name; $('#fPhone').value = b.phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'); $('#fRemind').checked = b.remind;
      closeMine(); goTo(2); toast(t('movingFrom') + `${fmtDay(b.date)} · ${fmt(b.time)}`);
      $('#reservar').scrollIntoView({behavior:RM ? 'auto' : 'smooth'});
    }
    return;
  }
});
$('#go').onclick = () => {
  if (state.step === 3) return confirmBooking();
  if (state.step === 4) { state.svc.clear(); state.time = null; state.who = null; state.barber = 'any'; $('#form').reset(); $('#fRemind').checked = true; return goTo(0); }
  goTo(state.step + 1);
};
$('#back').onclick = () => goTo(Math.max(0, state.step - 1));
$('#form').addEventListener('submit', e => { e.preventDefault(); confirmBooking(); });
$('#fPhone').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 10); e.target.value = d.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' ')); if (e.target.closest('.field').classList.contains('bad')) validForm(); });
$('#fName').addEventListener('input', e => { if (e.target.closest('.field').classList.contains('bad')) validForm(); });
const scrollDates = dir => $('#dates').scrollBy({left:dir * 240, behavior:RM ? 'auto' : 'smooth'});
$('#dPrev').onclick = () => scrollDates(-1);
$('#dNext').onclick = () => scrollDates(1);
$('#dates').addEventListener('keydown', e => { if (e.key === 'ArrowRight') scrollDates(1); if (e.key === 'ArrowLeft') scrollDates(-1); });
$('#nextTake').onclick = () => {
  if (!nextFree) return;
  if (!state.svc.size) state.svc.add('corte');
  state.barber = nextFree.who; state.date = nextFree.date; validateTime();
  const s = slotsFor(nextFree.date, nextFree.who, dur()).find(x => x.m === nextFree.m && x.who.length);
  if (s) { state.time = s.m; state.who = nextFree.who; goTo(3); } else goTo(2);
  $('#reservar').scrollIntoView({behavior:RM ? 'auto' : 'smooth'});
};
$('#lang').onclick = () => { L = L === 'es' ? 'en' : 'es'; applyLang(); };
$('#pres').onclick = () => setPres(!pres);
$('#shX').onclick = () => setPres(false);
$('#shPrev').onclick = () => showCase(caseI - 1);
$('#shNext').onclick = () => showCase(caseI + 1);
$('#mine').onclick = openMine;
$('#drX').onclick = closeMine;
$('#drawer').addEventListener('click', e => { if (e.target.id === 'drawer') closeMine(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#drawer').hidden) closeMine(); else if (pres) setPres(false); } });
$('#go2').onclick = () => toast(t('mapT'));
$('#wa').onclick = () => toast(t('waT'));
$('#copyLink').onclick = async () => { try { await navigator.clipboard.writeText('filoybrocha.co'); toast(t('linkT')); } catch (e) { toast(t('copyFail')); } };
const ba = $('#ba');
$('#baRange').addEventListener('input', e => ba.style.setProperty('--p', e.target.value + '%'));
const bar = $('#bar');
const onScroll = () => { const h = document.documentElement; bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; };
addEventListener('scroll', onScroll, {passive:true});

/* ---------- colores de la marca (personalizables) ----------
   Tres colores base generan toda la paleta. Se revisa el contraste
   (WCAG) y se ajustan los tonos para que el texto siempre se lea. */
const BRAND_DEF = {bg:'#4a0d14', acc:'#2f54ff', det:'#d1182b'};
const PRESETS = [
  {n:['Vino','Wine'], bg:'#4a0d14', acc:'#2f54ff', det:'#d1182b'},
  {n:['Noche','Night'], bg:'#0f1a2e', acc:'#f0b429', det:'#e4572e'},
  {n:['Bosque','Forest'], bg:'#12291f', acc:'#e9c46a', det:'#e76f51'},
  {n:['Carbón','Charcoal'], bg:'#1a1a1d', acc:'#d9ad52', det:'#c0392b'},
  {n:['Cobalto','Cobalt'], bg:'#10204a', acc:'#ff5a5f', det:'#ffd166'},
  {n:['Tierra','Earth'], bg:'#3b2416', acc:'#2a9d8f', det:'#e9c46a'}
];
const C = {
  rgb: h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  hex: rgb => '#' + rgb.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join(''),
  hsl: h => { let [r, g, b] = C.rgb(h).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, ss = 0; if (mx !== mn) { const d = mx - mn; ss = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6; } return [hh, ss, l]; },
  fromHsl: (h, s, l) => { l = Math.min(1, Math.max(0, l)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return C.hex([f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => v * 255)); },
  lum: h => { const [r, g, b] = C.rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; },
  ratio: (a, b) => { const x = C.lum(a), y = C.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); },
  // mueve la luminosidad hasta lograr el contraste pedido contra "against"
  reach: (h, against, min, dir) => { let [hh, ss, l] = C.hsl(h), out = h; for (let i = 0; i < 40 && C.ratio(out, against) < min; i++) { l += dir * .02; out = C.fromHsl(hh, ss, l); } return out; }
};
let brand = {...BRAND_DEF};
try { const sv = JSON.parse(localStorage.getItem('fb-brand') || 'null'); if (sv && /^#[0-9a-f]{6}$/i.test(sv.bg + '') && /^#[0-9a-f]{6}$/i.test(sv.acc + '') && /^#[0-9a-f]{6}$/i.test(sv.det + '')) brand = sv; } catch (e) {}
try { const q = new URLSearchParams(location.search), ok = v => /^[0-9a-f]{6}$/i.test(v || ''); if (ok(q.get('bg')) && ok(q.get('acc')) && ok(q.get('det'))) brand = {bg:'#' + q.get('bg'), acc:'#' + q.get('acc'), det:'#' + q.get('det')}; } catch (e) {}
let brandVars = {}, bgAdjusted = false;
const applyBrand = (save = true) => {
  const bone = '#f4ede3', paper = '#fffaf3', ink = '#1b0b0d';
  let [h, s0, l] = C.hsl(brand.bg); const s = Math.min(s0, .75);
  const l2 = Math.min(.28, Math.max(.07, l)); bgAdjusted = Math.abs(l2 - l) > .01;
  const ox = C.fromHsl(h, s, l2);
  const [ah, as, al] = C.hsl(brand.acc);
  const onCob = C.ratio('#ffffff', brand.acc) >= 3 ? '#ffffff' : ink;
  const onRed = C.ratio('#ffffff', brand.det) >= 3 ? '#ffffff' : ink;
  brandVars = {
    '--ox': ox, '--ox2': C.fromHsl(h, s, l2 * .68), '--ox3': C.fromHsl(h, s, Math.min(.4, l2 * 1.28 + .02)), '--ox-deep': C.fromHsl(h, s, l2 * .3),
    '--cob': brand.acc, '--cob2': C.fromHsl(ah, as, al - .08), '--cob-rgb': C.rgb(brand.acc).join(','), '--on-cob': onCob,
    '--cob-ink': C.reach(brand.acc, paper, 4.5, -1), '--link': C.reach(brand.acc, ox, 4.5, 1),
    '--red': brand.det, '--red-rgb': C.rgb(brand.det).join(','), '--on-red': onRed, '--red-soft': C.reach(C.fromHsl(...C.hsl(brand.det).slice(0, 2), Math.max(.7, C.hsl(brand.det)[2])), ox, 4.5, 1)
  };
  const rs = document.documentElement.style;
  Object.entries(brandVars).forEach(([k, v]) => rs.setProperty(k, v));
  if (save) try { localStorage.setItem('fb-brand', JSON.stringify(brand)); } catch (e) {}
  renderBrand();
};
const renderBrand = () => {
  const ox = brandVars['--ox'] || BRAND_DEF.bg;
  [['bpBg', 'bg'], ['bpAcc', 'acc'], ['bpDet', 'det']].forEach(([id, k]) => { $('#' + id).value = brand[k]; $('#' + id + 'V').textContent = brand[k].toUpperCase(); });
  $('#bpPresets').innerHTML = PRESETS.map((p, i) => `<button type="button" data-p="${i}" aria-pressed="${p.bg === brand.bg && p.acc === brand.acc && p.det === brand.det}" title="${p.n[L === 'es' ? 0 : 1]}"><i style="--a:${p.bg};--b:${p.acc};--c:${p.det}"></i><span>${p.n[L === 'es' ? 0 : 1]}</span></button>`).join('');
  const r1 = C.ratio('#f4ede3', ox), r2 = C.ratio(brandVars['--on-cob'] || '#ffffff', brand.acc);
  const badge = r => r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : '!';
  $('#bpCheck').innerHTML = `<span class="${r1 >= 4.5 ? 'ok' : 'bad'}">${t('bpText')} ${r1.toFixed(1)}:1 · ${badge(r1)}</span><span class="${r2 >= 3 ? 'ok' : 'bad'}">${t('bpBtn')} ${r2.toFixed(1)}:1 · ${r2 >= 4.5 ? 'AA' : r2 >= 3 ? t('bpLarge') : '!'}</span>` + (bgAdjusted ? `<p>${t('bpAdj')}</p>` : '');
};
const openBrand = on => { $('#brandPanel').hidden = !on; $('#paint').setAttribute('aria-expanded', on); if (on) renderBrand(); };
$('#paint').onclick = e => { e.stopPropagation(); openBrand($('#brandPanel').hidden); };
$('#bpX').onclick = () => openBrand(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#brandPanel').hidden) { openBrand(false); $('#paint').focus(); } });
document.addEventListener('pointerdown', e => { if (!$('#brandPanel').hidden && !e.target.closest('#brandPanel,#paint')) openBrand(false); });
[['bpBg', 'bg'], ['bpAcc', 'acc'], ['bpDet', 'det']].forEach(([id, k]) => $('#' + id).addEventListener('input', e => { brand[k] = e.target.value; applyBrand(); }));
$('#bpPresets').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = PRESETS[+b.dataset.p]; brand = {bg:p.bg, acc:p.acc, det:p.det}; applyBrand(); });
$('#bpReset').onclick = () => { brand = {...BRAND_DEF}; applyBrand(); };
$('#bpCopy').onclick = async () => {
  const css = ':root{\n' + Object.entries(brandVars).map(([k, v]) => `  ${k}: ${v};`).join('\n') + '\n}';
  try { await navigator.clipboard.writeText(css); toast(t('bpCopied')); } catch (e) { toast(t('copyFail')); }
};

/* ---------- vitrina 3D: se carga solo al acercarse ---------- */
window.FB = { info: id => { const s = svc(id); return {name: s[L][0], price: money(s.p)}; }, add: id => toggleSvc(id, true), has: id => state.svc.has(id), lang: () => L };
const load3d = () => { if (window.FB3D || $('#s3d')) return; const sc = document.createElement('script'); sc.id = 's3d'; sc.src = 'scene3d.js'; document.body.appendChild(sc); };
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load3d(); } }, {rootMargin:'400px 0px'}); io.observe($('#vitrina')); } else load3d();

/* ---------- inicio ---------- */
$('#baBefore').innerHTML = head('before', 'b');
$('#baAfter').innerHTML = head('after', 'a');
splitTitle();
applyBrand(false);
applyLang();
goTo(0);
setInterval(() => { renderStatus(); renderWeek(); }, 60000);
}
